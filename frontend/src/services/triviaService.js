import { apiClient } from './api'

export function calculateScore(correctAnswers, avgResponseTime = 7.5, maxConsecutive = 0) {
  let baseScore = correctAnswers * 100
  const timeBonus = Math.max(0, ((15 - avgResponseTime) / 15) * 50 * correctAnswers)
  const consecutiveBonus = Math.max(0, (maxConsecutive - 1) * 10)
  const totalScore = Math.round(baseScore + timeBonus + consecutiveBonus)
  return Math.max(0, totalScore)
}

export function getScoreMessage(score, correctAnswers) {
  const percentage = (correctAnswers / 10) * 100

  if (percentage === 100) return 'Extraordinario! Eres un maestro de los dinosaurios'
  if (percentage >= 90) return 'Excelente! Casi perfecto'
  if (percentage >= 80) return 'Muy bien! Muy buen conocimiento'
  if (percentage >= 70) return 'Buen trabajo! Vas aprendiendo'
  if (percentage >= 60) return 'No está mal. Sigue intentando'
  if (percentage >= 50) return 'Necesitas practicar más'
  return 'Vuelve a intentarlo, aprenderás más'
}

export async function saveTriviaScore(scoreData) {
  return apiClient.post('/games/trivia/score', scoreData)
}

export async function getTriviaScores() {
  return apiClient.get('/games/trivia/scores')
}

export async function getTriviaLeaderboard(period = 'all') {
  return apiClient.get('/games/trivia/leaderboard', { period })
}

export async function getTriviaStats() {
  return apiClient.get('/games/trivia/stats')
}
