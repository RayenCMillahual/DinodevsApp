import { useAuth0 } from '@auth0/auth0-vue'

const API_BASE = import.meta.env.VITE_API_BASE

export async function saveMemoryGameScore(scoreData) {
  const { getAccessTokenSilently } = useAuth0()

  try {
    const token = await getAccessTokenSilently({
      authorizationParams: { audience: import.meta.env.VITE_AUTH0_AUDIENCE }
    })

    const response = await fetch(`${API_BASE}/games/memory/score`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(scoreData)
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data?.message || 'Error saving score')
    }

    return {
      success: true,
      data: data.data,
      message: data.message
    }
  } catch (error) {
    console.error('Error saving score:', error)
    throw error
  }
}

export async function getMemoryGameScores() {
  const { getAccessTokenSilently } = useAuth0()

  try {
    const token = await getAccessTokenSilently({
      authorizationParams: { audience: import.meta.env.VITE_AUTH0_AUDIENCE }
    })

    const response = await fetch(`${API_BASE}/games/memory/scores`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      }
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data?.message || 'Error fetching scores')
    }

    return {
      success: true,
      scores: data.scores || [],
      userId: data.userId
    }
  } catch (error) {
    console.error('Error fetching scores:', error)
    throw error
  }
}

// Calcular puntuación basada en tiempo y intentos
export function calculateScore(timeRemaining, attempts, totalCards = 6) {
  // Puntuación base por completar el juego
  let baseScore = 1000

  // Bonificación por tiempo restante (hasta 500 puntos)
  const timeBonus = Math.floor((timeRemaining / 60) * 500)

  // Penalización por intentos (20 puntos menos por intento)
  const attemptPenalty = attempts * 20

  // Bonus adicional si lo completó muy rápido (en menos de 10 segundos)
  let speedBonus = 0
  if (timeRemaining > 50) {
    speedBonus = 250
  }

  const totalScore = Math.max(0, baseScore + timeBonus - attemptPenalty + speedBonus)

  return Math.round(totalScore)
}

// Obtener mensajde éxito basado en la puntuación
export function getScoreMessage(score) {
  if (score >= 1500) return '¡Extraordinario! 🦖'
  if (score >= 1200) return '¡Excelente! 🦕'
  if (score >= 1000) return '¡Muy Bien! 🎉'
  if (score >= 700) return '¡Buen Trabajo! 👍'
  return '¡Buen intento! 💪'
}
