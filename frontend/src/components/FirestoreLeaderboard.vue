<template>
  <div class="leaderboard-container">
    <!-- Tabs de selección -->
    <div class="leaderboard-tabs">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        :class="['tab-button', { active: activeTab === tab.id }]"
        @click="activeTab = tab.id"
      >
        <i :class="tab.icon"></i>
        {{ tab.label }}
      </button>
    </div>

    <!-- Leaderboard Global -->
    <div v-if="activeTab === 'global'" class="leaderboard">
      <div class="leaderboard-title">
        <i class="fas fa-globe"></i>
        <h2>Ranking Global</h2>
      </div>

      <div v-if="loading" class="loading">
        <div class="spinner"></div>
        <p>Cargando ranking...</p>
      </div>

      <div v-else-if="globalLeaderboard.length > 0" class="rankings">
        <div
          v-for="(player, index) in globalLeaderboard"
          :key="player.id"
          class="ranking-item"
          :class="{ 'is-current': player.id === userId }"
        >
          <!-- Posición -->
          <div class="position">
            <span v-if="index < 3" class="medal">
              <i :class="getMedalIcon(index)"></i>
            </span>
            <span v-else class="position-number">{{ player.position }}</span>
          </div>

          <!-- Info del jugador -->
          <div class="player-info">
            <div class="player-avatar">
              <img v-if="player.photoURL" :src="player.photoURL" :alt="player.displayName" />
              <div v-else class="avatar-placeholder">
                {{ getInitials(player.displayName) }}
              </div>
            </div>

            <div class="player-details">
              <h3>{{ player.displayName }}</h3>
              <p class="player-stats">
                {{ player.totalGamesPlayed }} juegos · {{ player.totalWins }} victorias
              </p>
            </div>
          </div>

          <!-- Puntos -->
          <div class="points">
            <span class="points-value">{{ formatNumber(player.totalPoints) }}</span>
            <span class="points-label">pts</span>
          </div>
        </div>
      </div>

      <div v-else class="empty-state">
        <i class="fas fa-inbox"></i>
        <p>No hay datos disponibles</p>
      </div>
    </div>

    <!-- Leaderboard por Juego -->
    <div v-else-if="activeTab.startsWith('game-')" class="leaderboard">
      <div class="leaderboard-title">
        <i :class="getGameIcon(activeTab.replace('game-', ''))"></i>
        <h2>Ranking - {{ getGameName(activeTab.replace('game-', '')) }}</h2>
      </div>

      <div v-if="loading" class="loading">
        <div class="spinner"></div>
        <p>Cargando ranking...</p>
      </div>

      <div v-else-if="gameLeaderboard.length > 0" class="rankings">
        <div
          v-for="(player, index) in gameLeaderboard"
          :key="player.userId"
          class="ranking-item"
          :class="{ 'is-current': player.userId === userId }"
        >
          <!-- Posición -->
          <div class="position">
            <span v-if="index < 3" class="medal">
              <i :class="getMedalIcon(index)"></i>
            </span>
            <span v-else class="position-number">{{ player.position }}</span>
          </div>

          <!-- Info del jugador -->
          <div class="player-info">
            <div class="player-avatar">
              <img v-if="player.photoURL" :src="player.photoURL" :alt="player.displayName" />
              <div v-else class="avatar-placeholder">
                {{ getInitials(player.displayName) }}
              </div>
            </div>

            <div class="player-details">
              <h3>{{ player.displayName }}</h3>
              <p class="player-stats">
                Mejor puntuación: {{ formatNumber(player.score) }}
              </p>
            </div>
          </div>

          <!-- Puntos -->
          <div class="points">
            <span class="points-value">{{ formatNumber(player.score) }}</span>
            <span class="points-label">pts</span>
          </div>
        </div>
      </div>

      <div v-else class="empty-state">
        <i class="fas fa-inbox"></i>
        <p>No hay datos disponibles</p>
      </div>
    </div>

    <!-- Botón para refrescar -->
    <button class="refresh-button" @click="refreshLeaderboards" :disabled="loading">
      <i :class="loading ? 'fas fa-spinner' : 'fas fa-sync'"></i>
      {{ loading ? 'Actualizando...' : 'Actualizar' }}
    </button>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useFirestoreScores } from '@/composables/useFirestoreScores'

const {
  globalLeaderboard,
  gameLeaderboard,
  loading,
  userId,
  loadGlobalLeaderboard,
  loadGameLeaderboard
} = useFirestoreScores()

const activeTab = ref('global')

const tabs = [
  { id: 'global', label: 'Global', icon: 'fas fa-globe' },
  { id: 'game-memory', label: 'Memory', icon: 'fas fa-brain' },
  { id: 'game-trivia', label: 'Trivia', icon: 'fas fa-lightbulb' },
  { id: 'game-puzzle', label: 'Puzzle', icon: 'fas fa-puzzle-piece' },
  { id: 'game-race', label: 'Race', icon: 'fas fa-flag-checkered' }
]

// Métodos
const getMedalIcon = (index) => {
  const icons = ['fas fa-medal', 'fas fa-medal', 'fas fa-medal']
  return icons[index] || 'fas fa-circle'
}

const getMedalColor = (index) => {
  const colors = ['gold', 'silver', 'bronze']
  return colors[index] || 'gray'
}

