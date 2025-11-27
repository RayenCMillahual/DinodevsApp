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

export const api = functions.https.onRequest(app)
