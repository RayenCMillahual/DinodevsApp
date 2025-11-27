import * as dotenv from 'dotenv'
dotenv.config({ path: '.env.local' })
import * as functions from 'firebase-functions'
import express, { Request, Response } from 'express'
import cors from 'cors'
import { requireAuth } from './auth'
import { mgmtGetUser, mgmtSendVerificationEmail } from './management'

const app = express()
app.use(cors({ origin: true }))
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
    sub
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
      ticket_url: (job && (job.id || job.ticket_url)) || null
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

// Guardar puntaje del juego de memoria
app.post('/games/memory/score', requireAuth, async (req: Request, res: Response) => {
  try {
    const { score, timeRemaining, attempts, completed } = req.body as {
      score?: number
      timeRemaining?: number
      attempts?: number
      completed?: boolean
    }
    const sub = req.user?.sub as string | undefined

    if (!sub) return res.status(400).json({ message: 'No user id in token' })
    if (score === undefined || !Number.isInteger(score)) {
      return res.status(400).json({ message: 'Invalid score' })
    }

    // Guardar en base de datos (aquí iría la lógica de Firestore/DB)
    // Por ahora retornamos el score guardado
    const gameScore = {
      userId: sub,
      game: 'memory',
      score,
      timeRemaining: timeRemaining || 0,
      attempts: attempts || 0,
      completed: completed || false,
      timestamp: new Date().toISOString(),
    }

    res.json({
      success: true,
      message: 'Score saved successfully',
      data: gameScore,
    })
  } catch (e: any) {
    res.status(500).json({ message: e?.message || 'Error saving score' })
  }
})

// Obtener puntajes del usuario
app.get('/games/memory/scores', requireAuth, async (req: Request, res: Response) => {
  try {
    const sub = req.user?.sub as string | undefined
    if (!sub) return res.status(400).json({ message: 'No user id in token' })

    // Aquí iría la lógica de obtener scores de la BD
    // Por ahora retornamos ejemplo
    res.json({
      success: true,
      userId: sub,
      scores: [
        {
          score: 500,
          timeRemaining: 45,
          attempts: 3,
          completed: true,
          timestamp: new Date().toISOString(),
        },
      ],
    })
  } catch (e: any) {
    res.status(500).json({ message: e?.message || 'Error fetching scores' })
  }
})

// ============== TRIVIA GAME ENDPOINTS ==============

// Guardar puntaje de trivia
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

    const gameScore = {
      userId: sub,
      game: 'trivia',
      score,
      correctAnswers: correctAnswers || 0,
      totalQuestions: totalQuestions || 10,
      avgResponseTime: avgResponseTime || 0,
      maxConsecutive: maxConsecutive || 0,
      timestamp: new Date().toISOString(),
    }

    res.json({
      success: true,
      message: 'Trivia score saved successfully',
      data: gameScore,
    })
  } catch (e: any) {
    res.status(500).json({ message: e?.message || 'Error saving trivia score' })
  }
})

// Obtener puntajes de trivia del usuario
app.get('/games/trivia/scores', requireAuth, async (req: Request, res: Response) => {
  try {
    const sub = req.user?.sub as string | undefined
    if (!sub) return res.status(400).json({ message: 'No user id in token' })

    res.json({
      success: true,
      userId: sub,
      scores: [
        {
          score: 650,
          correctAnswers: 8,
          totalQuestions: 10,
          avgResponseTime: 7.5,
          maxConsecutive: 5,
          timestamp: new Date().toISOString(),
        },
      ],
    })
  } catch (e: any) {
    res.status(500).json({ message: e?.message || 'Error fetching trivia scores' })
  }
})

// Obtener leaderboard de trivia
app.get('/games/trivia/leaderboard', requireAuth, async (req: Request, res: Response) => {
  try {
    const period = req.query.period as string || 'all'

    res.json({
      success: true,
      period: period,
      leaderboard: [
        { rank: 1, username: 'DinoMaster', score: 950 },
        { rank: 2, username: 'TriviaKing', score: 920 },
        { rank: 3, username: 'DinosauroExpert', score: 890 },
      ],
    })
  } catch (e: any) {
    res.status(500).json({ message: e?.message || 'Error fetching leaderboard' })
  }
})