const getInitials = (name) => {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

const formatNumber = (num) => {
  return new Intl.NumberFormat('es-ES').format(num)
}

const getGameName = (gameType) => {
  const names = {
    memory: 'Memory Game',
    trivia: 'Trivia',
    puzzle: 'Puzzle',
    race: 'Race'
  }
  return names[gameType] || gameType
}

const getGameIcon = (gameType) => {
  const icons = {
    memory: 'fas fa-brain',
    trivia: 'fas fa-lightbulb',
    puzzle: 'fas fa-puzzle-piece',
    race: 'fas fa-flag-checkered'
  }
  return icons[gameType] || 'fas fa-gamepad'
}

const refreshLeaderboards = async () => {
  if (activeTab.value === 'global') {
    await loadGlobalLeaderboard()
  } else {
    const gameType = activeTab.value.replace('game-', '')
    await loadGameLeaderboard(gameType)
  }
}

// Lifecycle
onMounted(async () => {
  await loadGlobalLeaderboard()
})

// Watcher para cambiar de tab
const handleTabChange = async () => {
  if (activeTab.value === 'global') {
    await loadGlobalLeaderboard()
  } else {
    const gameType = activeTab.value.replace('game-', '')
    await loadGameLeaderboard(gameType)
  }
}

// Reactividad del cambio de tab
import { watch } from 'vue'
watch(() => activeTab.value, handleTabChange)
</script>

<style scoped>
.leaderboard-container {
  background: linear-gradient(135deg, rgba(26, 58, 26, 0.1), rgba(34, 197, 94, 0.05));
  border-radius: 20px;
  padding: 2rem;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(74, 222, 128, 0.2);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}

/* Tabs */
.leaderboard-tabs {
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
  flex-wrap: wrap;
}

.tab-button {
  padding: 0.75rem 1.5rem;
  background: rgba(74, 222, 128, 0.1);
  border: 2px solid rgba(74, 222, 128, 0.3);
  border-radius: 10px;
  color: #c8e6c9;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.tab-button:hover {
  background: rgba(74, 222, 128, 0.2);
  border-color: rgba(74, 222, 128, 0.5);
  transform: translateY(-2px);
}

.tab-button.active {
  background: linear-gradient(135deg, #4ade80, #22c55e);
  color: white;
  border-color: #4ade80;
  box-shadow: 0 4px 12px rgba(74, 222, 128, 0.3);
}

/* Título */
.leaderboard-title {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 2rem;
}

.leaderboard-title i {
  font-size: 1.8rem;
  color: #fbbf24;
}

.leaderboard-title h2 {
  margin: 0;
  color: #f0ead2;
  font-size: 1.8rem;
}

/* Rankings */
.rankings {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.ranking-item {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  padding: 1.5rem;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 12px;
  border: 1px solid rgba(74, 222, 128, 0.1);
  transition: all 0.3s ease;
}

.ranking-item:hover {
  background: rgba(74, 222, 128, 0.1);
  border-color: rgba(74, 222, 128, 0.3);
  transform: translateX(4px);
}

.ranking-item.is-current {
  background: linear-gradient(135deg, rgba(251, 191, 36, 0.15), rgba(74, 222, 128, 0.1));
  border-color: rgba(251, 191, 36, 0.5);
  box-shadow: 0 0 20px rgba(251, 191, 36, 0.15);
}

/* Posición */
.position {
  min-width: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.medal {
  font-size: 2rem;
  animation: bounce 0.6s ease-in-out infinite;
}

.medal.gold {
  color: #fbbf24;
}

.medal.silver {
  color: #d1d5db;
}

.medal.bronze {
  color: #d97706;
}

.position-number {
  font-size: 1.5rem;
  font-weight: 700;
  color: #fbbf24;
}

/* Información del jugador */
.player-info {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 1rem;
}

.player-avatar {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  overflow: hidden;
  flex-shrink: 0;
}

.player-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-placeholder {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #4ade80, #22c55e);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 700;
  font-size: 1.1rem;
}

.player-details h3 {
  margin: 0;
  color: #f0ead2;
  font-size: 1.1rem;
}

.player-stats {
  margin: 0.25rem 0 0 0;
  color: #a7d8a8;
  font-size: 0.9rem;
}

/* Puntos */
.points {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.25rem;
}

.points-value {
  font-size: 1.5rem;
  font-weight: 700;
  color: #fbbf24;
}

.points-label {
  font-size: 0.8rem;
  color: #a7d8a8;
}

/* Loading */
.loading {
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

/* Empty State */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  padding: 3rem 1rem;
  color: #a7d8a8;
}

.empty-state i {
  font-size: 2rem;
  opacity: 0.5;
}

/* Refresh Button */
.refresh-button {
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

.refresh-button:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(74, 222, 128, 0.3);
}

.refresh-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.refresh-button i {
  transition: transform 0.3s ease;
}

.refresh-button:hover i:not(.fa-spinner) {
  transform: rotate(180deg);
}

/* Responsive */
@media (max-width: 768px) {
  .leaderboard-container {
    padding: 1.5rem;
  }

  .leaderboard-tabs {
    gap: 0.5rem;
  }

  .tab-button {
    padding: 0.5rem 1rem;
    font-size: 0.9rem;
  }

  .tab-button i {
    display: none;
  }

  .ranking-item {
    flex-wrap: wrap;
    gap: 1rem;
  }

  .position {
    width: 40px;
    min-width: unset;
  }

  .points {
    width: 100%;
    flex-direction: row;
    justify-content: space-between;
  }
}

@keyframes bounce {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.1);
  }
}
</style>
