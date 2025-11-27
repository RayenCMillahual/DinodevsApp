
import { useAuth0 } from '@auth0/auth0-vue'

const API_BASE = import.meta.env.VITE_API_BASE

export async function apiFetch(path, options = {}) {
  const { getAccessTokenSilently, isAuthenticated } = useAuth0()

  const headers = new Headers(options.headers || {})
  headers.set('Content-Type', 'application/json')

  if (isAuthenticated.value) {
    const token = await getAccessTokenSilently({
      authorizationParams: { audience: import.meta.env.VITE_AUTH0_AUDIENCE }
    })
    headers.set('Authorization', `Bearer ${token}`)
  }

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers })

  // Validar Content-Type antes de parsear JSON
  const contentType = res.headers.get('content-type')
  let data = {}

  if (contentType && contentType.includes('application/json')) {
    try {
      data = await res.json()
    } catch (e) {
      console.error('Error parsing JSON response:', e)
    }
  }

  if (!res.ok) {
    throw new Error(data?.error || data?.message || `HTTP ${res.status}`)
  }

  return data
}
