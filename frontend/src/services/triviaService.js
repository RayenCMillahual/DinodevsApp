import { useAuth0 } from '@auth0/auth0-vue'

const API_BASE = import.meta.env.VITE_API_BASE

/**
 * Calculate trivia game score based on performance
 *
 * Score Formula:
 * - Base: 100 points per correct answer
 * - Time Bonus: (secondsRemaining / 15) * 50 per question (up to 50 points)
 * - Consecutive Bonus: (streak - 1) * 10 points per consecutive correct
 *
 * @param {number} correctAnswers - Total correct answers out of 10
 * @param {number} avgResponseTime - Average time taken per question (in seconds)
 * @param {number} maxConsecutive - Longest streak of correct answers
 * @returns {number} Total score
 */
export function calculateScore(correctAnswers, avgResponseTime = 7.5, maxConsecutive = 0) {
  // Base score: 100 points per correct answer
  let baseScore = correctAnswers * 100

  // Time bonus: Faster answers = more points (up to 50 per correct answer)
  // If answered in 1 second: 50 bonus points
  // If answered in 7.5 seconds: 25 bonus points
  // If answered in 15 seconds: 0 bonus points
  const timeBonus = Math.max(0, ((15 - avgResponseTime) / 15) * 50 * correctAnswers)

  // Consecutive bonus: 10 points per consecutive correct answer (after first)
  const consecutiveBonus = Math.max(0, (maxConsecutive - 1) * 10)

  const totalScore = Math.round(baseScore + timeBonus + consecutiveBonus)
  return Math.max(0, totalScore)
}

/**
 * Get motivational message based on score
 *
 * @param {number} score - Player's score
 * @param {number} correctAnswers - Total correct answers
 * @returns {string} Motivational message
 */
export function getScoreMessage(score, correctAnswers) {
  const percentage = (correctAnswers / 10) * 100

  if (percentage === 100) return '¡Extraordinario! Eres un maestro de los dinosaurios 🦖'
  if (percentage >= 90) return '¡Excelente! Casi perfecto 🦕'
  if (percentage >= 80) return '¡Muy bien! Muy buen conocimiento 🎉'
  if (percentage >= 70) return '¡Buen trabajo! Vas aprendiendo 👍'
  if (percentage >= 60) return 'No está mal. Sigue intentando 💪'
  if (percentage >= 50) return 'Necesitas practicar más 📚'
  return 'Vuelve a intentarlo, aprenderás más 🎓'
}

/**
 * Save trivia score to backend
 *
 * @param {Object} scoreData - Score data object
 * @param {number} scoreData.score - Final score
 * @param {number} scoreData.correctAnswers - Correct answers count
 * @param {number} scoreData.totalQuestions - Total questions answered
 * @param {number} scoreData.avgResponseTime - Average response time
 * @param {number} scoreData.maxConsecutive - Max consecutive correct
 * @returns {Promise<Object>} Response with success status
 */
export async function saveTriviaScore(scoreData) {
  const { getAccessTokenSilently } = useAuth0()

  try {
    const token = await getAccessTokenSilently({
      authorizationParams: { audience: import.meta.env.VITE_AUTH0_AUDIENCE }
    })

    const response = await fetch(`${API_BASE}/games/trivia/score`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(scoreData)
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data?.message || 'Error saving trivia score')
    }

    return {
      success: true,
      data: data.data,
      message: data.message
    }
  } catch (error) {
    console.error('Error saving trivia score:', error)
    throw error
  }
}

/**
 * Get user's trivia scores history
 *
 * @returns {Promise<Object>} Object with scores array
 */
export async function getTriviaScores() {
  const { getAccessTokenSilently } = useAuth0()

  try {
    const token = await getAccessTokenSilently({
      authorizationParams: { audience: import.meta.env.VITE_AUTH0_AUDIENCE }
    })

    const response = await fetch(`${API_BASE}/games/trivia/scores`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      }
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data?.message || 'Error fetching trivia scores')
    }

    return {
      success: true,
      scores: data.scores || [],
      userId: data.userId
    }
  } catch (error) {
    console.error('Error fetching trivia scores:', error)
    throw error
  }
}

/**
 * Get trivia leaderboard (top 10 players)
 *
 * @param {string} period - 'week', 'month', or 'all'
 * @returns {Promise<Object>} Object with leaderboard array
 */
export async function getTriviaLeaderboard(period = 'all') {
  const { getAccessTokenSilently } = useAuth0()

  try {
    const token = await getAccessTokenSilently({
      authorizationParams: { audience: import.meta.env.VITE_AUTH0_AUDIENCE }
    })

    const response = await fetch(`${API_BASE}/games/trivia/leaderboard?period=${period}`, {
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
 * Get user's trivia statistics
 *
 * @returns {Promise<Object>} Statistics object
 */
export async function getTriviaStats() {
  const { getAccessTokenSilently } = useAuth0()

  try {
    const token = await getAccessTokenSilently({
      authorizationParams: { audience: import.meta.env.VITE_AUTH0_AUDIENCE }
    })

    const response = await fetch(`${API_BASE}/games/trivia/stats`, {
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
        totalGames: 0,
        averageScore: 0,
        bestScore: 0,
        accuracy: 0
      }
    }
  } catch (error) {
    console.error('Error fetching stats:', error)
    throw error
  }
}