// Obtener estadísticas de trivia
app.get('/games/trivia/stats', requireAuth, async (req: Request, res: Response) => {
  try {
    const sub = req.user?.sub as string | undefined
    if (!sub) return res.status(400).json({ message: 'No user id in token' })

    res.json({
      success: true,
      stats: {
        totalGames: 5,
        averageScore: 650,
        bestScore: 850,
        accuracy: 75,
      },
    })
  } catch (e: any) {
    res.status(500).json({ message: e?.message || 'Error fetching stats' })
  }
})

// ============== PUZZLE GAME ENDPOINTS ==============

// Guardar puntaje de puzzle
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

    const gameScore = {
      userId: sub,
      game: 'puzzle',
      score,
      movements: movements || 0,
      difficulty: difficulty || 'normal',
      time: time || 0,
      usedHint: usedHint || false,
      timestamp: new Date().toISOString(),
    }

    res.json({
      success: true,
      message: 'Puzzle score saved successfully',
      data: gameScore,
    })
  } catch (e: any) {
    res.status(500).json({ message: e?.message || 'Error saving puzzle score' })
  }
})

// Obtener puntajes de puzzle del usuario
app.get('/games/puzzle/scores', requireAuth, async (req: Request, res: Response) => {
  try {
    const sub = req.user?.sub as string | undefined
    if (!sub) return res.status(400).json({ message: 'No user id in token' })

    res.json({
      success: true,
      userId: sub,
      scores: [
        {
          score: 1400,
          movements: 12,
          difficulty: 'normal',
          time: 240,
          usedHint: false,
          timestamp: new Date().toISOString(),
        },
      ],
    })
  } catch (e: any) {
    res.status(500).json({ message: e?.message || 'Error fetching puzzle scores' })
  }
})

// Obtener leaderboard de puzzle
app.get('/games/puzzle/leaderboard', requireAuth, async (req: Request, res: Response) => {
  try {
    const period = req.query.period as string || 'all'

    res.json({
      success: true,
      period: period,
      leaderboard: [
        { rank: 1, username: 'PuzzleMaster', score: 1950 },
        { rank: 2, username: 'PuzzleKing', score: 1920 },
        { rank: 3, username: 'PuzzleExpert', score: 1890 },
      ],
    })
  } catch (e: any) {
    res.status(500).json({ message: e?.message || 'Error fetching leaderboard' })
  }
})

// ============== RACE GAME ENDPOINTS ==============

// Guardar puntaje de carrera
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

    const gameScore = {
      userId: sub,
      game: 'race',
      score,
      position: position || 0,
      time: time || 0,
      clickCount: clickCount || 0,
      competitorCount: competitorCount || 2,
      winner: winner || false,
      timestamp: new Date().toISOString(),
    }

    res.json({
      success: true,
      message: 'Race score saved successfully',
      data: gameScore,
    })
  } catch (e: any) {
    res.status(500).json({ message: e?.message || 'Error saving race score' })
  }
})

// Obtener puntajes de carrera del usuario
app.get('/games/race/scores', requireAuth, async (req: Request, res: Response) => {
  try {
    const sub = req.user?.sub as string | undefined
    if (!sub) return res.status(400).json({ message: 'No user id in token' })

    res.json({
      success: true,
      userId: sub,
      scores: [
        {
          score: 465,
          position: 1,
          time: 15,
          clickCount: 20,
          competitorCount: 2,
          winner: true,
          timestamp: new Date().toISOString(),
        },
      ],
    })
  } catch (e: any) {
    res.status(500).json({ message: e?.message || 'Error fetching race scores' })
  }
})

// Obtener leaderboard de carrera
app.get('/games/race/leaderboard', requireAuth, async (req: Request, res: Response) => {
  try {
    const period = req.query.period as string || 'all'

    res.json({
      success: true,
      period: period,
      leaderboard: [
        { rank: 1, username: 'RaceMaster', score: 550, wins: 12 },
        { rank: 2, username: 'RaceKing', score: 520, wins: 11 },
        { rank: 3, username: 'RaceExpert', score: 490, wins: 10 },
      ],
    })
  } catch (e: any) {
    res.status(500).json({ message: e?.message || 'Error fetching leaderboard' })
  }
})

export const api = functions.https.onRequest(app)
