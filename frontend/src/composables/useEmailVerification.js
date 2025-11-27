// src/composables/useEmailVerification.js
import { ref, computed } from 'vue'
import { useAuth0 } from '@auth0/auth0-vue'
import { useRouter } from 'vue-router'

export function useEmailVerification() {
  const { user, isAuthenticated, getAccessTokenSilently } = useAuth0()
  const router = useRouter()

  const isChecking = ref(false)
  const lastCheckTime = ref(null)
  const isResending = ref(false)

  const isEmailVerified = computed(() => user.value?.email_verified || false)
  const userEmail = computed(() => user.value?.email || '')
  const requiresEmailVerification = computed(() => isAuthenticated.value && !isEmailVerified.value)

  const API = import.meta.env.VITE_API_BASE
  const getToken = () =>
    getAccessTokenSilently({
      authorizationParams: { audience: import.meta.env.VITE_AUTH0_AUDIENCE }
    })

  async function resendVerificationEmail() {
    if (!isAuthenticated.value || !user.value || isResending.value) {
      throw new Error('Usuario no autenticado o solicitud en proceso')
    }
    isResending.value = true
    try {
      const token = await getToken()
      const res = await fetch(`${API}/auth/resend-verification`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.value.sub })
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.message || 'Error al reenviar email de verificación')
      return { success: true, message: data.message || 'Email de verificación enviado. Revisá tu bandeja.' }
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
      const token = await getToken()
      const res = await fetch(`${API}/auth/check-verification`, {
        method: 'GET',
        headers: { Authorization: `Bearer ${token}` }
      })
      if (!res.ok) return isEmailVerified.value
      const data = await res.json().catch(() => ({}))
      if (data.email_verified && !isEmailVerified.value) await refreshUserProfile()
      return !!data.email_verified
    } catch (error) {
      console.error('Error al verificar email:', error)
      throw error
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