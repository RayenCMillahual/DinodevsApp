/**
 * Sistema de Logros y Trofeos para DinosDevs
 * Rastrea logros basados en desempeño del jugador
 */

import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore'
import { db } from '../config/firebase'

// Definición de todos los logros disponibles
export const ACHIEVEMENTS = {
  // Logros de Memory Game
  MEMORY_MASTER: {
    id: 'memory_master',
    name: '🧠 Maestro de Memoria',
    description: 'Obtén 200+ puntos en Memory Game',
    icon: '🧠',
    type: 'memory',
    condition: (stats) => stats.bestScore >= 200,
    reward: 50
  },
  MEMORY_PERFECT: {
    id: 'memory_perfect',
    name: '⭐ Memoria Perfecta',
    description: 'Consigue 100% de eficiencia en Memory Game',
    icon: '⭐',
    type: 'memory',
    condition: (stats) => stats.totalGames >= 5 && stats.averageScore >= 250,
    reward: 100
  },
  MEMORY_STREAK: {
    id: 'memory_streak',
    name: '🔥 Racha de Memoria',
    description: 'Juega Memory Game 5 veces seguidas',
    icon: '🔥',
    type: 'memory',
    condition: (stats) => stats.totalGames >= 5,
    reward: 30
  },

  // Logros de Trivia
  TRIVIA_GENIUS: {
    id: 'trivia_genius',
    name: '🧬 Genio de Trivia',
    description: 'Obtén 90%+ de aciertos en Trivia',
    icon: '🧬',
    type: 'trivia',
    condition: (stats) => stats.bestScore >= 450,
    reward: 50
  },
  TRIVIA_EXPERT: {
    id: 'trivia_expert',
    name: '👨‍🎓 Experto en Dinosaurios',
    description: 'Acumula 300+ puntos en Trivia',
    icon: '👨‍🎓',
    type: 'trivia',
    condition: (stats) => stats.totalGames >= 3 && stats.averageScore >= 150,
    reward: 75
  },

  // Logros de Puzzle
  PUZZLE_WIZARD: {
    id: 'puzzle_wizard',
    name: '🧙 Mago de Puzzles',
    description: 'Completa todos los niveles de Puzzle',
    icon: '🧙',
    type: 'puzzle',
    condition: (stats) => stats.bestScore >= 100,
    reward: 60
  },
  PUZZLE_SPEEDRUN: {
    id: 'puzzle_speedrun',
    name: '⚡ Speedrunner',
    description: 'Completa Puzzle en menos de 20 segundos',
    icon: '⚡',
    type: 'puzzle',
    condition: (stats) => stats.bestScore >= 150,
    reward: 40
  },

  // Logros de Runner
  RUNNER_CHAMPION: {
    id: 'runner_champion',
    name: '🏃 Campeón Corredor',
    description: 'Evita 50+ obstáculos en Dino Runner',
    icon: '🏃',
    type: 'runner',
    condition: (stats) => stats.bestScore >= 500,
    reward: 80
  },
  RUNNER_DISTANCE: {
    id: 'runner_distance',
    name: '📏 Conquistador de Distancia',
    description: 'Recorre 1000+ metros en Dino Runner',
    icon: '📏',
    type: 'runner',
    condition: (stats) => stats.bestScore >= 800,
    reward: 100
  },

  // Logros Globales
  FIRST_GAME: {
    id: 'first_game',
    name: '🎮 Primer Juego',
    description: 'Juega tu primer juego',
    icon: '🎮',
    type: 'global',
    condition: (totalGames) => totalGames >= 1,
    reward: 10
  },
  GAMING_ADDICT: {
    id: 'gaming_addict',
    name: '🎯 Adicto a los Juegos',
    description: 'Juega 20+ juegos en total',
    icon: '🎯',
    type: 'global',
    condition: (totalGames) => totalGames >= 20,
    reward: 150
  },
  ALLROUND_MASTER: {
    id: 'allround_master',
    name: '🏅 Maestro Completo',
    description: 'Obtén 100+ puntos en los 4 juegos',
    icon: '🏅',
    type: 'global',
    condition: (gameStats) => {
      return Object.values(gameStats).every(stats => stats.bestScore >= 100)
    },
    reward: 200
  },
  SCORE_COLLECTOR: {
    id: 'score_collector',
    name: '💰 Coleccionista de Puntos',
    description: 'Acumula 1000+ puntos totales',
    icon: '💰',
    type: 'global',
    condition: (totalScore) => totalScore >= 1000,
    reward: 100
  }
}

