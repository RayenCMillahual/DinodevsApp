import * as admin from 'firebase-admin'

// Inicializar Firebase Admin (ya está inicializado en index.ts)
const db = admin.firestore()

/**
 * Guardar puntuación de un juego en Firestore
 *
 * @param userId - ID del usuario (sub de Auth0)
 * @param game - Nombre del juego (memory, trivia, puzzle, race)
 * @param scoreData - Datos de la puntuación a guardar
 * @returns Promesa con el ID del documento guardado
 */
export async function saveGameScore(
  userId: string,
  game: 'memory' | 'trivia' | 'puzzle' | 'race',
  scoreData: Record<string, any>
): Promise<string> {
  try {
    console.log(`🎮 saveGameScore called: userId=${userId}, game=${game}`)
    const docRef = await db
      .collection('users')
      .doc(userId)
      .collection('gameScores')
      .doc(game)
      .collection('scores')
      .add({
        ...scoreData,
        timestamp: admin.firestore.FieldValue.serverTimestamp(),
        game,
      })

    console.log(`✅ Saved ${game} score: docId=${docRef.id}`)

    // También actualizar el documento del usuario con su puntuación más reciente
    await updateUserGameStats(userId, game, scoreData)

    return docRef.id
  } catch (error) {
    console.error(`❌ Error saving ${game} score for user ${userId}:`, error)
    throw error
  }
}

/**
 * Obtener todas las puntuaciones de un usuario en un juego específico
 *
 * @param userId - ID del usuario
 * @param game - Nombre del juego
 * @param limit - Número máximo de resultados (default: 10)
 * @returns Arreglo de puntuaciones ordenadas por timestamp descendente
 */
export async function getUserGameScores(
  userId: string,
  game: 'memory' | 'trivia' | 'puzzle' | 'race',
  limit: number = 10
): Promise<any[]> {
  try {
    const snapshot = await db
      .collection('users')
      .doc(userId)
      .collection('gameScores')
      .doc(game)
      .collection('scores')
      .orderBy('timestamp', 'desc')
      .limit(limit)
      .get()

    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      timestamp: doc.data().timestamp?.toDate?.() || doc.data().timestamp,
    }))
  } catch (error) {
    console.error(`Error fetching ${game} scores for user ${userId}:`, error)
    throw error
  }
}

/**
 * Obtener estadísticas de un juego del usuario
 *
 * @param userId - ID del usuario
 * @param game - Nombre del juego
 * @returns Estadísticas: mejor puntuación, promedio, total de juegos
 */
export async function getUserGameStats(
  userId: string,
  game: 'memory' | 'trivia' | 'puzzle' | 'race'
): Promise<any> {
  try {
    console.log(`📊 Getting game stats for ${game}`)
    const doc = await db
      .collection('users')
      .doc(userId)
      .collection('gameStats')
      .doc(game)
      .get()

    if (doc.exists) {
      console.log(`✅ Found existing stats for ${game}`)
      return doc.data()
    }

    console.log(`🔍 No stats found for ${game}, calculating from scores...`)
    // Si no existe, calcular estadísticas
    const scores = await getUserGameScores(userId, game, 100)

    if (scores.length === 0) {
      return {
        game,
        totalGames: 0,
        bestScore: 0,
        averageScore: 0,
        lastScore: null,
        lastPlayedAt: null,
      }
    }

    const bestScore = Math.max(...scores.map(s => s.score || 0))
    const averageScore = Math.round(
      scores.reduce((sum, s) => sum + (s.score || 0), 0) / scores.length
    )

    return {
      game,
      totalGames: scores.length,
      bestScore,
      averageScore,
      lastScore: scores[0].score,
      lastPlayedAt: scores[0].timestamp,
    }
  } catch (error) {
    console.error(`Error fetching ${game} stats for user ${userId}:`, error)
    throw error
  }
}

/**
 * Obtener leaderboard global de un juego
 *
 * @param game - Nombre del juego
 * @param period - Período de tiempo (all, week, month)
 * @param limit - Número de usuarios a retornar (default: 10)
 * @returns Arreglo de usuarios con sus mejores puntuaciones
 */
