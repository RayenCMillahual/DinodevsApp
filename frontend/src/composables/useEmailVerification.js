import { ref, computed } from 'vue'
import { useAuth0 } from '@auth0/auth0-vue'
import { apiClient } from '@/services/api'

export function useEmailVerification() {
  const { user, isAuthenticated, getAccessTokenSilently } = useAuth0()

  const isChecking = ref(false)
  const lastCheckTime = ref(null)
  const isResending = ref(false)

  const isEmailVerified = computed(() => user.value?.email_verified || false)
  const userEmail = computed(() => user.value?.email || '')
  const requiresEmailVerification = computed(() => isAuthenticated.value && !isEmailVerified.value)

  async function resendVerificationEmail() {
    if (!isAuthenticated.value || !user.value || isResending.value) {
      throw new Error('Usuario no autenticado o solicitud en proceso')
    }
    isResending.value = true
    try {
      const response = await apiClient.post('/auth/resend-verification', { userId: user.value.sub })
      return { success: true, message: response.message || 'Email de verificación enviado. Revisá tu bandeja.' }
    } finally {
      isResending.value = false
    }
  }

  async function checkEmailVerificationStatus() {
    if (!isAuthenticated.value || isChecking.value) return false
    const now = Date.now()
    if (lastCheckTime.value && now - lastCheckTime.value < 3000) return isEmailVerified.value

    isChecking.value = true
    lastCheckTime.value = now
    try {
      const data = await apiClient.get('/auth/check-verification')
      if (data.email_verified && !isEmailVerified.value) await refreshUserProfile()
      return !!data.email_verified
    } catch (error) {
      console.error('Error al verificar email:', error)
      return isEmailVerified.value
    } finally {
      isChecking.value = false
    }
  }

  async function refreshUserProfile() {
    try {
      await getAccessTokenSilently({
        authorizationParams: { audience: import.meta.env.VITE_AUTH0_AUDIENCE },
        cacheMode: 'off',
        ignoreCache: true
      })
      setTimeout(() => window.location.reload(), 500)
    } catch {
      window.location.reload()
    }
  }

  return {
    isEmailVerified,
    userEmail,
    requiresEmailVerification,
    isChecking,
    isResending,
    resendVerificationEmail,
    checkEmailVerificationStatus,
    refreshUserProfile
  }
}