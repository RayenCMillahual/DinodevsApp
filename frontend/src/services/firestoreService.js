import {
  collection,
  doc,
  setDoc,
  getDoc,
  updateDoc,
  query,
  where,
  getDocs,
  orderBy,
  limit,
  increment,
  serverTimestamp,
  arrayUnion
} from 'firebase/firestore'
import { db } from '@/config/firebase'

/**
 * ESTRUCTURA DE DATOS EN FIRESTORE
 *
 * users/{userId}
 * ├─ email: string
 * ├─ displayName: string
 * ├─ photoURL: string
 * ├─ totalPoints: number
 * ├─ totalGamesPlayed: number
 * ├─ totalWins: number
 * ├─ createdAt: timestamp
 * ├─ lastGameDate: timestamp
 * └─ gameStats: {
 *    memory: { games, wins, bestScore, totalPoints }
 *    trivia: { games, wins, bestScore, totalPoints }
 *    puzzle: { games, wins, bestScore, totalPoints }
 *    race: { games, wins, bestScore, totalPoints }
 * }
 *
 * scores/{scoreId}
 * ├─ userId: string
 * ├─ gameType: string (memory, trivia, puzzle, race)
 * ├─ score: number
 * ├─ won: boolean
 * ├─ timestamp: timestamp
 * └─ gameData: { duration, difficulty, etc }
 */

// ============================================
// OPERACIONES DE USUARIO
// ============================================

/**
 * Crear o actualizar perfil de usuario
 */
export async function createUserProfile(userId, userData) {
  try {
    const userRef = doc(db, 'users', userId)

    const profileData = {
      email: userData.email || '',
      displayName: userData.name || 'Jugador',
      photoURL: userData.picture || '',
      totalPoints: 0,
      totalGamesPlayed: 0,
      totalWins: 0,
      createdAt: serverTimestamp(),
      lastGameDate: null,
      gameStats: {
        memory: { games: 0, wins: 0, bestScore: 0, totalPoints: 0 },
        trivia: { games: 0, wins: 0, bestScore: 0, totalPoints: 0 },
        puzzle: { games: 0, wins: 0, bestScore: 0, totalPoints: 0 },
        race: { games: 0, wins: 0, bestScore: 0, totalPoints: 0 }
      }
    }

    await setDoc(userRef, profileData, { merge: true })
    console.log('✅ Perfil de usuario creado:', userId)
    return profileData
  } catch (error) {
    console.error('❌ Error creando perfil:', error)
    throw error
  }
}

/**
 * Obtener perfil del usuario
 */
export async function getUserProfile(userId) {
  try {
    const userRef = doc(db, 'users', userId)
    const userSnap = await getDoc(userRef)

    if (userSnap.exists()) {
      return {
        id: userSnap.id,
        ...userSnap.data()
      }
    } else {
      console.log('⚠️ Usuario no encontrado:', userId)
      return null
    }
  } catch (error) {
    console.error('❌ Error obteniendo perfil:', error)
    throw error
  }
}

// ============================================
// OPERACIONES DE PUNTUACIONES
// ============================================

/**
 * Guardar puntuación de un juego
 */
export async function saveGameScore(userId, gameType, scoreData) {
  try {
    const userRef = doc(db, 'users', userId)
    const scoresCollectionRef = collection(db, 'scores')

    // 1. Crear documento de puntuación
    const scoreDocRef = doc(scoresCollectionRef)
    const timestamp = serverTimestamp()

    await setDoc(scoreDocRef, {
      userId,
      gameType,
      score: scoreData.score,
      won: scoreData.won || false,
      timestamp,
      gameData: scoreData.gameData || {}
    })

    // 2. Actualizar estadísticas del usuario
    const userProfile = await getUserProfile(userId)

    const updateData = {
      totalPoints: increment(scoreData.score),
      totalGamesPlayed: increment(1),
      lastGameDate: timestamp,
      [`gameStats.${gameType}.games`]: increment(1),
      [`gameStats.${gameType}.totalPoints`]: increment(scoreData.score)
    }

    // Si ganó, actualizar wins
    if (scoreData.won) {
      updateData.totalWins = increment(1)
      updateData[`gameStats.${gameType}.wins`] = increment(1)
    }

    // Si es mejor puntuación, actualizar bestScore
    if (userProfile?.gameStats?.[gameType]?.bestScore < scoreData.score) {
      updateData[`gameStats.${gameType}.bestScore`] = scoreData.score
    }

    await updateDoc(userRef, updateData)

    console.log('✅ Puntuación guardada:', {
      userId,
      gameType,
      score: scoreData.score
    })

    return {
      success: true,
      scoreId: scoreDocRef.id,
      message: '¡Puntuación guardada correctamente!'
    }
  } catch (error) {
    console.error('❌ Error guardando puntuación:', error)
    throw error
  }
}

/**
 * Obtener puntuaciones de un usuario
 */