export async function getGameLeaderboard(
  game: 'memory' | 'trivia' | 'puzzle' | 'race',
  period: 'all' | 'week' | 'month' = 'all',
  limit: number = 10
): Promise<any[]> {
  try {
    // Calcular fecha según el período
    const now = new Date()
    let startDate = new Date(0) // Epoch para 'all'

    if (period === 'week') {
      startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
    } else if (period === 'month') {
      startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
    }

    // Obtener todos los documentos de estadísticas del juego
    const statsSnapshot = await db
      .collectionGroup('gameStats')
      .where('game', '==', game)
      .orderBy('bestScore', 'desc')
      .limit(limit * 2) // Obtener más para filtrar por fecha después
      .get()

    const leaderboard: any[] = []

    for (const doc of statsSnapshot.docs) {
      const parentPath = doc.ref.parent.parent?.path
      const userId = parentPath?.split('/')[1]
      const data = doc.data()

      // Filtrar por período si es necesario
      if (data.lastPlayedAt) {
        const lastPlayedTime = data.lastPlayedAt.toDate?.() || new Date(data.lastPlayedAt)
        if (lastPlayedTime < startDate) {
          continue
        }
      }

      leaderboard.push({
        rank: leaderboard.length + 1,
        userId,
        username: data.username || `Player_${userId?.substring(0, 8)}`,
        score: data.bestScore || 0,
        totalGames: data.totalGames || 0,
        averageScore: data.averageScore || 0,
      })

      if (leaderboard.length >= limit) break
    }

    return leaderboard
  } catch (error) {
    console.error(`Error fetching ${game} leaderboard:`, error)
    // Retornar leaderboard vacío en caso de error
    return []
  }
}

/**
 * Actualizar estadísticas del usuario para un juego
 * Esta función se ejecuta cada vez que se guarda una puntuación
 */
async function updateUserGameStats(
  userId: string,
  game: 'memory' | 'trivia' | 'puzzle' | 'race',
  scoreData: Record<string, any>
): Promise<void> {
  try {
    const scores = await getUserGameScores(userId, game, 100)
    const currentScore = scoreData.score || 0

    const bestScore = Math.max(...scores.map(s => s.score || 0), currentScore)
    const allScores = [...scores.map(s => s.score || 0), currentScore]
    const averageScore = Math.round(
      allScores.reduce((sum, s) => sum + s, 0) / allScores.length
    )

    await db
      .collection('users')
      .doc(userId)
      .collection('gameStats')
      .doc(game)
      .set(
        {
          game,
          bestScore,
          averageScore,
          totalGames: allScores.length,
          lastScore: currentScore,
          lastPlayedAt: admin.firestore.FieldValue.serverTimestamp(),
          updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        },
        { merge: true }
      )
  } catch (error) {
    console.error(`Error updating ${game} stats for user ${userId}:`, error)
    // No lanzar error, solo loguear
  }
}

/**
 * Obtener estadísticas generales del usuario
 *
 * @param userId - ID del usuario
 * @returns Estadísticas agregadas de todos los juegos
 */
export async function getUserGeneralStats(userId: string): Promise<any> {
  try {
    const games: Array<'memory' | 'trivia' | 'puzzle' | 'race'> = [
      'memory',
      'trivia',
      'puzzle',
      'race',
    ]

    const stats: Record<string, any> = {
      userId,
      totalGamesPlayed: 0,
      averageScoreOverall: 0,
      bestGameScore: 0,
      lastPlayedAt: null,
      gameStats: {},
    }

    // Obtener stats de todos los juegos en paralelo
    const allGameStats = await Promise.all(
      games.map(game => getUserGameStats(userId, game))
    )

    let totalScore = 0
    let totalGames = 0

    allGameStats.forEach((gameStats, index) => {
      const gameName = games[index]
      stats.gameStats[gameName] = gameStats

      totalScore += gameStats.bestScore || 0
      totalGames += gameStats.totalGames || 0

      if (gameStats.bestScore > stats.bestGameScore) {
        stats.bestGameScore = gameStats.bestScore
      }

      if (gameStats.lastPlayedAt &&
          (!stats.lastPlayedAt || gameStats.lastPlayedAt > stats.lastPlayedAt)) {
        stats.lastPlayedAt = gameStats.lastPlayedAt
      }
    })

    stats.totalGamesPlayed = totalGames
    stats.averageScoreOverall = totalGames > 0 ? Math.round(totalScore / games.length) : 0

    return stats
  } catch (error) {
    console.error(`Error fetching general stats for user ${userId}:`, error)
    throw error
  }
}

/**
 * Eliminar una puntuación específica
 *
 * @param userId - ID del usuario
 * @param game - Nombre del juego
 * @param scoreId - ID del documento de puntuación
 */
export async function deleteGameScore(
  userId: string,
  game: 'memory' | 'trivia' | 'puzzle' | 'race',
  scoreId: string
): Promise<void> {
  try {
    await db
      .collection('users')
      .doc(userId)
      .collection('gameScores')
      .doc(game)
      .collection('scores')
      .doc(scoreId)
      .delete()

    // Recalcular estadísticas
    const scores = await getUserGameScores(userId, game, 100)
    if (scores.length > 0) {
      await updateUserGameStats(userId, game, scores[0])
    }
  } catch (error) {
    console.error(`Error deleting score for user ${userId}:`, error)
    throw error
  }
}
