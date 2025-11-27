import { useAuth0 } from '@auth0/auth0-vue'

const API_BASE = import.meta.env.VITE_API_BASE

/**
 * Calculate puzzle game score based on performance
 *
 * Score Formula:
 * - Base: 500 (easy) | 1000 (normal) | 1500 (hard)
 * - Difficulty Multiplier: totalPieces / 9
 * - Movement Penalty: movements * 2
 * - Assistance Bonus: 250 if no hints used
 *
 * @param {number} movements - Total movements made
 * @param {string} difficulty - 'easy', 'normal', or 'hard'
 * @param {boolean} usedHint - Whether player used hints
 * @returns {number} Total score
 */
export function calculateScore(movements, difficulty = 'normal', usedHint = false) {
  const baseScoringMap = {
    easy: 500,
    normal: 1000,
    hard: 1500
  }

  const basePiecesCount = {
    easy: 9,
    normal: 16,
    hard: 25
  }

  const baseScore = baseScoringMap[difficulty]
  const totalPieces = basePiecesCount[difficulty]
  const difficultyMultiplier = totalPieces / 9

  // Movement penalty: 2 points per movement
  const movementPenalty = movements * 2

  // Assistance bonus: 250 points if no hints were used
  const assistanceBonus = !usedHint ? 250 : 0

  const totalScore = Math.max(0, Math.round(baseScore * difficultyMultiplier - movementPenalty + assistanceBonus))
  return totalScore
}

/**
 * Get motivational message based on score
 *
 * @param {number} score - Player's score
 * @param {string} difficulty - Game difficulty
 * @returns {string} Motivational message
 */
export function getScoreMessage(score, difficulty) {
  const baseScores = { easy: 500, normal: 1000, hard: 1500 }
  const baseScore = baseScores[difficulty]
  const percentage = (score / baseScore) * 100

  if (percentage >= 90) return '¡Extraordinario! Eres un experto en puzzles 🧩'
  if (percentage >= 75) return '¡Excelente! Muy buena precisión 🎉'
  if (percentage >= 60) return '¡Muy bien! Buen trabajo 👍'
  if (percentage >= 45) return '¡Buen intento! Sigue mejorando 💪'
  return 'Vuelve a intentarlo, lo lograrás 🎓'
}

/**
 * Save puzzle score to backend
 *
 * @param {Object} scoreData - Score data object
 * @param {number} scoreData.score - Final score
 * @param {number} scoreData.movements - Number of movements
 * @param {string} scoreData.difficulty - Game difficulty
 * @param {number} scoreData.time - Time taken in seconds
 * @param {boolean} scoreData.usedHint - Whether hints were used
 * @returns {Promise<Object>} Response with success status
 */
export async function savePuzzleScore(scoreData) {
  const { getAccessTokenSilently } = useAuth0()

  try {
    const token = await getAccessTokenSilently({
      authorizationParams: { audience: import.meta.env.VITE_AUTH0_AUDIENCE }
    })

    const response = await fetch(`${API_BASE}/games/puzzle/score`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(scoreData)
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data?.message || 'Error saving puzzle score')
    }

    return {
      success: true,
      data: data.data,
      message: data.message
    }
  } catch (error) {
    console.error('Error saving puzzle score:', error)
    throw error
  }
}

/**
 * Get user's puzzle scores history
 *
 * @returns {Promise<Object>} Object with scores array
 */
export async function getPuzzleScores() {
  const { getAccessTokenSilently } = useAuth0()

  try {
    const token = await getAccessTokenSilently({
      authorizationParams: { audience: import.meta.env.VITE_AUTH0_AUDIENCE }
    })

    const response = await fetch(`${API_BASE}/games/puzzle/scores`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      }
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data?.message || 'Error fetching puzzle scores')
    }

    return {
      success: true,
      scores: data.scores || [],
      userId: data.userId
    }
  } catch (error) {
    console.error('Error fetching puzzle scores:', error)
    throw error
  }
}

/**
 * Get puzzle leaderboard (top 10 players)
 *
 * @param {string} period - 'week', 'month', or 'all'
 * @returns {Promise<Object>} Object with leaderboard array
 */
export async function getPuzzleLeaderboard(period = 'all') {
  const { getAccessTokenSilently } = useAuth0()

  try {
    const token = await getAccessTokenSilently({
      authorizationParams: { audience: import.meta.env.VITE_AUTH0_AUDIENCE }
    })

    const response = await fetch(`${API_BASE}/games/puzzle/leaderboard?period=${period}`, {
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
