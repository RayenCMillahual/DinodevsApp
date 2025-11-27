import { ref, computed } from 'vue'

const achievements = ref([
  {
    id: 'first-game',
    name: 'Primer Juego',
    description: 'Juega tu primer juego',
    icon: 'fas fa-gamepad',
    condition: (stats) => stats.totalGamesPlayed >= 1,
    unlocked: false
  },
  {
    id: 'score-100',
    name: '100 Puntos',
    description: 'Consigue 100 puntos en un juego',
    icon: 'fas fa-star',
    condition: (stats) => stats.totalPoints >= 100,
    unlocked: false
  },
  {
    id: 'victory',
    name: 'Primera Victoria',
    description: 'Gana tu primer juego',
    icon: 'fas fa-trophy',
    condition: (stats) => stats.totalWins >= 1,
    unlocked: false
  },
  {
    id: 'score-1000',
    name: '1000 Puntos',
    description: 'Consigue 1000 puntos totales',
    icon: 'fas fa-fire',
    condition: (stats) => stats.totalPoints >= 1000,
    unlocked: false
  },
  {
    id: 'perfect-memory',
    name: 'Memoria Perfecta',
    description: 'Gana el juego de memoria sin errores',
    icon: 'fas fa-brain',
    condition: (stats) => stats.memoryStats?.maxStreak >= 3,
    unlocked: false
  },
  {
    id: 'trivia-master',
    name: 'Maestro de Trivia',
    description: 'Acierta 5 preguntas de trivia seguidas',
    icon: 'fas fa-lightbulb',
    condition: (stats) => stats.triviaStats?.accuracy >= 80,
    unlocked: false
  },
  {
    id: 'puzzle-solver',
    name: 'Solucionador de Puzzles',
    description: 'Completa 5 puzzles',
    icon: 'fas fa-puzzle-piece',
    condition: (stats) => stats.puzzleStats?.games >= 5,
    unlocked: false
  },
  {
    id: 'racer-pro',
    name: 'Piloto Profesional',
    description: 'Gana 10 carreras',
    icon: 'fas fa-flag-checkered',
    condition: (stats) => stats.raceStats?.wins >= 10,
    unlocked: false
  },
  {
    id: 'all-games-hero',
    name: 'Héroe de Todos los Juegos',
    description: 'Gana en cada tipo de juego',
    icon: 'fas fa-crown',
    condition: (stats) => {
      return (stats.memoryStats?.wins >= 1 &&
              stats.triviaStats?.wins >= 1 &&
              stats.puzzleStats?.wins >= 1 &&
              stats.raceStats?.wins >= 1)
    },
    unlocked: false
  }
])

const totalAchievements = computed(() => achievements.value.length)
const unlockedAchievements = computed(() => {
  return achievements.value.filter(a => a.unlocked).length
})
const completionPercentage = computed(() => {
  return Math.round((unlockedAchievements.value / totalAchievements.value) * 100)
})

export function useAchievements() {
  const checkAndUnlockAchievements = (stats) => {
    achievements.value.forEach(achievement => {
      const wasUnlocked = achievement.unlocked
      achievement.unlocked = achievement.condition(stats)

      // Trigger notification if newly unlocked
      if (!wasUnlocked && achievement.unlocked) {
        const event = new CustomEvent('achievement-unlocked', {
          detail: achievement
        })
        window.dispatchEvent(event)
      }
    })
  }

  const getUnlockedAchievements = () => {
    return achievements.value.filter(a => a.unlocked)
  }

  const getLockedAchievements = () => {
    return achievements.value.filter(a => !a.unlocked)
  }

  const resetAchievements = () => {
    achievements.value.forEach(a => {
      a.unlocked = false
    })
  }

  return {
    achievements,
    totalAchievements,
    unlockedAchievements,
    completionPercentage,
    checkAndUnlockAchievements,
    getUnlockedAchievements,
    getLockedAchievements,
    resetAchievements
  }
}
