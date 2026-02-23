import * as admin from 'firebase-admin'
import express from 'express'
import cors from 'cors'

// ⚠️ INICIALIZAR FIREBASE PRIMERO
console.log('🚀 Inicializando Firebase Admin...')
if (!admin.apps.length) {
  try {
    const path = require('path')
    const credPath = path.join(__dirname, '../serviceAccountKey.json')
    const fs = require('fs')
    if (fs.existsSync(credPath)) {
      console.log('📂 Usando credenciales desde archivo: serviceAccountKey.json')
      admin.initializeApp({
        credential: admin.credential.cert(credPath as any)
      })
    } else {
      console.log('🔑 Usando credenciales desde variables de entorno')
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId: process.env.FIREBASE_PROJECT_ID,
          privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        } as any)
      })
    }
    console.log('✅ Firebase Admin inicializado')
  } catch (e) {
    console.error('❌ Error inicializando Firebase:', e)
    throw e
  }
}

// Imports después de Firebase
import { requireAuth } from './auth'
import {
  saveGameScore,
  getUserGameScores,
  getUserGameStats,
  getGameLeaderboard,
  getUserGeneralStats,
} from './firestore'

const app = express()

// CORS
app.use(cors({ origin: '*' }))
app.use(express.json())

// Health Check
app.get('/health', (_, res) => res.json({ ok: true }))

// ============== MEMORY GAME ENDPOINTS ==============

app.post('/games/memory/score', requireAuth, async (req, res) => {
  try {
    const { score, timeRemaining, attempts, completed } = req.body
    const sub = req.user?.sub as string

    if (!sub || score === undefined) {
      return res.status(400).json({ message: 'Invalid input' })
    }

    const docId = await saveGameScore(sub, 'memory', {
      score,
      timeRemaining: timeRemaining || 0,
      attempts: attempts || 0,
      completed: completed || false,
    })

    res.json({
      success: true,
      data: { id: docId, game: 'memory', score, timestamp: new Date().toISOString() }
    })
  } catch (e: any) {
    console.error('❌ Error saving score:', e)
    res.status(500).json({ message: e?.message || 'Error' })
  }
})

app.get('/games/memory/scores', requireAuth, async (req, res) => {
  try {
    const sub = req.user?.sub as string
    if (!sub) return res.status(400).json({ message: 'No user id' })

    const scores = await getUserGameScores(sub, 'memory')
    res.json({ success: true, scores })
  } catch (e: any) {
    res.status(500).json({ message: e?.message || 'Error' })
  }
})

app.get('/games/memory/stats', requireAuth, async (req, res) => {
  try {
    const sub = req.user?.sub as string
    if (!sub) return res.status(400).json({ message: 'No user id' })

    const stats = await getUserGameStats(sub, 'memory')
    res.json({ success: true, stats })
  } catch (e: any) {
    res.status(500).json({ message: e?.message || 'Error' })
  }
})

app.get('/games/memory/leaderboard', requireAuth, async (req, res) => {
  try {
    const leaderboard = await getGameLeaderboard('memory', 'all', 10)
    res.json({ success: true, leaderboard })
  } catch (e: any) {
    res.status(500).json({ message: e?.message || 'Error' })
  }
})

// ============== USER ENDPOINTS ==============

app.get('/users/stats', requireAuth, async (req, res) => {
  try {
    const sub = req.user?.sub as string
    if (!sub) return res.status(400).json({ message: 'No user id' })

    const stats = await getUserGeneralStats(sub)
    res.json({ success: true, stats })
  } catch (e: any) {
    console.error('❌ Error:', e)
    res.status(500).json({ message: e?.message || 'Error' })
  }
})

export const api = require('firebase-functions').https.onRequest(app)