/**
 * Obtener logros desbloqueados del usuario
 */
export async function getUserAchievements(userId) {
  try {
    console.log('🏆 Obteniendo logros del usuario:', userId)

    const achievementsRef = doc(db, 'users', userId, 'achievements', 'unlocked')
    const achievementsSnap = await getDoc(achievementsRef)

    if (achievementsSnap.exists()) {
      console.log('✅ Logros encontrados:', achievementsSnap.data())
      return achievementsSnap.data().list || []
    }

    console.log('ℹ️ Sin logros desbloqueados aún')
    return []
  } catch (error) {
    console.error('❌ Error obteniendo logros:', error.message)
    return []
  }
}

/**
 * Verificar y desbloquear logros basados en estadísticas
 */
export async function checkAndUnlockAchievements(userId, gameStats, generalStats) {
  try {
    console.log('🔍 Verificando logros disponibles...')

    const unlockedAchievements = await getUserAchievements(userId)
    const newlyUnlocked = []

    // Verificar cada logro
    for (const [key, achievement] of Object.entries(ACHIEVEMENTS)) {
      // Si ya está desbloqueado, saltar
      if (unlockedAchievements.some(a => a.id === achievement.id)) {
        continue
      }

      let isUnlocked = false

      if (achievement.type === 'global') {
        if (key === 'ALLROUND_MASTER') {
          isUnlocked = achievement.condition(gameStats)
        } else if (key === 'SCORE_COLLECTOR') {
          const totalScore = Object.values(gameStats).reduce((sum, stats) => sum + (stats.bestScore || 0), 0)
          isUnlocked = achievement.condition(totalScore)
        } else {
          isUnlocked = achievement.condition(generalStats.totalGamesPlayed)
        }
      } else {
        const stats = gameStats[achievement.type]
        if (stats) {
          isUnlocked = achievement.condition(stats)
        }
      }

      if (isUnlocked) {
        console.log('🎉 ¡LOGRO DESBLOQUEADO!', achievement.name)
        newlyUnlocked.push({
          id: achievement.id,
          name: achievement.name,
          icon: achievement.icon,
          description: achievement.description,
          reward: achievement.reward,
          unlockedAt: new Date().toISOString()
        })
      }
    }

    // Guardar logros desbloqueados
    if (newlyUnlocked.length > 0) {
      const achievementsRef = doc(db, 'users', userId, 'achievements', 'unlocked')
      const currentAchievements = await getDoc(achievementsRef)
      const allAchievements = currentAchievements.exists()
        ? [...currentAchievements.data().list, ...newlyUnlocked]
        : newlyUnlocked

      await setDoc(achievementsRef, {
        list: allAchievements,
        totalReward: allAchievements.reduce((sum, a) => sum + a.reward, 0),
        updatedAt: serverTimestamp()
      }, { merge: true })

      console.log(`✅ ${newlyUnlocked.length} nuevos logros desbloqueados`)
    }

    return newlyUnlocked
  } catch (error) {
    console.error('❌ Error verificando logros:', error.message)
    return []
  }
}

/**
 * Obtener estadísticas de logros
 */
export async function getAchievementStats(userId) {
  try {
    const achievements = await getUserAchievements(userId)
    const totalPossible = Object.keys(ACHIEVEMENTS).length

    return {
      unlockedCount: achievements.length,
      totalPossible,
      progress: Math.round((achievements.length / totalPossible) * 100),
      totalReward: achievements.reduce((sum, a) => sum + a.reward, 0),
      achievements
    }
  } catch (error) {
    console.error('❌ Error obteniendo estadísticas:', error)
    return {
      unlockedCount: 0,
      totalPossible: Object.keys(ACHIEVEMENTS).length,
      progress: 0,
      totalReward: 0,
      achievements: []
    }
  }
}
