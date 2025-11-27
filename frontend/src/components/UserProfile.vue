<template>
  <div class="user-profile-container">
    <!-- Header con información del usuario -->
    <div class="profile-header">
      <div class="avatar-section">
        <div class="avatar-circle">
          {{ userInitial }}
        </div>
        <div class="user-info">
          <h2>{{ userName }}</h2>
          <p>{{ userEmail }}</p>
        </div>
      </div>
      <button @click="closeProfile" class="close-btn">
        <i class="fas fa-times"></i>
      </button>
    </div>

    <!-- Estadísticas Generales -->
    <div class="stats-section">
      <h3>Estadísticas Generales</h3>
      <div class="general-stats">
        <div class="stat-card">
          <i class="fas fa-star"></i>
          <div class="stat-content">
            <span class="stat-label">Puntos Totales</span>
            <span class="stat-value">{{ totalPoints }}</span>
          </div>
        </div>
        <div class="stat-card">
          <i class="fas fa-gamepad"></i>
          <div class="stat-content">
            <span class="stat-label">Juegos Jugados</span>
            <span class="stat-value">{{ totalGamesPlayed }}</span>
          </div>
        </div>
        <div class="stat-card">
          <i class="fas fa-trophy"></i>
          <div class="stat-content">
            <span class="stat-label">Victorias</span>
            <span class="stat-value">{{ totalWins }}</span>
          </div>
        </div>
        <div class="stat-card">
          <i class="fas fa-fire"></i>
          <div class="stat-content">
            <span class="stat-label">Win Rate</span>
            <span class="stat-value">{{ winRate }}%</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Estadísticas por Juego -->
    <div class="games-stats-section">
      <h3>Estadísticas por Juego</h3>
      <div class="games-grid">
        <!-- Memory Game Stats -->
        <div class="game-stat-card">
          <div class="game-header">
            <i class="fas fa-brain"></i>
            <h4>Memoria</h4>
          </div>
          <div class="game-stats">
            <div class="stat-row">
              <span>Juegos:</span>
              <strong>{{ memoryStats.games }}</strong>
            </div>
            <div class="stat-row">
              <span>Mejor Score:</span>
              <strong>{{ memoryStats.bestScore }}</strong>
            </div>
            <div class="stat-row">
              <span>Promedio:</span>
              <strong>{{ memoryStats.avgScore }}</strong>
            </div>
            <button @click="viewLeaderboard('memory')" class="view-btn">
              Ver Top 10
            </button>
          </div>
        </div>

        <!-- Trivia Stats -->
        <div class="game-stat-card">
          <div class="game-header">
            <i class="fas fa-trophy"></i>
            <h4>Trivia</h4>
          </div>
          <div class="game-stats">
            <div class="stat-row">
              <span>Juegos:</span>
              <strong>{{ triviaStats.games }}</strong>
            </div>
            <div class="stat-row">
              <span>Mejor Score:</span>
              <strong>{{ triviaStats.bestScore }}</strong>
            </div>
            <div class="stat-row">
              <span>Precisión:</span>
              <strong>{{ triviaStats.accuracy }}%</strong>
            </div>
            <button @click="viewLeaderboard('trivia')" class="view-btn">
              Ver Top 10
            </button>
          </div>
        </div>

        <!-- Puzzle Stats -->
        <div class="game-stat-card">
          <div class="game-header">
            <i class="fas fa-puzzle-piece"></i>
            <h4>Puzzle</h4>
          </div>
          <div class="game-stats">
            <div class="stat-row">
              <span>Juegos:</span>
              <strong>{{ puzzleStats.games }}</strong>
            </div>
            <div class="stat-row">
              <span>Mejor Score:</span>
              <strong>{{ puzzleStats.bestScore }}</strong>
            </div>
            <div class="stat-row">
              <span>Promedio Movimientos:</span>
              <strong>{{ puzzleStats.avgMovements }}</strong>
            </div>
            <button @click="viewLeaderboard('puzzle')" class="view-btn">
              Ver Top 10
            </button>
          </div>
        </div>

        <!-- Race Stats -->
        <div class="game-stat-card">
          <div class="game-header">
            <i class="fas fa-running"></i>
            <h4>Carrera</h4>
          </div>
          <div class="game-stats">
            <div class="stat-row">
              <span>Juegos:</span>
              <strong>{{ raceStats.games }}</strong>
            </div>
            <div class="stat-row">
              <span>Victorias:</span>
              <strong>{{ raceStats.wins }}</strong>
            </div>
            <div class="stat-row">
              <span>Mejor Score:</span>
              <strong>{{ raceStats.bestScore }}</strong>
            </div>
            <button @click="viewLeaderboard('race')" class="view-btn">
              Ver Top 10
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Últimos Juegos -->
    <div class="recent-games-section">
      <h3>Últimos Juegos</h3>
      <div class="recent-games-list">
        <div v-if="recentGames.length === 0" class="no-games">
          <p>Aún no has jugado. ¡Comienza ahora!</p>
        </div>
        <div v-for="game in recentGames" :key="game.id" class="game-row">
          <div class="game-row-info">
            <span class="game-name">{{ game.gameName }}</span>
            <span class="game-date">{{ formatDate(game.timestamp) }}</span>
          </div>
          <div class="game-row-score">
            <span :class="['score-badge', game.result]">
              {{ game.score }} pts
            </span>
            <span class="result-text">{{ game.resultText }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAuth0 } from '@auth0/auth0-vue'

