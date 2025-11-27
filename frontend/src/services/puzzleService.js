import { apiClient } from './api'

export function calculateScore(movements, difficulty = 'normal', usedHint = false) {
  const baseScoringMap = { easy: 500, normal: 1000, hard: 1500 }
  const basePiecesCount = { easy: 9, normal: 16, hard: 25 }

  const baseScore = baseScoringMap[difficulty]
  const totalPieces = basePiecesCount[difficulty]
  const difficultyMultiplier = totalPieces / 9
  const movementPenalty = movements * 2
  const assistanceBonus = !usedHint ? 250 : 0

  const totalScore = Math.max(0, Math.round(baseScore * difficultyMultiplier - movementPenalty + assistanceBonus))
  return totalScore
}

export function getScoreMessage(score, difficulty) {
  const baseScores = { easy: 500, normal: 1000, hard: 1500 }
  const baseScore = baseScores[difficulty]
  const percentage = (score / baseScore) * 100

  if (percentage >= 90) return 'Extraordinario! Eres un experto en puzzles'
  if (percentage >= 75) return 'Excelente! Muy buena precisión'
  if (percentage >= 60) return 'Muy bien! Buen trabajo'
  if (percentage >= 45) return 'Buen intento! Sigue mejorando'
  return 'Vuelve a intentarlo, lo lograrás'
}

export async function savePuzzleScore(scoreData) {
  return apiClient.post('/games/puzzle/score', scoreData)
}

export async function getPuzzleScores() {
  return apiClient.get('/games/puzzle/scores')
}

export async function getPuzzleLeaderboard(period = 'all') {
  return apiClient.get('/games/puzzle/leaderboard', { period })
}
