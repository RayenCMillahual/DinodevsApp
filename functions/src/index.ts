import * as functions from 'firebase-functions'
import * as admin from 'firebase-admin'
import express, { Request, Response } from 'express'
import cors from 'cors'
import { requireAuth } from './auth'
import { mgmtGetUser, mgmtSendVerificationEmail } from './management'
import {
  saveGameScore,
  getUserGameScores,
  getUserGameStats,
  getGameLeaderboard,
  getUserGeneralStats,
  deleteGameScore,
} from './firestore'

// Inicializar Firebase Admin
if (!admin.apps.length) {
  try {
    // Intentar cargar desde archivo de credenciales
    const path = require('path')
    const credPath = path.join(__dirname, '../serviceAccountKey.json')
    const fs = require('fs')
    if (fs.existsSync(credPath)) {
      admin.initializeApp({
        credential: admin.credential.cert(credPath as any)
      })
    } else {
      // Fallback a variables de entorno
      const credential = admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      } as any)
      admin.initializeApp({
        credential: credential
      })
    }
  } catch (e) {
    console.error('Error inicializando Firebase Admin:', e)
    throw e
  }
}

const app = express()

// Configurar CORS de forma agresiva
app.use((req, res, next) => {
  const origin = req.headers.origin || '*'

  // Permitir todos los orígenes en desarrollo
  res.header('Access-Control-Allow-Origin', '*')
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS, PATCH')
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization')
  res.header('Access-Control-Allow-Credentials', 'true')
  res.header('Access-Control-Max-Age', '86400')

  // Responder a preflight requests
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200)
  }

  next()
})

app.use(express.json())

// Salud / test
app.get('/auth/test-connection', (_req: Request, res: Response) => {
  res.json({ success: true, env: 'ok' })
})

// Protegido simple
app.get('/protected/data', requireAuth, (req: Request, res: Response) => {
  const sub = req.user?.sub as string | undefined
  res.json({
    ok: true,
    message: 'Hola desde Functions!',
    sub,
  })
})

// Email: reenviar verificación
app.post('/auth/resend-verification', requireAuth, async (req: Request, res: Response) => {
  try {
    const { userId } = req.body as { userId?: string }
    const sub = req.user?.sub as string | undefined
    if (!userId || !sub || userId !== sub) {
      return res.status(400).json({ message: 'userId inválido' })
    }
    const job = await mgmtSendVerificationEmail(userId)
    res.json({
      success: true,
      message: 'Email de verificación enviado',
      ticket_url: (job && (job.id || job.ticket_url)) || null,
    })
  } catch (e: any) {
    res.status(500).json({ message: e?.message || 'Error enviando verificación' })
  }
})

// Email: chequear estado
app.get('/auth/check-verification', requireAuth, async (req: Request, res: Response) => {
  try {
    const sub = req.user?.sub as string | undefined
    if (!sub) return res.status(400).json({ message: 'No sub in token' })
    const user = await mgmtGetUser(sub)
    res.json({ email_verified: !!(user as any)?.email_verified })
  } catch (e: any) {
    res.status(500).json({ message: e?.message || 'Error consultando usuario' })
  }
})

// ============== MEMORY GAME ENDPOINTS ==============

// Guardar puntaje del juego de memoria - AHORA GUARDA EN FIRESTORE
app.post('/games/memory/score', requireAuth, async (req: Request, res: Response) => {
  try {
    const { score, timeRemaining, attempts, completed } = req.body as {
      score?: number
      timeRemaining?: number
      attempts?: number
      completed?: boolean
    }
    const sub = req.user?.sub as string | undefined

    console.log('📝 Memory Score received:', { sub, score, timeRemaining, attempts })

    if (!sub) return res.status(400).json({ message: 'No user id in token' })
    if (score === undefined || !Number.isInteger(score)) {
      return res.status(400).json({ message: 'Invalid score' })
    }

    // Guardar en Firestore
    const scoreData = {
      score,
      timeRemaining: timeRemaining || 0,
      attempts: attempts || 0,
      completed: completed || false,
    }

    console.log('💾 Saving to Firestore with userId:', sub)
    const docId = await saveGameScore(sub, 'memory', scoreData)
    console.log('✅ Score saved with docId:', docId)

    res.json({
      success: true,
      message: 'Score saved successfully',
      data: {
        id: docId,
        game: 'memory',
        ...scoreData,
        timestamp: new Date().toISOString(),
      },
    })
  } catch (e: any) {
    console.error('❌ Error saving memory score:', e)
    res.status(500).json({ message: e?.message || 'Error saving score' })
  }
})

// Obtener puntajes del usuario en memory - DESDE FIRESTORE
app.get('/games/memory/scores', requireAuth, async (req: Request, res: Response) => {
  try {
    const sub = req.user?.sub as string | undefined
    if (!sub) return res.status(400).json({ message: 'No user id in token' })

    const scores = await getUserGameScores(sub, 'memory')

    res.json({
      success: true,
      userId: sub,
      scores,
    })
  } catch (e: any) {
    res.status(500).json({ message: e?.message || 'Error fetching scores' })
  }
})

