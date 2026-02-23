<template>
  <div class="juegos-container">
    <!-- Header -->
    <header class="juegos-header">
      <div class="header-content">
        <h1>🦖 Dino Games</h1>
        <div class="user-info">
          <span>{{ userEmail }}</span>
          <button @click="goToProfile" class="btn-profile">👤 Perfil</button>
          <button @click="logout" class="btn-logout">Salir</button>
        </div>
      </div>
    </header>

    <!-- Main Content -->
    <main class="juegos-main">
      <!-- Game Selection -->
      <section class="game-selection" v-if="!selectedGame">
        <h2>Elige tu Juego</h2>
        <div class="games-grid">
          <div class="game-card" @click="selectGame('memory')">
            <div class="game-icon">🧠</div>
            <h3>Memory Game</h3>
            <p>Encuentra los pares de dinosaurios</p>
            <span class="difficulty">⭐ Fácil</span>
          </div>
          <div class="game-card" @click="selectGame('trivia')">
            <div class="game-icon">❓</div>
            <h3>Trivia Dinos</h3>
            <p>Responde preguntas sobre dinosaurios</p>
            <span class="difficulty">⭐⭐ Medio</span>
          </div>
          <div class="game-card" @click="selectGame('puzzle')">
            <div class="game-icon">🧩</div>
            <h3>Puzzle Match</h3>
            <p>Completa el rompecabezas</p>
            <span class="difficulty">⭐⭐⭐ Difícil</span>
          </div>
          <div class="game-card" @click="selectGame('runner')">
            <div class="game-icon">🏃</div>
            <h3>Dino Runner</h3>
            <p>Esquiva obstáculos en movimiento</p>
            <span class="difficulty">⭐⭐⭐ Difícil</span>
          </div>
        </div>
      </section>

      <!-- Game View -->
      <section class="game-view" v-else>
        <button class="btn-back" @click="backToSelection">
          <i class="fas fa-arrow-left"></i> Volver
        </button>

        <!-- Game Component -->
        <MemoryGame v-if="selectedGame === 'memory'" @gameFinished="onGameFinished" />
        <TriviaGame v-else-if="selectedGame === 'trivia'" @gameFinished="onGameFinished" />
        <PuzzleGame v-else-if="selectedGame === 'puzzle'" @gameFinished="onGameFinished" />
        <DinoRunner v-else-if="selectedGame === 'runner'" @gameFinished="onGameFinished" />
      </section>

      <!-- Stats Section -->
      <section class="stats-section" v-if="!selectedGame">
        <div class="stats-card">
          <h3>Tus Estadísticas Generales</h3>
          <div class="stats-grid">
            <div class="stat">
              <span class="label">Total Puntos</span>
              <span class="value">{{ totalPoints }}</span>
            </div>
            <div class="stat">
              <span class="label">Juegos Jugados</span>
              <span class="value">{{ totalGames }}</span>
            </div>
            <div class="stat">
              <span class="label">Promedio</span>
              <span class="value">{{ averageScore }}</span>
            </div>
          </div>
        </div>
      </section>

      <!-- Leaderboard Section -->
      <section class="leaderboard-section" v-if="!selectedGame">
        <h2>🏆 Leaderboard</h2>
        <div class="leaderboard-container">
          <table class="leaderboard-table">
            <thead>
              <tr>
                <th>Ranking</th>
                <th>Jugador</th>
                <th>Puntuación</th>
                <th>Juegos</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(entry, index) in leaderboard" :key="entry.userId" :class="{ 'is-current-user': entry.userId === currentUserId }">
                <td>{{ index + 1 }}</td>
                <td>{{ entry.username }}</td>
                <td><strong>{{ entry.score }}</strong></td>
                <td>{{ entry.totalGames }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useAuth0 } from '@auth0/auth0-vue'
import { useRouter } from 'vue-router'
import MemoryGame from '../components/MemoryGame.vue'
import TriviaGame from '../components/TriviaGame.vue'
import PuzzleGame from '../components/PuzzleGame.vue'
import DinoRunner from '../components/DinoRunner.vue'
import { getUserGeneralStats, getGameLeaderboard, saveGameScore } from '../services/firestoreService'
import { checkAndUnlockAchievements } from '../services/achievementsService'

const router = useRouter()
const { user, logout: auth0Logout } = useAuth0()

// State
const userEmail = ref('')
const currentUserId = ref('')
const totalPoints = ref(0)
const averageScore = ref(0)
const totalGames = ref(0)
const leaderboard = ref([])
const selectedGame = ref(null)
const totalStats = ref({})