export async function getUserScores(userId, gameType = null, limitCount = 50) {
  try {
    let q

    if (gameType) {
      q = query(
        collection(db, 'scores'),
        where('userId', '==', userId),
        where('gameType', '==', gameType),
        orderBy('timestamp', 'desc'),
        limit(limitCount)
      )
    } else {
      q = query(
        collection(db, 'scores'),
        where('userId', '==', userId),
        orderBy('timestamp', 'desc'),
        limit(limitCount)
      )
    }

    const querySnapshot = await getDocs(q)
    const scores = []

    querySnapshot.forEach((doc) => {
      scores.push({
        id: doc.id,
        ...doc.data()
      })
    })

    console.log(`✅ Puntuaciones obtenidas (${gameType || 'todas'}):`, scores.length)
    return scores
  } catch (error) {
    console.error('❌ Error obteniendo puntuaciones:', error)
    throw error
  }
}

/**
 * Obtener mejores puntuaciones de un juego (Leaderboard)
 */
export async function getGameLeaderboard(gameType, limitCount = 10) {
  try {
    const q = query(
      collection(db, 'scores'),
      where('gameType', '==', gameType),
      orderBy('score', 'desc'),
      limit(limitCount)
    )

    const querySnapshot = await getDocs(q)
    const leaderboard = []
    const userMap = new Map()

    // Agrupar por userId y mantener la mejor puntuación
    querySnapshot.forEach((doc) => {
      const data = doc.data()
      const userId = data.userId

      if (!userMap.has(userId) || userMap.get(userId).score < data.score) {
        userMap.set(userId, {
          userId,
          score: data.score,
          timestamp: data.timestamp,
          gameType: data.gameType
        })
      }
    })

    // Convertir a array y ordenar
    for (const [, scoreData] of userMap) {
      leaderboard.push(scoreData)
    }

    leaderboard.sort((a, b) => b.score - a.score)

    // Obtener nombres de usuarios
    const leaderboardWithNames = await Promise.all(
      leaderboard.slice(0, limitCount).map(async (item) => {
        const userProfile = await getUserProfile(item.userId)
        return {
          ...item,
          displayName: userProfile?.displayName || 'Anónimo',
          photoURL: userProfile?.photoURL || null,
          position: leaderboard.indexOf(item) + 1
        }
      })
    )

    console.log(`✅ Leaderboard obtenido (${gameType}):`, leaderboardWithNames.length)
    return leaderboardWithNames
  } catch (error) {
    console.error('❌ Error obteniendo leaderboard:', error)
    throw error
  }
}

/**
 * Obtener leaderboard global (todos los juegos)
 */
export async function getGlobalLeaderboard(limitCount = 10) {
  try {
    const q = query(
      collection(db, 'users'),
      orderBy('totalPoints', 'desc'),
      limit(limitCount)
    )

    const querySnapshot = await getDocs(q)
    const leaderboard = []

    querySnapshot.forEach((doc, index) => {
      leaderboard.push({
        position: index + 1,
        id: doc.id,
        ...doc.data()
      })
    })

    console.log('✅ Leaderboard global obtenido:', leaderboard.length)
    return leaderboard
  } catch (error) {
    console.error('❌ Error obteniendo leaderboard global:', error)
    throw error
  }
}

/**
 * Obtener estadísticas de un juego específico
 */
export async function getGameStats(userId, gameType) {
  try {
    const userProfile = await getUserProfile(userId)

    if (!userProfile) {
      return null
    }

    const stats = userProfile.gameStats?.[gameType] || {
      games: 0,
      wins: 0,
      bestScore: 0,
      totalPoints: 0
    }

    const winRate = stats.games > 0 ? ((stats.wins / stats.games) * 100).toFixed(1) : 0

    return {
      gameType,
      ...stats,
      winRate: parseFloat(winRate),
      averageScore: stats.games > 0 ? Math.round(stats.totalPoints / stats.games) : 0
    }
  } catch (error) {
    console.error('❌ Error obteniendo estadísticas del juego:', error)
    throw error
  }
}

/**
 * Actualizar puntos de usuario manualmente
 */
export async function updateUserPoints(userId, pointsToAdd) {
  try {
    const userRef = doc(db, 'users', userId)

    await updateDoc(userRef, {
      totalPoints: increment(pointsToAdd)
    })

    console.log('✅ Puntos actualizados:', pointsToAdd)
    return {
      success: true,
      message: `+${pointsToAdd} puntos agregados`
    }
  } catch (error) {
    console.error('❌ Error actualizando puntos:', error)
    throw error
  }
}

/**
 * Resetear estadísticas del usuario (usar con cuidado)
 */
export async function resetUserStats(userId) {
  try {
    const userRef = doc(db, 'users', userId)

    await updateDoc(userRef, {
      totalPoints: 0,
      totalGamesPlayed: 0,
      totalWins: 0,
      gameStats: {
        memory: { games: 0, wins: 0, bestScore: 0, totalPoints: 0 },
        trivia: { games: 0, wins: 0, bestScore: 0, totalPoints: 0 },
        puzzle: { games: 0, wins: 0, bestScore: 0, totalPoints: 0 },
        race: { games: 0, wins: 0, bestScore: 0, totalPoints: 0 }
      }
    })

    console.log('✅ Estadísticas reseteadas:', userId)
    return {
      success: true,
      message: 'Estadísticas reseteadas correctamente'
    }
  } catch (error) {
    console.error('❌ Error reseteando estadísticas:', error)
    throw error
  }
}