// Obtener estadísticas de memory
app.get('/games/memory/stats', requireAuth, async (req: Request, res: Response) => {
  try {
    const sub = req.user?.sub as string | undefined
    if (!sub) return res.status(400).json({ message: 'No user id in token' })

    const stats = await getUserGameStats(sub, 'memory')

    res.json({
      success: true,
      stats,
    })
  } catch (e: any) {
    res.status(500).json({ message: e?.message || 'Error fetching stats' })
  }
})

// Obtener leaderboard de memory
app.get('/games/memory/leaderboard', requireAuth, async (req: Request, res: Response) => {
  try {
    const period = (req.query.period as string) || 'all'

    const leaderboard = await getGameLeaderboard('memory', period as any, 10)

    res.json({
      success: true,
      period,
      leaderboard,
    })
  } catch (e: any) {
    res.status(500).json({ message: e?.message || 'Error fetching leaderboard' })
  }
})

// ============== TRIVIA GAME ENDPOINTS ==============

// Guardar puntaje de trivia - AHORA GUARDA EN FIRESTORE
app.post('/games/trivia/score', requireAuth, async (req: Request, res: Response) => {
  try {
    const { score, correctAnswers, totalQuestions, avgResponseTime, maxConsecutive } = req.body as {
      score?: number
      correctAnswers?: number
      totalQuestions?: number
      avgResponseTime?: number
      maxConsecutive?: number
    }
    const sub = req.user?.sub as string | undefined

    if (!sub) return res.status(400).json({ message: 'No user id in token' })
    if (score === undefined || !Number.isInteger(score)) {
      return res.status(400).json({ message: 'Invalid score' })
    }

    const scoreData = {
      score,
      correctAnswers: correctAnswers || 0,
      totalQuestions: totalQuestions || 10,
      avgResponseTime: avgResponseTime || 0,
      maxConsecutive: maxConsecutive || 0,
    }

    const docId = await saveGameScore(sub, 'trivia', scoreData)

    res.json({
      success: true,
      message: 'Trivia score saved successfully',
      data: {
        id: docId,
        game: 'trivia',
        ...scoreData,
        timestamp: new Date().toISOString(),
      },
    })
  } catch (e: any) {
    res.status(500).json({ message: e?.message || 'Error saving trivia score' })
  }
})

// Obtener puntajes de trivia del usuario - DESDE FIRESTORE
app.get('/games/trivia/scores', requireAuth, async (req: Request, res: Response) => {
  try {
    const sub = req.user?.sub as string | undefined
    if (!sub) return res.status(400).json({ message: 'No user id in token' })

    const scores = await getUserGameScores(sub, 'trivia')

    res.json({
      success: true,
      userId: sub,
      scores,
    })
  } catch (e: any) {
    res.status(500).json({ message: e?.message || 'Error fetching trivia scores' })
  }
})

// Obtener estadísticas de trivia
app.get('/games/trivia/stats', requireAuth, async (req: Request, res: Response) => {
  try {
    const sub = req.user?.sub as string | undefined
    if (!sub) return res.status(400).json({ message: 'No user id in token' })

    const stats = await getUserGameStats(sub, 'trivia')

    res.json({
      success: true,
      stats,
    })
  } catch (e: any) {
    res.status(500).json({ message: e?.message || 'Error fetching stats' })
  }
})

// Obtener leaderboard de trivia
app.get('/games/trivia/leaderboard', requireAuth, async (req: Request, res: Response) => {
  try {
    const period = (req.query.period as string) || 'all'

    const leaderboard = await getGameLeaderboard('trivia', period as any, 10)

    res.json({
      success: true,
      period,
      leaderboard,
    })
  } catch (e: any) {
    res.status(500).json({ message: e?.message || 'Error fetching leaderboard' })
  }
})

// ============== PUZZLE GAME ENDPOINTS ==============

// Guardar puntaje de puzzle - AHORA GUARDA EN FIRESTORE
app.post('/games/puzzle/score', requireAuth, async (req: Request, res: Response) => {
  try {
    const { score, movements, difficulty, time, usedHint } = req.body as {
      score?: number
      movements?: number
      difficulty?: string
      time?: number
      usedHint?: boolean
    }
    const sub = req.user?.sub as string | undefined

    if (!sub) return res.status(400).json({ message: 'No user id in token' })
    if (score === undefined || !Number.isInteger(score)) {
      return res.status(400).json({ message: 'Invalid score' })
    }

    const scoreData = {
      score,
      movements: movements || 0,
      difficulty: difficulty || 'normal',
      time: time || 0,
      usedHint: usedHint || false,
    }

    const docId = await saveGameScore(sub, 'puzzle', scoreData)

    res.json({
      success: true,
      message: 'Puzzle score saved successfully',
      data: {
        id: docId,
        game: 'puzzle',
        ...scoreData,
        timestamp: new Date().toISOString(),
      },
    })
  } catch (e: any) {
    res.status(500).json({ message: e?.message || 'Error saving puzzle score' })
  }
})

