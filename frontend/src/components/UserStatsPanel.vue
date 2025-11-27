<template>
  <div class="user-stats-panel">
    <!-- Header -->
    <div class="stats-header">
      <div class="user-avatar">
        <i class="fas fa-user-circle"></i>
      </div>
      <div class="user-info">
        <h2>{{ displayName }}</h2>
        <p class="user-email">{{ userEmail }}</p>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="loading-state">
      <div class="spinner"></div>
      <p>Cargando estadísticas...</p>
    </div>

    <!-- Stats Grid -->
    <div v-else class="stats-grid">
      <!-- Puntos Totales -->
      <div class="stat-card primary">
        <div class="stat-icon">
          <i class="fas fa-star"></i>
        </div>
        <div class="stat-content">
          <span class="stat-label">Puntos Totales</span>
          <span class="stat-value">{{ formatNumber(totalPoints) }}</span>
        </div>
      </div>

      <!-- Juegos Jugados -->
      <div class="stat-card secondary">
        <div class="stat-icon">
          <i class="fas fa-gamepad"></i>
        </div>
        <div class="stat-content">
          <span class="stat-label">Juegos Jugados</span>
          <span class="stat-value">{{ totalGamesPlayed }}</span>
        </div>
      </div>

      <!-- Victorias -->
      <div class="stat-card success">
        <div class="stat-icon">
          <i class="fas fa-trophy"></i>
        </div>
        <div class="stat-content">
          <span class="stat-label">Victorias</span>
          <span class="stat-value">{{ totalWins }}</span>
        </div>
      </div>

      <!-- Tasa de Victoria -->
      <div class="stat-card info">
        <div class="stat-icon">
          <i class="fas fa-chart-pie"></i>
        </div>
        <div class="stat-content">
          <span class="stat-label">Tasa de Victoria</span>
          <span class="stat-value">{{ winRate }}%</span>
        </div>
      </div>
    </div>

    <!-- Game Stats Section -->
    <div v-if="!loading" class="game-stats-section">
      <h3>Estadísticas por Juego</h3>

      <div class="game-stats-grid">
        <div v-for="game in gameTypes" :key="game.id" class="game-stat-card">
          <div class="game-header">
            <i :class="game.icon"></i>
            <h4>{{ game.name }}</h4>
          </div>

          <div v-if="gameStats[game.id]" class="game-details">
            <div class="game-row">
              <span>Mejor Puntuación:</span>
              <strong>{{ formatNumber(gameStats[game.id].bestScore) }}</strong>
            </div>
            <div class="game-row">
              <span>Juegos:</span>
              <strong>{{ gameStats[game.id].games }}</strong>
            </div>
            <div class="game-row">
              <span>Victorias:</span>
              <strong>{{ gameStats[game.id].wins }}</strong>
            </div>
            <div class="game-row">
              <span>Promedio:</span>
              <strong>{{ formatNumber(gameStats[game.id].averageScore) }}</strong>
            </div>
          </div>

          <div v-else class="game-empty">
            <p>No hay datos</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Botón Refrescar -->
    <button class="refresh-btn" @click="refreshStats" :disabled="loading">
      <i :class="loading ? 'fas fa-spinner' : 'fas fa-sync'"></i>
      {{ loading ? 'Actualizando...' : 'Actualizar' }}
    </button>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useAuth0 } from '@auth0/auth0-vue'
import { useFirestoreScores } from '@/composables/useFirestoreScores'

const { user } = useAuth0()
const {
  userProfile,
  gameStats,
  loading,
  totalPoints,
  totalGamesPlayed,
  totalWins,
  winRate,
  initializeUserProfile,
  loadGameStats,
  refreshUserProfile
} = useFirestoreScores()

const displayName = computed(() => user.value?.name || 'Usuario')
const userEmail = computed(() => user.value?.email || '')

const gameTypes = [
  { id: 'memory', name: 'Memory', icon: 'fas fa-brain' },
  { id: 'trivia', name: 'Trivia', icon: 'fas fa-lightbulb' },
  { id: 'puzzle', name: 'Puzzle', icon: 'fas fa-puzzle-piece' },
  { id: 'race', name: 'Race', icon: 'fas fa-flag-checkered' }
]

// Métodos
const formatNumber = (num) => {
  if (!num) return '0'
  return new Intl.NumberFormat('es-ES').format(num)
}

const refreshStats = async () => {
  await refreshUserProfile()

  // Cargar estadísticas de todos los juegos
  for (const game of gameTypes) {
    await loadGameStats(game.id)
  }
}

