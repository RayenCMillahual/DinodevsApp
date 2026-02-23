import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  addDoc,
  updateDoc,
  serverTimestamp,
  collectionGroup
} from 'firebase/firestore'
import { db } from '../config/firebase'

// Guardar puntuacion de un juego en Firestore
export async function saveGameScore(userId, gameName, scoreData) {
  try {
    console.log('📝 Intentando guardar puntuación:', { userId, gameName, scoreData })

    const scoresRef = collection(db, 'users', userId, 'gameScores', gameName, 'scores')
    const docRef = await addDoc(scoresRef, {
      ...scoreData,
      timestamp: serverTimestamp(),
      game: gameName
    })

    console.log('✅ Puntuación guardada en Firestore:', docRef.id)

    // Actualizar estadisticas del juego
    await updateGameStats(userId, gameName, scoreData)

    console.log('Score guardada para ' + gameName + ':', docRef.id)
    return docRef.id
  } catch (error) {
    console.error('❌ Error guardando puntuacion de ' + gameName + ':', error.message, error.code)
    throw error
  }
}

// Obtener todas las puntuaciones de un usuario en un juego
export async function getUserGameScores(userId, gameName, limitCount = 10) {
  try {
    console.log('📜 Obteniendo puntuaciones de:', gameName)

    const scoresRef = collection(db, 'users', userId, 'gameScores', gameName, 'scores')
    const q = query(scoresRef, orderBy('timestamp', 'desc'), limit(limitCount))
    const snapshot = await getDocs(q)

    console.log(`✅ ${snapshot.docs.length} puntuaciones encontradas para ${gameName}`)

    return snapshot.docs.map(doc => ({
      id: doc.id,
      game: gameName,
      ...doc.data(),
      timestamp: doc.data().timestamp?.toDate?.() || doc.data().timestamp
    }))
  } catch (error) {
    console.error('❌ Error obteniendo puntuaciones de ' + gameName + ':', error.message)
    return []
  }
}

// Obtener estadisticas de un juego del usuario
export async function getUserGameStats(userId, gameName) {
  try {
    console.log('📈 Obteniendo estadísticas de:', gameName)

    const statsRef = doc(db, 'users', userId, 'gameStats', gameName)
    const statsSnap = await getDoc(statsRef)

    if (statsSnap.exists()) {
      console.log('✅ Estadísticas encontradas:', statsSnap.data())
      return statsSnap.data()
    }

    console.log('ℹ️ No hay estadísticas previas para:', gameName)

    // Retornar estadísticas vacías
    return {
      game: gameName,
      totalGames: 0,
      bestScore: 0,
      averageScore: 0,
      lastScore: null,
      lastPlayedAt: null
    }
  } catch (error) {
    console.error('❌ Error obteniendo estadisticas de ' + gameName + ':', error.message)
    // Retornar estadísticas vacías en lugar de lanzar error
    return {
      game: gameName,
      totalGames: 0,
      bestScore: 0,
      averageScore: 0,
      lastScore: null,
      lastPlayedAt: null
    }
  }
}

// Actualizar estadisticas del usuario para un juego
async function updateGameStats(userId, gameName, scoreData) {
  try {
    console.log('📊 Actualizando estadísticas para:', gameName)

    // Obtener el documento de estadísticas actual
    const statsRef = doc(db, 'users', userId, 'gameStats', gameName)
    const statsSnap = await getDoc(statsRef)

    const currentScore = scoreData.score || 0
    let bestScore = currentScore
    let totalGames = 1
    let averageScore = currentScore

    if (statsSnap.exists()) {
      const currentStats = statsSnap.data()
      // Usar los valores existentes y actualizar
      bestScore = Math.max(currentStats.bestScore || 0, currentScore)
      totalGames = (currentStats.totalGames || 0) + 1

      // Recalcular promedio
      const sumScores = (currentStats.totalGames || 0) * (currentStats.averageScore || 0) + currentScore
      averageScore = Math.round(sumScores / totalGames)

      console.log(`📈 Stats previas - Mejor: ${currentStats.bestScore}, Total: ${currentStats.totalGames}`)
    }

    // Guardar estadísticas actualizadas
    await setDoc(statsRef, {
      game: gameName,
      bestScore,
      averageScore,
      totalGames,
      lastScore: currentScore,
      lastPlayedAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    }, { merge: true })

    console.log(`✅ Estadísticas actualizadas - Mejor: ${bestScore}, Promedio: ${averageScore}, Total: ${totalGames}`)
  } catch (error) {
    console.error('❌ Error actualizando estadisticas de ' + gameName + ':', error.message)
  }
}

// Obtener estadisticas generales del usuario
export async function getUserGeneralStats(userId) {
  try {
    const games = ['memory', 'trivia', 'puzzle', 'runner']
    const stats = {
      userId,
      totalGamesPlayed: 0,
      averageScoreOverall: 0,
      bestGameScore: 0,
      lastPlayedAt: null,
      gameStats: {}
    }

    // Obtener stats de todos los juegos en paralelo
    const allGameStats = await Promise.all(
      games.map(game => getUserGameStats(userId, game))
    )

    let totalScore = 0
    let totalGames = 0

    allGameStats.forEach((gameStats, index) => {
      const gameName = games[index]
      if (gameStats) {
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
      }
    })

    stats.totalGamesPlayed = totalGames
    stats.averageScoreOverall = totalGames > 0 ? Math.round(totalScore / totalGames) : 0

    return stats
  } catch (error) {
    console.error('Error obteniendo estadisticas generales:', error)
    return null
  }
}

// Obtener leaderboard global de un juego
export async function getGameLeaderboard(gameName, period = 'all', limitCount = 10) {
  try {
    console.log('📊 Cargando leaderboard de:', gameName)

    // Por ahora, retornar un array vacío
    // El leaderboard requiere índices especiales en Firestore
    // Se implementará cuando se creen los índices
    return []
  } catch (error) {
    console.error('Error obteniendo leaderboard de ' + gameName + ':', error)
    return []
  }
}

// Crear o actualizar perfil de usuario
export async function createUserProfile(userId, userData) {
  try {
    const userRef = doc(db, 'users', userId)
    await setDoc(userRef, {
      uid: userId,
      email: userData.email,
      name: userData.name || (userData.email?.split('@')[0] || 'Usuario'),
      avatar: userData.avatar || null,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    }, { merge: true })

    console.log('Perfil de usuario creado:', userId)
    return userRef
  } catch (error) {
    console.error('Error creando perfil de usuario:', error)
    throw error
  }
}

// Obtener perfil de usuario
export async function getUserProfile(userId) {
  try {
    const userRef = doc(db, 'users', userId)
    const userSnap = await getDoc(userRef)

    if (userSnap.exists()) {
      return userSnap.data()
    }
    return null
  } catch (error) {
    console.error('Error obteniendo perfil de usuario:', error)
    return null
  }
}