// Lifecycle
onMounted(async () => {
  if (user.value) {
    userEmail.value = user.value.email || 'Usuario'
    currentUserId.value = user.value.sub || ''
    await loadUserStats()
    await loadLeaderboard()
  }
})

// Methods
async function loadUserStats() {
  try {
    console.log('Cargando estadísticas para usuario:', currentUserId.value)
    const stats = await getUserGeneralStats(currentUserId.value)

    if (stats) {
      totalPoints.value = stats.averageScoreOverall || 0
      averageScore.value = stats.averageScoreOverall || 0
      totalGames.value = stats.totalGamesPlayed || 0
      totalStats.value = stats // Guardar stats completas para verificar logros
      console.log('Estadísticas cargadas:', stats)
    }
  } catch (error) {
    console.error('Error loading stats:', error)
  }
}

async function loadLeaderboard() {
  try {
    console.log('Cargando leaderboard de memoria...')
    const leaderboardData = await getGameLeaderboard('memory', 'all', 10)
    leaderboard.value = leaderboardData || []
    console.log('Leaderboard cargado:', leaderboard.value)
  } catch (error) {
    console.error('Error loading leaderboard:', error)
  }
}

function selectGame(game) {
  selectedGame.value = game
  console.log('Juego seleccionado:', game)
}

async function backToSelection() {
  selectedGame.value = null
  // Esperar un poco para que Firebase guarde completamente
  await new Promise(resolve => setTimeout(resolve, 1000))
  // Recargar estadísticas cuando vuelve
  await loadUserStats()
  await loadLeaderboard()
  console.log('Estadísticas recargadas después del juego')
}

async function onGameFinished(scoreData) {
  try {
    console.log('🎮 Juego terminado. Datos:', scoreData)

    // Determinar nombre del juego basado en el nombre del componente
    let gameName = 'memory' // Por defecto
    if (selectedGame.value === 'trivia') gameName = 'trivia'
    else if (selectedGame.value === 'puzzle') gameName = 'puzzle'
    else if (selectedGame.value === 'runner') gameName = 'runner'

    // Guardar en Firebase Firestore
    const scoreToSave = scoreData.score || scoreData.maxScore || 0
    console.log('💾 Guardando puntuación:', {
      userId: currentUserId.value,
      gameName: gameName,
      score: scoreToSave,
      timeRemaining: scoreData.timeRemaining,
      attempts: scoreData.attempts
    })

    try {
      await saveGameScore(currentUserId.value, gameName, {
        score: scoreToSave,
        timeRemaining: scoreData.timeRemaining || 0,
        attempts: scoreData.attempts || scoreData.level || 1,
        accuracy: scoreData.accuracy || null,
        distance: scoreData.distance || null,
        obstaclesAvoided: scoreData.obstaclesAvoided || null,
        completed: true
      })

      console.log('✅ Puntuación guardada en Firebase para ' + gameName)
    } catch (firebaseError) {
      console.error('⚠️ Error al guardar en Firestore:', firebaseError.message)
      // Continuar aunque falle Firestore, el juego ya se completó
    }

    // Esperar un poco para asegurar que Firestore guardó
    console.log('⏳ Esperando a que Firestore guarde completamente...')
    await new Promise(resolve => setTimeout(resolve, 500))

    // Actualizar las estadísticas en tiempo real
    console.log('🔄 Actualizando estadísticas en tiempo real...')
    await loadUserStats()
    await loadLeaderboard()

    // Verificar y desbloquear logros
    console.log('🏆 Verificando logros...')
    try {
      const newAchievements = await checkAndUnlockAchievements(
        currentUserId.value,
        totalStats.value.gameStats || {},
        totalStats.value
      )

      if (newAchievements.length > 0) {
        console.log(`🎉 ¡${newAchievements.length} logro(s) desbloqueado(s)!`, newAchievements)
        // Aquí puedes mostrar notificación de logros si tienes acceso a componente
      }
    } catch (achievementError) {
      console.warn('⚠️ Error verificando logros:', achievementError.message)
    }

    // Volver a selección de juegos después de 2 segundos
    console.log('⏳ Volviendo al menú de selección en 2 segundos...')
    await new Promise(resolve => setTimeout(resolve, 1500))

    selectedGame.value = null

  } catch (error) {
    console.error('❌ Error guardando puntuación:', error)
    // No mostrar alert, solo continuar
    selectedGame.value = null
    await loadUserStats()
    await loadLeaderboard()
  }
}

function goToProfile() {
  router.push('/perfil')
}

async function logout() {
  await auth0Logout({ logoutParams: { returnTo: window.location.origin } })
}
</script>

<style scoped>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.juegos-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  flex-direction: column;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