// Obtener puntajes de puzzle del usuario - DESDE FIRESTORE
app.get('/games/puzzle/scores', requireAuth, async (req: Request, res: Response) => {
  try {
    const sub = req.user?.sub as string | undefined
    if (!sub) return res.status(400).json({ message: 'No user id in token' })

    const scores = await getUserGameScores(sub, 'puzzle')

    res.json({
      success: true,
      userId: sub,
      scores,
    })
  } catch (e: any) {
    res.status(500).json({ message: e?.message || 'Error fetching puzzle scores' })
  }
})

// Obtener estadísticas de puzzle
app.get('/games/puzzle/stats', requireAuth, async (req: Request, res: Response) => {
  try {
    const sub = req.user?.sub as string | undefined
    if (!sub) return res.status(400).json({ message: 'No user id in token' })

    const stats = await getUserGameStats(sub, 'puzzle')

    res.json({
      success: true,
      stats,
    })
  } catch (e: any) {
    res.status(500).json({ message: e?.message || 'Error fetching stats' })
  }
})

// Obtener leaderboard de puzzle
app.get('/games/puzzle/leaderboard', requireAuth, async (req: Request, res: Response) => {
  try {
    const period = (req.query.period as string) || 'all'

    const leaderboard = await getGameLeaderboard('puzzle', period as any, 10)

    res.json({
      success: true,
      period,
      leaderboard,
    })
  } catch (e: any) {
    res.status(500).json({ message: e?.message || 'Error fetching leaderboard' })
  }
})

// ============== RACE GAME ENDPOINTS ==============

// Guardar puntaje de carrera - AHORA GUARDA EN FIRESTORE
app.post('/games/race/score', requireAuth, async (req: Request, res: Response) => {
  try {
    const { score, position, time, clickCount, competitorCount, winner } = req.body as {
      score?: number
      position?: number
      time?: number
      clickCount?: number
      competitorCount?: number
      winner?: boolean
    }
    const sub = req.user?.sub as string | undefined

    if (!sub) return res.status(400).json({ message: 'No user id in token' })
    if (score === undefined || !Number.isInteger(score)) {
      return res.status(400).json({ message: 'Invalid score' })
    }

    const scoreData = {
      score,
      position: position || 0,
      time: time || 0,
      clickCount: clickCount || 0,
      competitorCount: competitorCount || 2,
      winner: winner || false,
    }

    const docId = await saveGameScore(sub, 'race', scoreData)

    res.json({
      success: true,
      message: 'Race score saved successfully',
      data: {
        id: docId,
        game: 'race',
        ...scoreData,
        timestamp: new Date().toISOString(),
      },
    })
  } catch (e: any) {
    res.status(500).json({ message: e?.message || 'Error saving race score' })
  }
})

// Obtener puntajes de carrera del usuario - DESDE FIRESTORE
app.get('/games/race/scores', requireAuth, async (req: Request, res: Response) => {
  try {
    const sub = req.user?.sub as string | undefined
    if (!sub) return res.status(400).json({ message: 'No user id in token' })

    const scores = await getUserGameScores(sub, 'race')

    res.json({
      success: true,
      userId: sub,
      scores,
    })
  } catch (e: any) {
    res.status(500).json({ message: e?.message || 'Error fetching race scores' })
  }
})

// Obtener estadísticas de carrera
app.get('/games/race/stats', requireAuth, async (req: Request, res: Response) => {
  try {
    const sub = req.user?.sub as string | undefined
    if (!sub) return res.status(400).json({ message: 'No user id in token' })

    const stats = await getUserGameStats(sub, 'race')

    res.json({
      success: true,
      stats,
    })
  } catch (e: any) {
    res.status(500).json({ message: e?.message || 'Error fetching stats' })
  }
})

// Obtener leaderboard de carrera
app.get('/games/race/leaderboard', requireAuth, async (req: Request, res: Response) => {
  try {
    const period = (req.query.period as string) || 'all'

    const leaderboard = await getGameLeaderboard('race', period as any, 10)

    res.json({
      success: true,
      period,
      leaderboard,
    })
  } catch (e: any) {
    res.status(500).json({ message: e?.message || 'Error fetching leaderboard' })
  }
})

// ============== USUARIO ENDPOINTS ==============

// Obtener estadísticas generales del usuario
app.get('/users/stats', requireAuth, async (req: Request, res: Response) => {
  try {
    const sub = req.user?.sub as string | undefined
    if (!sub) return res.status(400).json({ message: 'No user id in token' })

    const stats = await getUserGeneralStats(sub)

    res.json({
      success: true,
      stats,
    })
  } catch (e: any) {
    res.status(500).json({ message: e?.message || 'Error fetching user stats' })
  }
})

export const api = functions.https.onRequest(app)