const emit = defineEmits(['close', 'view-leaderboard'])
const { user } = useAuth0()

// User data
const userName = computed(() => {
  return user.value?.name?.split('@')[0] || user.value?.email?.split('@')[0] || 'Usuario'
})

const userEmail = computed(() => {
  return user.value?.email || 'usuario@example.com'
})

const userInitial = computed(() => {
  const name = userName.value
  return name ? name.charAt(0).toUpperCase() : 'U'
})

// Stats data
const totalPoints = ref(0)
const totalGamesPlayed = ref(0)
const totalWins = ref(0)
const memoryStats = ref({ games: 0, bestScore: 0, avgScore: 0 })
const triviaStats = ref({ games: 0, bestScore: 0, accuracy: 0 })
const puzzleStats = ref({ games: 0, bestScore: 0, avgMovements: 0 })
const raceStats = ref({ games: 0, wins: 0, bestScore: 0 })
const recentGames = ref([])

// Computed
const winRate = computed(() => {
  if (totalGamesPlayed.value === 0) return 0
  return Math.round((totalWins.value / totalGamesPlayed.value) * 100)
})

// Methods
function closeProfile() {
  emit('close')
}

function viewLeaderboard(game) {
  emit('view-leaderboard', game)
}

function formatDate(timestamp) {
  const date = new Date(timestamp)
  return date.toLocaleDateString('es-AR') + ' ' + date.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })
}

async function loadUserStats() {
  try {
    // Load stats from localStorage or API
    // For now, using mock data - replace with actual API calls
    const storedStats = localStorage.getItem('userGameStats')
    if (storedStats) {
      const stats = JSON.parse(storedStats)
      totalPoints.value = stats.totalPoints || 0
      totalGamesPlayed.value = stats.totalGamesPlayed || 0
      totalWins.value = stats.totalWins || 0
      memoryStats.value = stats.memoryStats || { games: 0, bestScore: 0, avgScore: 0 }
      triviaStats.value = stats.triviaStats || { games: 0, bestScore: 0, accuracy: 0 }
      puzzleStats.value = stats.puzzleStats || { games: 0, bestScore: 0, avgMovements: 0 }
      raceStats.value = stats.raceStats || { games: 0, wins: 0, bestScore: 0 }
      recentGames.value = stats.recentGames || []
    }
  } catch (error) {
    console.error('Error loading user stats:', error)
  }
}

onMounted(() => {
  loadUserStats()
})
</script>

<style scoped>
.user-profile-container {
  max-width: 1000px;
  margin: 0 auto;
  background-color: #2e4d3d;
  color: #f0ead2;
  padding: 0;
  font-family: 'Raleway', sans-serif;
}