/* Header */
.juegos-header {
  background: rgba(0, 0, 0, 0.3);
  backdrop-filter: blur(10px);
  padding: 1rem;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
  padding: 0 1rem;
}

.juegos-header h1 {
  color: white;
  font-size: clamp(1.3rem, 4vw, 1.8rem);
}

.user-info {
  display: flex;
  align-items: center;
  gap: 1rem;
  color: white;
}

.btn-profile {
  background: #667eea;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 25px;
  cursor: pointer;
  font-weight: bold;
  transition: all 0.3s ease;
}

.btn-profile:hover {
  background: #764ba2;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.btn-logout {
  background: #ff6b6b;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 25px;
  cursor: pointer;
  font-weight: bold;
  transition: all 0.3s ease;
}

.btn-logout:hover {
  background: #ff5252;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(255, 107, 107, 0.4);
}

/* Main Content */
.juegos-main {
  flex: 1;
  max-width: 1200px;
  width: 100%;
  margin: 0 auto;
  padding: 2rem 1rem;
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

/* Stats Section */
.stats-section {
  width: 100%;
}

.stats-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.stats-card h3 {
  color: #333;
  margin-bottom: 1rem;
  font-size: 1.3rem;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 1rem;
}

.stat {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 1rem;
  background: #f8f9fa;
  border-radius: 8px;
  border-left: 4px solid #667eea;
}

.stat .label {
  font-size: 0.85rem;
  color: #666;
  margin-bottom: 0.5rem;
}

.stat .value {
  font-size: 1.5rem;
  font-weight: bold;
  color: #667eea;
}

/* Game Selection */
.game-selection {
  width: 100%;
}

.game-selection h2 {
  color: white;
  font-size: clamp(1.5rem, 5vw, 2.2rem);
  text-align: center;
  margin-bottom: 2rem;
  text-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
}

.games-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(clamp(150px, 25vw, 250px), 1fr));
  gap: clamp(1rem, 3vw, 2rem);
  width: 100%;
}

.game-card {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 16px;
  padding: clamp(1.5rem, 3vw, 2rem);
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  text-align: center;
}

.game-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.25);
}

.game-card:active {
  transform: translateY(-4px);
}

.game-icon {
  font-size: clamp(2.5rem, 8vw, 4rem);
  display: block;
}

.game-card h3 {
  color: #333;
  font-size: clamp(1.1rem, 3vw, 1.4rem);
  margin: 0;
  font-weight: 600;
}

.game-card p {
  color: #666;
  font-size: clamp(0.8rem, 2vw, 0.95rem);
  margin: 0;
  line-height: 1.4;
}

.difficulty {
  display: inline-block;
  padding: clamp(0.35rem, 1vw, 0.5rem) clamp(0.75rem, 2vw, 1rem);
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
  border-radius: 20px;
  font-size: clamp(0.75rem, 2vw, 0.9rem);
  font-weight: 600;
}

