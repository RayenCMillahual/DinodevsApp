const API_BASE = import.meta.env.VITE_API_BASE

/**
 * Helper para hacer requests autenticados
 */
async function makeAuthenticatedRequest(endpoint, options = {}) {
  const { method = 'GET', body = null } = options

  // Obtener el token desde sessionStorage o localStorage (guardado por Auth0)
  let token = sessionStorage.getItem('auth0.access_token')
  if (!token) {
    token = localStorage.getItem('auth0.access_token')
  }

  if (!token) {
    throw new Error('No authentication token found. Please login.')
  }

  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    method,
    headers,
    ...(body && { body: JSON.stringify(body) })
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data?.message || `HTTP ${response.status}`)
  }

  return data
}

export async function saveMemoryGameScore(scoreData, token = null) {
  try {
    console.log('📤 Sending memory score to API:', scoreData)

    const headers = {
      'Content-Type': 'application/json'
    }

    if (token) {
      headers['Authorization'] = `Bearer ${token}`
    }

    const response = await fetch(`${API_BASE}/games/memory/score`, {
      method: 'POST',
      headers,
      body: JSON.stringify(scoreData)
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data?.message || 'Error saving score')
    }

    console.log('✅ Memory score saved successfully!', data)
    return {
      success: true,
      data: data.data,
      message: data.message
    }
  } catch (error) {
    console.error('❌ Error saving memory score:', error)
    throw error
  }
}

export async function getMemoryGameScores() {
  try {
    const data = await makeAuthenticatedRequest('/games/memory/scores', {
      method: 'GET'
    })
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
