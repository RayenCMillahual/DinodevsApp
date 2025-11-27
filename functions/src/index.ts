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

export const api = functions.https.onRequest(app)