/* Game View */
.game-view {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.btn-back {
  align-self: flex-start;
  padding: clamp(0.6rem, 2vw, 0.8rem) clamp(1rem, 2vw, 1.5rem);
  background: rgba(255, 255, 255, 0.2);
  border: 2px solid white;
  color: white;
  border-radius: 8px;
  cursor: pointer;
  font-size: clamp(0.85rem, 2vw, 1rem);
  font-weight: 600;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.btn-back:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: translateX(-4px);
}

/* Game Section */
.game-section {
  width: 100%;
}

/* Leaderboard Section */
.leaderboard-section {
  width: 100%;
}

.leaderboard-section h2 {
  color: white;
  margin-bottom: 1rem;
}

.leaderboard-container {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.leaderboard-table {
  width: 100%;
  border-collapse: collapse;
}

.leaderboard-table thead {
  background: #667eea;
  color: white;
}

.leaderboard-table th {
  padding: 1rem;
  text-align: left;
  font-weight: 600;
}

.leaderboard-table td {
  padding: 0.75rem 1rem;
  border-bottom: 1px solid #eee;
}

.leaderboard-table tbody tr {
  transition: background-color 0.3s ease;
}

.leaderboard-table tbody tr:hover {
  background-color: #f8f9fa;
}

.leaderboard-table tbody tr.is-current-user {
  background-color: #e8eaf6;
  font-weight: bold;
}

/* Responsive Design */
@media (max-width: 1024px) {
  .juegos-header h1 {
    font-size: clamp(1.2rem, 3.5vw, 1.6rem);
  }

  .header-content {
    flex-wrap: wrap;
    gap: 1rem;
  }

  .juegos-main {
    padding: 1.5rem 1rem;
    gap: 1.5rem;
  }

  .stats-grid {
    grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
  }

  .leaderboard-table {
    font-size: 0.95rem;
  }

  .leaderboard-table th,
  .leaderboard-table td {
    padding: 0.75rem;
  }
}

@media (max-width: 768px) {
  .juegos-header h1 {
    font-size: clamp(1rem, 3vw, 1.3rem);
  }

  .header-content {
    flex-direction: column;
    align-items: flex-start;
  }

  .user-info {
    width: 100%;
    justify-content: space-between;
  }

  .juegos-main {
    padding: 1rem;
    gap: 1.5rem;
  }

  .games-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 1rem;
  }

  .game-card {
    padding: 1.25rem;
  }

  .game-card h3 {
    font-size: 1rem;
  }

  .game-card p {
    font-size: 0.85rem;
  }

  .stats-grid {
    grid-template-columns: 1fr;
  }

  .leaderboard-table {
    font-size: 0.9rem;
  }

  .leaderboard-table th,
  .leaderboard-table td {
    padding: 0.5rem;
  }
}

@media (max-width: 480px) {
  .juegos-header h1 {
    font-size: clamp(0.85rem, 2.5vw, 1rem);
  }

  .juegos-main {
    padding: 0.5rem;
    gap: 1rem;
  }

  .games-grid {
    grid-template-columns: 1fr;
    gap: 0.75rem;
  }

  .game-card {
    padding: 1rem;
  }

  .game-card h3 {
    font-size: 0.95rem;
  }

  .game-card p {
    font-size: 0.8rem;
  }

  .game-icon {
    font-size: 2rem;
  }

  .difficulty {
    font-size: 0.7rem;
    padding: 0.3rem 0.6rem;
  }

  .stats-card {
    padding: 1rem;
  }

  .stat {
    padding: 0.75rem;
  }

  .stat .label {
    font-size: clamp(0.7rem, 2vw, 0.85rem);
  }

  .stat .value {
    font-size: clamp(1rem, 3vw, 1.2rem);
  }

  .leaderboard-table {
    font-size: 0.8rem;
  }

  .leaderboard-table th,
  .leaderboard-table td {
    padding: 0.4rem;
  }
}

@media (max-width: 320px) {
  .juegos-container {
    padding: 0;
  }

  .juegos-header {
    padding: 0.75rem;
  }

  .juegos-header h1 {
    font-size: clamp(0.75rem, 2vw, 0.9rem);
  }

  .header-content {
    padding: 0;
    gap: 0.5rem;
  }

  .user-info {
    font-size: clamp(0.75rem, 2vw, 0.85rem);
    gap: 0.5rem;
  }

  .btn-logout {
    padding: 0.35rem 0.75rem;
    font-size: clamp(0.65rem, 1.5vw, 0.75rem);
  }

  .juegos-main {
    padding: 0.5rem;
    gap: 0.75rem;
  }

  .game-selection h2 {
    font-size: 1.2rem;
    margin-bottom: 1rem;
  }

  .games-grid {
    grid-template-columns: 1fr;
    gap: 0.5rem;
  }

  .game-card {
    padding: 0.75rem;
    gap: 0.5rem;
  }

  .game-card h3 {
    font-size: 0.85rem;
  }

  .game-card p {
    font-size: 0.7rem;
    line-height: 1.3;
  }

  .game-icon {
    font-size: 1.5rem;
  }

  .difficulty {
    font-size: 0.6rem;
    padding: 0.25rem 0.5rem;
  }

  .btn-back {
    padding: 0.5rem 0.75rem;
    font-size: 0.75rem;
  }

  .stats-card {
    padding: 0.75rem;
    border-radius: 8px;
  }

  .stats-card h3 {
    font-size: clamp(0.9rem, 2.5vw, 1.1rem);
    margin-bottom: 0.5rem;
  }

  .stats-grid {
    gap: 0.5rem;
  }

  .stat {
    padding: 0.5rem;
    border-radius: 6px;
  }

  .stat .label {
    font-size: clamp(0.6rem, 1.5vw, 0.7rem);
  }

  .stat .value {
    font-size: clamp(0.85rem, 2.5vw, 1rem);
  }

  .leaderboard-section h2 {
    font-size: clamp(1rem, 3vw, 1.3rem);
  }

  .leaderboard-container {
    border-radius: 8px;
    overflow: hidden;
  }

  .leaderboard-table {
    font-size: 0.7rem;
  }

  .leaderboard-table th {
    padding: 0.35rem 0.25rem;
    font-size: clamp(0.6rem, 1.5vw, 0.75rem);
  }

  .leaderboard-table td {
    padding: 0.3rem 0.25rem;
  }
}
</style>
