import { ref, computed } from 'vue'
import { useAuth0 } from '@auth0/auth0-vue'

const API_BASE = import.meta.env.VITE_API_BASE

/**
 * Composable para manejar estadísticas del usuario
 * Almacena puntos acumulados, historiales de juegos, etc.
 */
export function useUserStats() {
  const { getAccessTokenSilently } = useAuth0()

  // State
  const totalPoints = ref(0)
  const userStats = ref({
    totalGamesPlayed: 0,
    totalWins: 0,
    memoryStats: { games: 0, bestScore: 0, avgScore: 0, totalPoints: 0 },
    triviaStats: { games: 0, bestScore: 0, avgScore: 0, accuracy: 0, totalPoints: 0 },
    puzzleStats: { games: 0, bestScore: 0, avgScore: 0, avgMovements: 0, totalPoints: 0 },
    raceStats: { games: 0, wins: 0, bestScore: 0, avgScore: 0, totalPoints: 0 }
  })
  const recentGames = ref([])

  // Computed
  const winRate = computed(() => {
    if (userStats.value.totalGamesPlayed === 0) return 0
    return Math.round((userStats.value.totalWins / userStats.value.totalGamesPlayed) * 100)
  })

  /**
   * Cargar estadísticas del usuario desde localStorage y/o backend
   */
  async function loadUserStats() {
    try {
      // First try localStorage
      const localStats = localStorage.getItem(`userStats_${Date.now().toString().slice(0, 8)}`)
      if (localStats) {
        const stats = JSON.parse(localStats)
        totalPoints.value = stats.totalPoints || 0
        userStats.value = stats.userStats || userStats.value
        recentGames.value = stats.recentGames || []
      } else {
        // Initialize with default values
        totalPoints.value = 0
        userStats.value.totalGamesPlayed = 0
        userStats.value.totalWins = 0
      }
    } catch (error) {
      console.error('Error loading user stats:', error)
    }
  }

  /**
   * Registrar un juego completado
   * @param {Object} gameData - Datos del juego
   */
  async function recordGameScore(gameData) {
    const { gameName, gameType, score, result, metadata = {} } = gameData

    try {
      // Increment total games
      userStats.value.totalGamesPlayed++

      let gameStats = userStats.value[`${gameType}Stats`]
      let pointsGained = 0

      if (!gameStats) {
        console.error(`Unknown game type: ${gameType}`)
        return
      }

      // Update game-specific stats
      gameStats.games++
      gameStats.totalPoints = (gameStats.totalPoints || 0) + score
      gameStats.avgScore = Math.round(gameStats.totalPoints / gameStats.games)

      // Update best score
      if (score > gameStats.bestScore) {
        gameStats.bestScore = score
      }

      // Determine if it was a win or loss
      const isWin = result === 'win'
      if (isWin) {
        userStats.value.totalWins++
        pointsGained = score
      } else {
        // Consolation points for participating
        pointsGained = Math.max(10, Math.round(score / 2))
      }

      // Add to total points
      totalPoints.value += pointsGained

      // Update game-specific stats based on game type
      switch (gameType) {
        case 'memory':
          gameStats.attempts = metadata.attempts || 0
          gameStats.timeRemaining = metadata.timeRemaining || 0
          break

        case 'trivia':
          gameStats.correctAnswers = metadata.correctAnswers || 0
          gameStats.totalQuestions = metadata.totalQuestions || 10
          gameStats.accuracy = Math.round((metadata.correctAnswers / metadata.totalQuestions) * 100)
          break

        case 'puzzle':
          gameStats.avgMovements = metadata.movements || 0
          gameStats.difficulty = metadata.difficulty || 'normal'
          break

        case 'race':
          if (isWin) {
            gameStats.wins = (gameStats.wins || 0) + 1
          }
          gameStats.clickCount = metadata.clickCount || 0
          break
      }

      // Add to recent games
      const gameRecord = {
        id: `${gameType}_${Date.now()}`,
        gameName: gameName,
        gameType: gameType,
        score: score,
        result: result,
        resultText: isWin ? 'Victoria' : 'Derrota',
        pointsGained: pointsGained,
        timestamp: new Date().toISOString(),
        metadata: metadata
      }

      recentGames.value.unshift(gameRecord)

      // Keep only last 20 games
      if (recentGames.value.length > 20) {
        recentGames.value = recentGames.value.slice(0, 20)
      }

      // Save to localStorage
      saveStatsToLocalStorage()

      // Try to save to backend
      await saveStatsToBackend(gameRecord)

      return {
        success: true,
        pointsGained: pointsGained,
        totalPoints: totalPoints.value,
        isNewBestScore: score === gameStats.bestScore
      }
    } catch (error) {
      console.error('Error recording game score:', error)
      return { success: false, error: error.message }
    }
  }

  /**
   * Guardar estadísticas en localStorage
   */
  function saveStatsToLocalStorage() {
    try {
      const statsToSave = {
        totalPoints: totalPoints.value,
        userStats: userStats.value,
        recentGames: recentGames.value,
        lastUpdated: new Date().toISOString()
      }

      // Use a key that changes daily to prevent excessive storage
      const dateKey = new Date().toISOString().split('T')[0]
      localStorage.setItem(`userGameStats_${dateKey}`, JSON.stringify(statsToSave))
    } catch (error) {
      console.error('Error saving stats to localStorage:', error)
    }
  }

  /**
   * Guardar estadísticas en backend
   */
  async function saveStatsToBackend(gameRecord) {
    try {
      const token = await getAccessTokenSilently({
        authorizationParams: { audience: import.meta.env.VITE_AUTH0_AUDIENCE }
      })

      const response = await fetch(`${API_BASE}/user/game-record`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          gameRecord: gameRecord,
          totalPoints: totalPoints.value,
          stats: userStats.value
        })
      })

      if (!response.ok) {
        console.warn('Could not save stats to backend')
      }
    } catch (error) {
      console.warn('Backend stats save failed, using localStorage:', error)
    }
  }

  /**
   * Obtener estadísticas de un juego específico
   */
  function getGameStats(gameType) {
    return userStats.value[`${gameType}Stats`] || {}
  }

  /**
   * Obtener últimos N juegos
   */
  function getRecentGames(count = 10) {
    return recentGames.value.slice(0, count)
  }

  /**
   * Resetear todas las estadísticas (solo para desarrollo/admin)
   */
  function resetStats() {
    totalPoints.value = 0
    userStats.value = {
      totalGamesPlayed: 0,
      totalWins: 0,
      memoryStats: { games: 0, bestScore: 0, avgScore: 0, totalPoints: 0 },
      triviaStats: { games: 0, bestScore: 0, avgScore: 0, accuracy: 0, totalPoints: 0 },
      puzzleStats: { games: 0, bestScore: 0, avgScore: 0, avgMovements: 0, totalPoints: 0 },
      raceStats: { games: 0, wins: 0, bestScore: 0, avgScore: 0, totalPoints: 0 }
    }
    recentGames.value = []
    localStorage.removeItem(`userGameStats_${new Date().toISOString().split('T')[0]}`)
  }

  return {
    // State
    totalPoints,
    userStats,
    recentGames,

    // Computed
    winRate,

    // Methods
    loadUserStats,
    recordGameScore,
    saveStatsToLocalStorage,
    saveStatsToBackend,
    getGameStats,
    getRecentGames,
    resetStats
  }
}
