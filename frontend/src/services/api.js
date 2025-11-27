
import { useAuth0 } from '@auth0/auth0-vue'

const API_BASE = import.meta.env.VITE_API_BASE
const CACHE = new Map()
const CACHE_TTL = 5 * 60 * 1000 // 5 minutes

class ApiClient {
  constructor() {
    this.authPromise = null
    this.tokenCache = null
    this.tokenExpiry = null
  }

  async getToken() {
    const { getAccessTokenSilently, isAuthenticated } = useAuth0()

    if (!isAuthenticated.value) return null

    // Return cached token if still valid
    if (this.tokenCache && this.tokenExpiry && Date.now() < this.tokenExpiry - 60000) {
      return this.tokenCache
    }

    try {
      this.tokenCache = await getAccessTokenSilently({
        authorizationParams: { audience: import.meta.env.VITE_AUTH0_AUDIENCE }
      })
      // Tokens typically expire in 1 hour, cache for 50 minutes
      this.tokenExpiry = Date.now() + 50 * 60 * 1000
      return this.tokenCache
    } catch (error) {
      console.error('Error getting access token:', error)
      return null
    }
  }

  getCacheKey(method, path, params) {
    if (method !== 'GET') return null
    const searchParams = params ? `?${new URLSearchParams(params).toString()}` : ''
    return `${method}:${path}${searchParams}`
  }

  getCachedData(cacheKey) {
    if (!cacheKey) return null
    const cached = CACHE.get(cacheKey)
    if (cached && Date.now() < cached.expiry) {
      return cached.data
    }
    CACHE.delete(cacheKey)
    return null
  }

  setCachedData(cacheKey, data) {
    if (cacheKey) {
      CACHE.set(cacheKey, {
        data,
        expiry: Date.now() + CACHE_TTL
      })
    }
  }

  async fetch(path, options = {}) {
    const { method = 'GET', body = null, params = null, skipCache = false } = options

    const cacheKey = this.getCacheKey(method, path, params)

    // Try cache first for GET requests
    if (!skipCache) {
      const cached = this.getCachedData(cacheKey)
      if (cached) return cached
    }

    const token = await this.getToken()
    const headers = new Headers(options.headers || {})
    headers.set('Content-Type', 'application/json')

    if (token) {
      headers.set('Authorization', `Bearer ${token}`)
    }

    let url = `${API_BASE}${path}`
    if (params) {
      url += `?${new URLSearchParams(params).toString()}`
    }

    const response = await fetch(url, {
      method,
      headers,
      ...(body && { body: typeof body === 'string' ? body : JSON.stringify(body) })
    })

    const contentType = response.headers.get('content-type')
    let data = {}

    if (contentType?.includes('application/json')) {
      try {
        data = await response.json()
      } catch (e) {
        console.error('Error parsing JSON response:', e)
      }
    }

    if (!response.ok) {
      const error = new Error(data?.error || data?.message || `HTTP ${response.status}`)
      error.status = response.status
      error.data = data
      throw error
    }

    // Cache successful GET responses
    if (cacheKey) {
      this.setCachedData(cacheKey, data)
    }

    return data
  }

  get(path, params, options = {}) {
    return this.fetch(path, { ...options, method: 'GET', params })
  }

  post(path, body, options = {}) {
    return this.fetch(path, { ...options, method: 'POST', body, skipCache: true })
  }

  put(path, body, options = {}) {
    return this.fetch(path, { ...options, method: 'PUT', body, skipCache: true })
  }

  delete(path, options = {}) {
    return this.fetch(path, { ...options, method: 'DELETE', skipCache: true })
  }

  clearCache() {
    CACHE.clear()
  }
}

export const apiClient = new ApiClient()

// Keep backward compatibility with original apiFetch
export async function apiFetch(path, options = {}) {
  return apiClient.fetch(path, options)
}
