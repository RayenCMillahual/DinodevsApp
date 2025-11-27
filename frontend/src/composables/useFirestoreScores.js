import { ref, computed, onMounted } from 'vue'
import { useAuth0 } from '@auth0/auth0-vue'
import {
  createUserProfile,
  getUserProfile,
  saveGameScore,
  getUserScores,
  getGameLeaderboard,
  getGlobalLeaderboard,
  getGameStats,
  updateUserPoints
} from '@/services/firestoreService'

export function useFirestoreScores() {
  // Estado
  const userProfile = ref(null)
  const userScores = ref([])
  const gameLeaderboard = ref([])
  const globalLeaderboard = ref([])
  const gameStats = ref({})
  const loading = ref(false)
  const error = ref(null)

  // Auth0
  const { user, isAuthenticated } = useAuth0()

  // Computed
  const userId = computed(() => user.value?.sub)
  const totalPoints = computed(() => userProfile.value?.totalPoints || 0)
  const totalGamesPlayed = computed(() => userProfile.value?.totalGamesPlayed || 0)
  const totalWins = computed(() => userProfile.value?.totalWins || 0)
  const winRate = computed(() => {
    if (totalGamesPlayed.value === 0) return 0
    return ((totalWins.value / totalGamesPlayed.value) * 100).toFixed(1)
  })

  /**
   * Inicializar perfil del usuario (crear si no existe)
   */
  const initializeUserProfile = async () => {
    if (!isAuthenticated.value || !user.value) {
      return
    }

    try {
      loading.value = true
      error.value = null

      // Intentar obtener perfil existente
      const existingProfile = await getUserProfile(userId.value)

      if (!existingProfile) {
        // Si no existe, crear uno nuevo
        await createUserProfile(userId.value, {
          email: user.value.email,
          name: user.value.name,
          picture: user.value.picture
        })
      }

      // Cargar perfil
      userProfile.value = await getUserProfile(userId.value)
    } catch (err) {
      error.value = err.message
    } finally {
      loading.value = false
    }
  }

  const saveScore = async (gameType, score, won = false, gameData = {}) => {
    if (!userId.value) {
      error.value = 'Usuario no autenticado'
      return
    }

    try {
      loading.value = true
      error.value = null

      const result = await saveGameScore(userId.value, gameType, {
        score,
        won,
        gameData
      })

      // Recargar perfil
      userProfile.value = await getUserProfile(userId.value)
      return result
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  const loadUserScores = async (gameType = null) => {
    if (!userId.value) {
      error.value = 'Usuario no autenticado'
      return
    }

    try {
      loading.value = true
      error.value = null

      userScores.value = await getUserScores(userId.value, gameType)
    } catch (err) {
      error.value = err.message
    } finally {
      loading.value = false
    }
  }

  const loadGameLeaderboard = async (gameType) => {
    try {
      loading.value = true
      error.value = null

      gameLeaderboard.value = await getGameLeaderboard(gameType, 10)
    } catch (err) {
      error.value = err.message
    } finally {
      loading.value = false
    }
  }

  const loadGlobalLeaderboard = async () => {
    try {
      loading.value = true
      error.value = null

      globalLeaderboard.value = await getGlobalLeaderboard(10)
    } catch (err) {
      error.value = err.message
    } finally {
      loading.value = false
    }
  }

  const loadGameStats = async (gameType) => {
    if (!userId.value) {
      error.value = 'Usuario no autenticado'
      return
    }

    try {
      loading.value = true
      error.value = null

      const stats = await getGameStats(userId.value, gameType)
      gameStats.value[gameType] = stats
      return stats
    } catch (err) {
      error.value = err.message
    } finally {
      loading.value = false
    }
  }

  const addPoints = async (points) => {
    if (!userId.value) {
      error.value = 'Usuario no autenticado'
      return
    }

    try {
      loading.value = true
      error.value = null

      await updateUserPoints(userId.value, points)

      // Recargar perfil
      userProfile.value = await getUserProfile(userId.value)
    } catch (err) {
      error.value = err.message
    } finally {
      loading.value = false
    }
  }

  const refreshUserProfile = async () => {
    if (!userId.value) return

    try {
      loading.value = true
      userProfile.value = await getUserProfile(userId.value)
    } catch (err) {
      error.value = err.message
    } finally {
      loading.value = false
    }
  }

  // Lifecycle
  onMounted(() => {
    if (isAuthenticated.value) {
      initializeUserProfile()
    }
  })

  return {
    // Estado
    userProfile,
    userScores,
    gameLeaderboard,
    globalLeaderboard,
    gameStats,
    loading,
    error,

    // Computed
    userId,
    totalPoints,
    totalGamesPlayed,
    totalWins,
    winRate,

    // Métodos
    initializeUserProfile,
    saveScore,
    loadUserScores,
    loadGameLeaderboard,
    loadGlobalLeaderboard,
    loadGameStats,
    addPoints,
    refreshUserProfile
  }
}