// Lifecycle
onMounted(async () => {
  await initializeUserProfile()

  // Cargar estadísticas de todos los juegos
  for (const game of gameTypes) {
    await loadGameStats(game.id)
  }
})
</script>

<style scoped>
.user-stats-panel {
  background: linear-gradient(135deg, rgba(26, 58, 26, 0.1), rgba(34, 197, 94, 0.05));
  border-radius: 20px;
  padding: 2rem;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(74, 222, 128, 0.2);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}

/* Header */
.stats-header {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  margin-bottom: 2rem;
  padding-bottom: 2rem;
  border-bottom: 2px solid rgba(74, 222, 128, 0.2);
}

.user-avatar {
  font-size: 3rem;
  color: #4ade80;
}

.user-info h2 {
  margin: 0;
  color: #f0ead2;
  font-size: 1.5rem;
}

.user-email {
  margin: 0.5rem 0 0 0;
  color: #a7d8a8;
  font-size: 0.9rem;
}

/* Stats Grid */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.stat-card {
  padding: 1.5rem;
  border-radius: 12px;
  display: flex;
  align-items: center;
  gap: 1rem;
  border: 1px solid rgba(74, 222, 128, 0.2);
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-4px);
  border-color: rgba(74, 222, 128, 0.5);
  box-shadow: 0 4px 12px rgba(74, 222, 128, 0.2);
}

.stat-card.primary {
  background: linear-gradient(135deg, rgba(74, 222, 128, 0.1), rgba(34, 197, 94, 0.05));
}

.stat-card.secondary {
  background: linear-gradient(135deg, rgba(59, 130, 246, 0.1), rgba(37, 99, 235, 0.05));
}

.stat-card.success {
  background: linear-gradient(135deg, rgba(251, 146, 60, 0.1), rgba(249, 115, 22, 0.05));
}

.stat-card.info {
  background: linear-gradient(135deg, rgba(139, 92, 246, 0.1), rgba(124, 58, 255, 0.05));
}

.stat-icon {
  font-size: 2rem;
  flex-shrink: 0;
}

.stat-card.primary .stat-icon {
  color: #fbbf24;
}

.stat-card.secondary .stat-icon {
  color: #3b82f6;
}

.stat-card.success .stat-icon {
  color: #f97316;
}

.stat-card.info .stat-icon {
  color: #8b5cf6;
}

.stat-content {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.stat-label {
  font-size: 0.85rem;
  color: #a7d8a8;
  font-weight: 500;
}

.stat-value {
  font-size: 1.8rem;
  font-weight: 700;
  color: #f0ead2;
}

/* Game Stats Section */
.game-stats-section {
  margin-top: 2rem;
}

.game-stats-section h3 {
  color: #f0ead2;
  margin-bottom: 1.5rem;
  font-size: 1.3rem;
}

.game-stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 1.5rem;
}

.game-stat-card {
  background: rgba(0, 0, 0, 0.2);
  border: 1px solid rgba(74, 222, 128, 0.1);
  border-radius: 12px;
  padding: 1.5rem;
  transition: all 0.3s ease;
}

.game-stat-card:hover {
  background: rgba(74, 222, 128, 0.1);
  border-color: rgba(74, 222, 128, 0.3);
  transform: translateY(-2px);
}

.game-header {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 1rem;
  padding-bottom: 1rem;
  border-bottom: 2px solid rgba(74, 222, 128, 0.2);
}

.game-header i {
  font-size: 1.3rem;
  color: #4ade80;
}

.game-header h4 {
  margin: 0;
  color: #f0ead2;
  font-size: 1rem;
}

.game-details {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.game-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.9rem;
}

.game-row span {
  color: #a7d8a8;
}

.game-row strong {
  color: #fbbf24;
  font-weight: 600;
}

.game-empty {
  padding: 1rem;
  text-align: center;
  color: #a7d8a8;
}

/* Loading */
.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  padding: 3rem 1rem;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid rgba(74, 222, 128, 0.2);
  border-top-color: #4ade80;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* Refresh Button */
.refresh-btn {
  width: 100%;
  padding: 1rem;
  margin-top: 2rem;
  background: linear-gradient(135deg, #4ade80, #22c55e);
  color: white;
  border: none;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  transition: all 0.3s ease;
}

.refresh-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(74, 222, 128, 0.3);
}

.refresh-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Responsive */
@media (max-width: 768px) {
  .user-stats-panel {
    padding: 1.5rem;
  }

  .stats-header {
    flex-direction: column;
    text-align: center;
    gap: 1rem;
  }

  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .game-stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 480px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }

  .game-stats-grid {
    grid-template-columns: 1fr;
  }

  .stat-card {
    flex-direction: column;
    text-align: center;
  }
}
</style>
