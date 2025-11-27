import { useAuth0 } from '@auth0/auth0-vue'

const API_BASE = import.meta.env.VITE_API_BASE

/**
 * Calculate race game score based on performance
 *
 * Score Formula:
 * - Base: 100 if winner, 50 if not
 * - Speed Bonus: (40 - clickCount) / 40 * 300 (fewer clicks = more points)
 * - Time Bonus: (timeRemaining / 30) * 200
 * - Difficulty Factor: 1 + (competitorCount - 1) * 0.5
 *
 * @param {boolean} winner - Whether player won the race
 * @param {number} clickCount - Number of clicks made
 * @param {number} timeRemaining - Remaining time in seconds
 * @param {number} competitorCount - Number of competitors faced
 * @returns {number} Total score
 */
export function calculateScore(winner, clickCount, timeRemaining = 0, competitorCount = 2) {
  const baseScore = winner ? 100 : 50
  const speedBonus = Math.max(0, ((40 - clickCount) / 40) * 300)
  const timeBonus = Math.max(0, (timeRemaining / 30) * 200)
  const difficultyFactor = 1 + (competitorCount - 1) * 0.5

  return Math.round((baseScore + speedBonus + timeBonus) * difficultyFactor)
}

/**
 * Get motivational message based on result
 *
 * @param {boolean} winner - Whether player won
 * @param {number} score - Player's score
 * @returns {string} Motivational message
 */
export function getScoreMessage(winner, score) {
  if (winner) {
    if (score >= 500) return '¡CAMPEÓN! Aplastaste a todos 🏆'
    if (score >= 400) return '¡Excelente carrera! 🎉'
    return '¡Ganaste! Buen trabajo 👍'
  } else {
    if (score >= 300) return 'Casi casi... casi ganas 😅'
    if (score >= 150) return 'Buen intento, sigue mejorando 💪'
    return 'Vuelve a intentarlo 🎯'
  }
}

/**
 * Save race score to backend
 *
 * @param {Object} scoreData - Score data object
 * @param {number} scoreData.score - Final score
 * @param {number} scoreData.position - Final position (1 = winner)
 * @param {number} scoreData.time - Time taken in seconds
 * @param {number} scoreData.clickCount - Number of clicks
 * @param {number} scoreData.competitorCount - Number of competitors
 * @param {boolean} scoreData.winner - Whether player won
 * @returns {Promise<Object>} Response with success status
 */
export async function saveRaceScore(scoreData) {
  const { getAccessTokenSilently } = useAuth0()

  try {
    const token = await getAccessTokenSilently({
      authorizationParams: { audience: import.meta.env.VITE_AUTH0_AUDIENCE }
    })

    const response = await fetch(`${API_BASE}/games/race/score`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(scoreData)
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data?.message || 'Error saving race score')
    }

    return {
      success: true,
      data: data.data,
      message: data.message
    }
  } catch (error) {
    console.error('Error saving race score:', error)
    throw error
  }
}

/**
 * Get user's race scores history
 *
 * @returns {Promise<Object>} Object with scores array
 */
export async function getRaceScores() {
  const { getAccessTokenSilently } = useAuth0()

  try {
    const token = await getAccessTokenSilently({
      authorizationParams: { audience: import.meta.env.VITE_AUTH0_AUDIENCE }
    })

    const response = await fetch(`${API_BASE}/games/race/scores`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      }
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data?.message || 'Error fetching race scores')
    }

    return {
      success: true,
      scores: data.scores || [],
      userId: data.userId
    }
  } catch (error) {
    console.error('Error fetching race scores:', error)
    throw error
  }
}

/**
 * Get race leaderboard (top 10 players)
 *
 * @param {string} period - 'week', 'month', or 'all'
 * @returns {Promise<Object>} Object with leaderboard array
 */
export async function getRaceLeaderboard(period = 'all') {
  const { getAccessTokenSilently } = useAuth0()

  try {
    const token = await getAccessTokenSilently({
      authorizationParams: { audience: import.meta.env.VITE_AUTH0_AUDIENCE }
    })

    const response = await fetch(`${API_BASE}/games/race/leaderboard?period=${period}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      }
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data?.message || 'Error fetching leaderboard')
    }

    return {
      success: true,
      leaderboard: data.leaderboard || [],
      period: period
    }
  } catch (error) {
    console.error('Error fetching leaderboard:', error)
    throw error
  }
}

/**
 * Get user's race statistics
 *
 * @returns {Promise<Object>} Statistics object with wins, total races, win rate
 */
export async function getRaceStats() {
  const { getAccessTokenSilently } = useAuth0()

  try {
    const token = await getAccessTokenSilently({
      authorizationParams: { audience: import.meta.env.VITE_AUTH0_AUDIENCE }
    })

    const response = await fetch(`${API_BASE}/games/race/stats`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      }
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data?.message || 'Error fetching stats')
    }

    return {
      success: true,
      stats: data.stats || {
        totalRaces: 0,
        wins: 0,
        winRate: 0,
        averageScore: 0
      }
    }
  } catch (error) {
    console.error('Error fetching stats:', error)
    throw error
  }
}
