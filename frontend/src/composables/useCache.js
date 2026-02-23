/**
 * Composable para cache inteligente de datos
 * Reduce llamadas a Firestore y mejora rendimiento
 */

import { ref } from 'vue'

const cache = new Map()
const cacheExpiry = new Map()
const DEFAULT_TTL = 5 * 60 * 1000 // 5 minutos por defecto

/**
 * Guardar dato en cache
 */
export function setCacheItem(key, data, ttl = DEFAULT_TTL) {
  const timestamp = Date.now()
  cache.set(key, {
    data,
    timestamp,
    ttl
  })
  cacheExpiry.set(key, timestamp + ttl)

  console.log(`💾 Cache guardado: ${key} (TTL: ${ttl / 1000}s)`)
}

/**
 * Obtener dato del cache
 */
export function getCacheItem(key) {
  const item = cache.get(key)

  if (!item) {
    console.log(`❌ Cache miss: ${key}`)
    return null
  }

  const expiryTime = cacheExpiry.get(key)
  if (Date.now() > expiryTime) {
    console.log(`⏰ Cache expirado: ${key}`)
    cache.delete(key)
    cacheExpiry.delete(key)
    return null
  }

  console.log(`✅ Cache hit: ${key}`)
  return item.data
}

/**
 * Limpiar cache especifico
 */
export function clearCacheItem(key) {
  cache.delete(key)
  cacheExpiry.delete(key)
  console.log(`🗑️  Cache limpiado: ${key}`)
}

/**
 * Limpiar todo el cache
 */
export function clearAllCache() {
  cache.clear()
  cacheExpiry.clear()
  console.log(`🗑️  Todo el cache limpiado`)
}

/**
 * Composable para usar cache con async/await
 */
export function useCachedFetch(fetchFunction, cacheKey, ttl = DEFAULT_TTL) {
  const data = ref(null)
  const loading = ref(false)
  const error = ref(null)

  const fetchData = async (...args) => {
    // Intentar obtener del cache primero
    const cachedData = getCacheItem(cacheKey)
    if (cachedData) {
      data.value = cachedData
      return cachedData
    }

    loading.value = true
    error.value = null

    try {
      const result = await fetchFunction(...args)
      setCacheItem(cacheKey, result, ttl)
      data.value = result
      return result
    } catch (err) {
      console.error(`❌ Error en fetch cacheado (${cacheKey}):`, err)
      error.value = err
      throw err
    } finally {
      loading.value = false
    }
  }

  const invalidateCache = () => {
    clearCacheItem(cacheKey)
    data.value = null
  }

  return {
    data,
    loading,
    error,
    fetchData,
    invalidateCache
  }
}

/**
 * Cache stats para debugging
 */
export function getCacheStats() {
  const stats = {
    totalItems: cache.size,
    items: [],
    memoryUsage: 0
  }

  for (const [key, value] of cache.entries()) {
    const expiryTime = cacheExpiry.get(key)
    const remainingTime = Math.max(0, expiryTime - Date.now())

    stats.items.push({
      key,
      expiresIn: `${Math.round(remainingTime / 1000)}s`,
      dataSize: JSON.stringify(value.data).length
    })

    stats.memoryUsage += JSON.stringify(value.data).length
  }

  return stats
}

/**
 * Limpiar cache expirado
 */
export function cleanExpiredCache() {
  let cleaned = 0

  for (const [key] of cache.entries()) {
    const expiryTime = cacheExpiry.get(key)
    if (Date.now() > expiryTime) {
      clearCacheItem(key)
      cleaned++
    }
  }

  console.log(`🧹 ${cleaned} items de cache limpiados por expiración`)
  return cleaned
}

// Limpiar cache expirado cada minuto
setInterval(cleanExpiredCache, 60 * 1000)
