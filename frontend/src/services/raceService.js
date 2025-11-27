import { apiClient } from './api'

export function calculateScore(winner, clickCount, timeRemaining = 0, competitorCount = 2) {
  const baseScore = winner ? 100 : 50
  const speedBonus = Math.max(0, ((40 - clickCount) / 40) * 300)
  const timeBonus = Math.max(0, (timeRemaining / 30) * 200)
  const difficultyFactor = 1 + (competitorCount - 1) * 0.5

  return Math.round((baseScore + speedBonus + timeBonus) * difficultyFactor)
}

export function getScoreMessage(winner, score) {
  if (winner) {
    if (score >= 500) return 'CAMPEÓN! Aplastaste a todos'
    if (score >= 400) return 'Excelente carrera!'
    return 'Ganaste! Buen trabajo'
  } else {
    if (score >= 300) return 'Casi casi... casi ganas'
    if (score >= 150) return 'Buen intento, sigue mejorando'
    return 'Vuelve a intentarlo'
  }
}

export async function saveRaceScore(scoreData) {
  return apiClient.post('/games/race/score', scoreData)
}

export async function getRaceScores() {
  return apiClient.get('/games/race/scores')
}

export async function getRaceLeaderboard(period = 'all') {
  return apiClient.get('/games/race/leaderboard', { period })
}

export async function getRaceStats() {
  return apiClient.get('/games/race/stats')
}
