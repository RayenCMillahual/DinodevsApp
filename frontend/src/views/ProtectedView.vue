<template>
  <div>
    <h2>Datos Protegidos</h2>
    <button @click="fetchData" :disabled="loading">
      {{ loading ? 'Cargando...' : 'Cargar Datos' }}
    </button>
    <pre v-if="data">{{ data }}</pre>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useAuth0 } from '@auth0/auth0-vue'
import { apiFetch } from '@/services/api'

const data = ref(null)
const loading = ref(false)
const { isAuthenticated } = useAuth0()

async function fetchData() {
  if (!isAuthenticated.value) {
    alert('Debes iniciar sesión primero')
    return
  }
  loading.value = true
  try {
    const resp = await apiFetch('/protected/data', { method: 'GET' })
    data.value = resp
  } catch (e) {
    alert(e.message || 'No autorizado')
    console.error(e)
  } finally {
    loading.value = false
  }
}
</script>