/* Header */
.profile-header {
  background: linear-gradient(135deg, #3c6652, #4a7a5b);
  padding: 30px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 2px solid #4ade80;
  position: relative;
}

.avatar-section {
  display: flex;
  align-items: center;
  gap: 20px;
}

.avatar-circle {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: linear-gradient(135deg, #4ade80, #22c55e);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2.5rem;
  font-weight: 700;
  color: #172c10;
  box-shadow: 0 4px 15px rgba(74, 222, 128, 0.4)
}

.user-info h2 {
  margin: 0;
  font-size: 1.8rem;
  color: #d4c9a1;
}

.user-info p {
  margin: 5px 0 0 0;
  font-size: 1rem;
  color: #bba76d;
}

.close-btn {
  background: none;
  border: none;
  color: #d4c9a1;
  font-size: 1.5rem;
  cursor: pointer;
  padding: 0;
  transition: all 0.3s ease;
}

.close-btn:hover {
  color: #f0ead2;
  transform: rotate(90deg);
}

/* Stats Section */
.stats-section {
  padding: 30px;
  border-bottom: 2px solid rgba(74, 222, 128, 0.2);
}

.stats-section h3,
.games-stats-section h3,
.recent-games-section h3 {
  font-size: 1.5rem;
  color: #d4c9a1;
  margin-top: 0;
  margin-bottom: 20px;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.general-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 15px;
}

.stat-card {
  background: linear-gradient(135deg, rgba(74, 222, 128, 0.1), rgba(74, 222, 128, 0.05));
  border: 2px solid #4ade80;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 15px;
  transition: all 0.3s ease;
}

.stat-card:hover {
  background: linear-gradient(135deg, rgba(74, 222, 128, 0.15), rgba(74, 222, 128, 0.1));
  transform: translateY(-5px);
  box-shadow: 0 8px 20px rgba(74, 222, 128, 0.2)
}

.stat-card i {
  font-size: 2rem;
  color: #fbbf24;
}

.stat-content {
  display: flex;
  flex-direction: column;
}

.stat-label {
  font-size: 0.9rem;
  color: #bba76d;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.stat-value {
  font-size: 1.8rem;
  font-weight: 700;
  color: #4ade80;
}

/* Games Stats Section */
.games-stats-section {
  padding: 30px;
  border-bottom: 2px solid rgba(74, 222, 128, 0.2);
}

.games-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
}

.game-stat-card {
  background: linear-gradient(135deg, #3c6652, #4a7a5b);
  border: 2px solid #4ade80;
  border-radius: 12px;
  padding: 20px;
  transition: all 0.3s ease;
}

.game-stat-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 20px rgba(74, 222, 128, 0.3)
}

.game-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 15px;
  padding-bottom: 10px;
  border-bottom: 1px solid #4ade80;
}

.game-header i {
  font-size: 1.5rem;
  color: #fbbf24;
}

.game-header h4 {
  margin: 0;
  font-size: 1.3rem;
  color: #d4c9a1;
}

.game-stats {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.stat-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid rgba(74, 222, 128, 0.1);
}

.stat-row span:first-child {
  color: #bba76d;
  font-size: 0.95rem;
}

.stat-row strong {
  color: #4ade80;
  font-size: 1.1rem;
  font-weight: 600;
}

.view-btn {
  width: 100%;
  padding: 10px;
  margin-top: 10px;
  background: linear-gradient(135deg, #4ade80, #22c55e);
  color: #172c10;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.view-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 15px rgba(74, 222, 128, 0.3)
}

/* Recent Games */
.recent-games-section {
  padding: 30px;
}

.recent-games-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.no-games {
  text-align: center;
  padding: 20px;
  color: #bba76d;
  font-style: italic;
}

.game-row {
  background: linear-gradient(135deg, rgba(74, 222, 128, 0.05), rgba(74, 222, 128, 0.02));
  border: 1px solid #4ade80;
  border-radius: 8px;
  padding: 15px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  transition: all 0.3s ease;
}

.game-row:hover {
  background: linear-gradient(135deg, rgba(74, 222, 128, 0.1), rgba(74, 222, 128, 0.05));
}

.game-row-info {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.game-name {
  font-weight: 600;
  color: #f0ead2;
  font-size: 1.1rem;
}

.game-date {
  color: #bba76d;
  font-size: 0.85rem;
}

.game-row-score {
  display: flex;
  align-items: center;
  gap: 15px;
}

.score-badge {
  padding: 8px 16px;
  border-radius: 20px;
  font-weight: 600;
  font-size: 1rem;
}

.score-badge.win {
  background-color: rgba(74, 222, 128, 0.2);
  color: #4ade80;
  border: 1px solid #4ade80;
}

.score-badge.loss {
  background-color: rgba(255, 107, 107, 0.2);
  color: #ff6b6b;
  border: 1px solid #ff6b6b;
}

.result-text {
  color: #bba76d;
  font-size: 0.9rem;
  min-width: 80px;
  text-align: right;
}

/* Responsive */
@media (max-width: 768px) {
  .profile-header {
    flex-direction: column;
    gap: 20px;
    text-align: center;
  }

  .avatar-section {
    flex-direction: column;
  }

  .general-stats {
    grid-template-columns: repeat(2, 1fr);
  }

  .games-grid {
    grid-template-columns: 1fr;
  }

  .game-row {
    flex-direction: column;
    align-items: flex-start;
  }

  .game-row-score {
    width: 100%;
    justify-content: space-between;
    margin-top: 10px;
  }
}

@media (max-width: 480px) {
  .stats-section,
  .games-stats-section,
  .recent-games-section {
    padding: 20px;
  }

  .general-stats {
    grid-template-columns: 1fr;
  }

  .avatar-circle {
    width: 60px;
    height: 60px;
    font-size: 2rem;
  }

  .user-info h2 {
    font-size: 1.4rem;
  }
}
</style>
