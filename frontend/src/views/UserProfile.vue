<template>
  <div class="profile-container">
    <!-- Header -->
    <header class="profile-header">
      <button @click="goBack" class="btn-back">← Volver</button>
      <h1>Mi Perfil</h1>
    </header>

    <!-- Profile Section -->
    <section class="profile-section">
      <div class="profile-card">
        <!-- Avatar -->
        <div class="avatar-container">
          <img v-if="userProfile.avatar" :src="userProfile.avatar" alt="Avatar" class="avatar">
          <div v-else class="avatar-placeholder">
            <span>{{ userInitial }}</span>
          </div>
          <label class="upload-btn">
            <i class="fas fa-camera"></i>
            <input type="file" @change="handleAvatarUpload" accept="image/*" hidden>
          </label>
        </div>

        <!-- User Info -->
        <div class="user-info">
          <div class="info-group">
            <label>Apodo</label>
            <div v-if="!editingNickname" class="nickname-display">
              <span>{{ userProfile.nickname || 'Sin apodo' }}</span>
              <button @click="editingNickname = true" class="btn-edit">
                <i class="fas fa-edit"></i>
              </button>
            </div>
            <div v-else class="nickname-edit">
              <input v-model="newNickname" type="text" placeholder="Tu apodo" maxlength="20">
              <div class="btn-group">
                <button @click="saveNickname" class="btn-save">Guardar</button>
                <button @click="editingNickname = false" class="btn-cancel">Cancelar</button>
              </div>
            </div>
          </div>

          <div class="info-group">
            <label>Email</label>
            <span class="email">{{ userEmail }}</span>
          </div>

          <div class="info-group">
            <label>Miembro desde</label>
            <span>{{ formatDate(userProfile.createdAt) }}</span>
          </div>
        </div>
      </div>
    </section>

    <!-- Statistics Section -->
    <section class="stats-section">
      <h2>📊 Estadísticas Generales</h2>
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon">🎮</div>
          <div class="stat-content">
            <span class="stat-label">Juegos Jugados</span>
            <span class="stat-value">{{ generalStats.totalGamesPlayed }}</span>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon">⭐</div>
          <div class="stat-content">
            <span class="stat-label">Mejor Puntuación</span>
            <span class="stat-value">{{ generalStats.bestGameScore }}</span>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon">📈</div>
          <div class="stat-content">
            <span class="stat-label">Promedio</span>
            <span class="stat-value">{{ generalStats.averageScoreOverall }}</span>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon">🕐</div>
          <div class="stat-content">
            <span class="stat-label">Último Juego</span>
            <span class="stat-value">{{ formatLastPlayed(generalStats.lastPlayedAt) }}</span>
          </div>
        </div>
      </div>
    </section>

    <!-- Game Stats Section -->
    <section class="game-stats-section">
      <h2>🏆 Puntuaciones por Juego</h2>
      <div class="games-stats-list">
        <div
          v-for="(stats, gameName) in gameStats"
          :key="gameName"
          class="game-stat-item"
        >
          <div class="game-header">
            <span class="game-name">{{ getGameIcon(gameName) }} {{ getGameName(gameName) }}</span>
            <span class="best-score">Mejor: {{ stats.bestScore }}</span>
          </div>
          <div class="game-details">
            <div class="detail">
              <span class="label">Total Juegos:</span>
              <span class="value">{{ stats.totalGames }}</span>
            </div>
            <div class="detail">
              <span class="label">Promedio:</span>
              <span class="value">{{ stats.averageScore }}</span>
            </div>
            <div class="detail">
              <span class="label">Última Puntuación:</span>
              <span class="value">{{ stats.lastScore || '-' }}</span>
            </div>
            <div class="detail">
              <span class="label">Último Juego:</span>
              <span class="value">{{ formatLastPlayed(stats.lastPlayedAt) }}</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Recent Scores Section -->
    <section class="recent-scores-section">
      <h2>📋 Últimas Puntuaciones</h2>
      <div v-if="recentScores.length > 0" class="scores-list">
        <div v-for="score in recentScores" :key="score.id" class="score-item">
          <span class="score-game">{{ getGameIcon(score.game) }} {{ getGameName(score.game) }}</span>
          <span class="score-value">{{ score.score }} pts</span>
          <span class="score-date">{{ formatDate(score.timestamp) }}</span>
        </div>
      </div>
      <div v-else class="no-scores">
        <p>Aún no tienes puntuaciones. ¡Juega tu primer juego!</p>
      </div>
    </section>

    <!-- Achievements Section -->
    <AchievementsPanel ref="achievementsPanel" :userId="userId" />
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useAuth0 } from '@auth0/auth0-vue'
import { useRouter } from 'vue-router'
import { getUserProfile, getUserGeneralStats, getUserGameScores, createUserProfile } from '@/services/firestoreService'
import { checkAndUnlockAchievements } from '@/services/achievementsService'
import AchievementsPanel from '@/components/AchievementsPanel.vue'

const router = useRouter()
const { user } = useAuth0()

// State
const userEmail = ref('')
const userId = ref('')
const userProfile = ref({
  nickname: '',
  avatar: null,
  createdAt: new Date()
})
const generalStats = ref({
  totalGamesPlayed: 0,
  bestGameScore: 0,
  averageScoreOverall: 0,
  lastPlayedAt: null
})
const gameStats = ref({})
const recentScores = ref([])
const editingNickname = ref(false)
const newNickname = ref('')

// Computed
const userInitial = computed(() => {
  return (userProfile.value.nickname || userEmail.value || '?')[0].toUpperCase()
})

// Lifecycle
onMounted(async () => {
  if (user.value) {
    userEmail.value = user.value.email || ''
    userId.value = user.value.sub || ''
    console.log('📊 Cargando perfil del usuario:', userId.value)
    await loadProfileData()
  }
})

// Methods
async function loadProfileData() {
  try {
    console.log('📝 Cargando datos del perfil...')

    // Cargar perfil
    const profile = await getUserProfile(userId.value)
    if (profile) {
      console.log('✅ Perfil encontrado:', profile)
      userProfile.value = { ...profile }
      newNickname.value = profile.nickname || ''
    } else {
      console.log('📌 Creando nuevo perfil...')
      // Si no existe, crear uno nuevo
      await createUserProfile(userId.value, {
        email: userEmail.value,
        name: userEmail.value?.split('@')[0] || 'Usuario'
      })
    }

    // Cargar estadísticas generales
    console.log('📈 Cargando estadísticas generales...')
    const stats = await getUserGeneralStats(userId.value)
    if (stats) {
      console.log('✅ Estadísticas cargadas:', stats)
      generalStats.value = stats
      gameStats.value = stats.gameStats || {}
    }

    // Cargar últimas puntuaciones
    console.log('🎯 Cargando últimas puntuaciones...')
    await loadRecentScores()
  } catch (error) {
    console.error('❌ Error cargando perfil:', error)
  }
}

async function loadRecentScores() {
  try {
    const games = ['memory', 'trivia', 'puzzle', 'runner']
    const allScores = []

    for (const game of games) {
      console.log(`📝 Cargando puntuaciones de ${game}...`)
      const scores = await getUserGameScores(userId.value, game, 5)
      console.log(`✅ ${scores.length} puntuaciones de ${game}`)
      allScores.push(...scores)
    }

    console.log(`📊 Total de puntuaciones obtenidas: ${allScores.length}`)

    // Ordenar por fecha (más recientes primero)
    recentScores.value = allScores
      .sort((a, b) => {
        const timeA = a.timestamp?.toDate?.() || new Date(a.timestamp)
        const timeB = b.timestamp?.toDate?.() || new Date(b.timestamp)
        return timeB - timeA
      })
      .slice(0, 10)

    console.log(`🎯 Últimas ${recentScores.value.length} puntuaciones cargadas`)
  } catch (error) {
    console.error('❌ Error cargando puntuaciones recientes:', error)
  }
}

async function saveNickname() {
  try {
    userProfile.value.nickname = newNickname.value
    userProfile.value.updatedAt = new Date()

    // Actualizar en Firestore
    await createUserProfile(userId.value, userProfile.value)
    editingNickname.value = false
  } catch (error) {
    console.error('Error guardando apodo:', error)
    alert('Error al guardar el apodo')
  }
}

async function handleAvatarUpload(event) {
  const file = event.target.files?.[0]
  if (!file) return

  try {
    // Convertir a base64 para guardar en Firestore
    const reader = new FileReader()
    reader.onload = async (e) => {
      const base64 = e.target?.result
      userProfile.value.avatar = base64

      // Guardar en Firestore
      await createUserProfile(userId.value, userProfile.value)
    }
    reader.readAsDataURL(file)
  } catch (error) {
    console.error('Error subiendo avatar:', error)
    alert('Error al subir la foto')
  }
}

function formatDate(date) {
  if (!date) return '-'
  const d = date.toDate?.() || new Date(date)
  return d.toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

function formatLastPlayed(date) {
  if (!date) return '-'
  const d = date.toDate?.() || new Date(date)
  const now = new Date()
  const diff = now - d

  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)

  if (minutes < 1) return 'Hace poco'
  if (minutes < 60) return `Hace ${minutes}m`
  if (hours < 24) return `Hace ${hours}h`
  if (days < 7) return `Hace ${days}d`

  return formatDate(date)
}

function getGameName(gameName) {
  const names = {
    memory: 'Memory Game',
    trivia: 'Trivia Dinos',
    puzzle: 'Puzzle Match',
    runner: 'Dino Runner'
  }
  return names[gameName] || gameName
}

function getGameIcon(gameName) {
  const icons = {
    memory: '🧠',
    trivia: '❓',
    puzzle: '🧩',
    runner: '🏃'
  }
  return icons[gameName] || '🎮'
}

function goBack() {
  router.back()
}
</script>

<style scoped>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.profile-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

.profile-header {
  max-width: 1000px;
  margin: 0 auto 30px;
  display: flex;
  align-items: center;
  gap: 20px;
}

.btn-back {
  background: rgba(255, 255, 255, 0.2);
  border: 2px solid white;
  color: white;
  padding: 10px 20px;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s ease;
}

.btn-back:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: translateX(-4px);
}

.profile-header h1 {
  color: white;
  font-size: clamp(1.5rem, 5vw, 2.2rem);
}

/* Profile Section */
.profile-section {
  max-width: 1000px;
  margin: 0 auto 40px;
}

.profile-card {
  background: white;
  border-radius: 16px;
  padding: clamp(20px, 4vw, 40px);
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
  display: flex;
  gap: clamp(20px, 4vw, 40px);
  align-items: flex-start;
  flex-wrap: wrap;
}

.avatar-container {
  position: relative;
  flex-shrink: 0;
}

.avatar {
  width: 150px;
  height: 150px;
  border-radius: 50%;
  object-fit: cover;
  border: 4px solid #667eea;
}

.avatar-placeholder {
  width: 150px;
  height: 150px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea, #764ba2);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 3rem;
  color: white;
  font-weight: bold;
  border: 4px solid #667eea;
}

.upload-btn {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 50px;
  height: 50px;
  background: #667eea;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  cursor: pointer;
  font-size: 1.2rem;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.upload-btn:hover {
  transform: scale(1.1);
  background: #764ba2;
}

.user-info {
  flex: 1;
  min-width: 250px;
}

.info-group {
  margin-bottom: 20px;
}

.info-group label {
  display: block;
  font-size: 0.85rem;
  color: #666;
  font-weight: 600;
  margin-bottom: 5px;
  text-transform: uppercase;
}

.nickname-display {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px;
  background: #f5f5f5;
  border-radius: 8px;
  font-size: 1.1rem;
  color: #333;
}

.btn-edit {
  background: none;
  border: none;
  color: #667eea;
  cursor: pointer;
  font-size: 1rem;
  transition: all 0.3s ease;
}

.btn-edit:hover {
  transform: scale(1.2);
}

.nickname-edit {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.nickname-edit input {
  padding: 10px 15px;
  border: 2px solid #667eea;
  border-radius: 8px;
  font-size: 1rem;
  transition: all 0.3s ease;
}

.nickname-edit input:focus {
  outline: none;
  border-color: #764ba2;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.btn-group {
  display: flex;
  gap: 10px;
}

.btn-save, .btn-cancel {
  padding: 8px 16px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s ease;
  flex: 1;
}

.btn-save {
  background: #667eea;
  color: white;
}

.btn-save:hover {
  background: #764ba2;
  transform: translateY(-2px);
}

.btn-cancel {
  background: #f0f0f0;
  color: #333;
}

.btn-cancel:hover {
  background: #e0e0e0;
}

.info-group span {
  display: block;
  font-size: 1.1rem;
  color: #333;
  padding: 10px;
  background: #f5f5f5;
  border-radius: 8px;
}

.email {
  color: #667eea;
  word-break: break-all;
}

/* Stats Section */
.stats-section,
.game-stats-section,
.recent-scores-section {
  max-width: 1000px;
  margin: 0 auto 40px;
}

.stats-section h2,
.game-stats-section h2,
.recent-scores-section h2 {
  color: white;
  margin-bottom: 20px;
  font-size: clamp(1.3rem, 4vw, 1.8rem);
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: clamp(15px, 3vw, 20px);
}

.stat-card {
  background: white;
  border-radius: 12px;
  padding: clamp(15px, 3vw, 25px);
  display: flex;
  gap: 15px;
  align-items: center;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.12);
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.2);
}

.stat-icon {
  font-size: clamp(2rem, 5vw, 3rem);
}

.stat-content {
  display: flex;
  flex-direction: column;
}

.stat-label {
  font-size: 0.85rem;
  color: #666;
  font-weight: 600;
}

.stat-value {
  font-size: clamp(1.3rem, 4vw, 1.8rem);
  font-weight: 700;
  color: #667eea;
}

/* Game Stats List */
.games-stats-list {
  display: grid;
  gap: 15px;
}

.game-stat-item {
  background: white;
  border-radius: 12px;
  padding: clamp(15px, 3vw, 25px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.12);
}

.game-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
  border-bottom: 2px solid #f0f0f0;
  padding-bottom: 10px;
}

.game-name {
  font-size: 1.1rem;
  font-weight: 600;
  color: #333;
}

.best-score {
  font-size: 1.2rem;
  font-weight: 700;
  color: #667eea;
}

.game-details {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 15px;
}

.detail {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
}

.detail .label {
  font-size: 0.9rem;
  color: #666;
  font-weight: 500;
}

.detail .value {
  font-size: 1rem;
  font-weight: 600;
  color: #333;
}

/* Recent Scores */
.scores-list {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.12);
}

.score-item {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 15px;
  align-items: center;
  padding: clamp(12px, 2vw, 20px);
  border-bottom: 1px solid #f0f0f0;
  transition: background-color 0.3s ease;
}

.score-item:last-child {
  border-bottom: none;
}

.score-item:hover {
  background-color: #f9f9f9;
}

.score-game {
  font-weight: 600;
  color: #333;
}

.score-value {
  text-align: center;
  font-size: 1.1rem;
  font-weight: 700;
  color: #667eea;
}

.score-date {
  text-align: right;
  font-size: 0.9rem;
  color: #999;
}

.no-scores {
  background: white;
  border-radius: 12px;
  padding: 40px;
  text-align: center;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.12);
}

.no-scores p {
  color: #999;
  font-size: 1.1rem;
}

/* Responsive */
@media (max-width: 768px) {
  .profile-card {
    flex-direction: column;
    align-items: center;
    text-align: center;
  }

  .user-info {
    width: 100%;
  }

  .game-details {
    grid-template-columns: 1fr;
  }

  .score-item {
    grid-template-columns: 1fr;
    text-align: center;
  }

  .score-date {
    text-align: center;
  }
}

@media (max-width: 480px) {
  .profile-container {
    padding: 10px;
  }

  .profile-header {
    margin-bottom: 20px;
  }

  .avatar,
  .avatar-placeholder {
    width: 100px;
    height: 100px;
  }

  .upload-btn {
    width: 40px;
    height: 40px;
    font-size: 1rem;
  }

  .stat-card {
    flex-direction: column;
    text-align: center;
  }

  .game-header {
    flex-direction: column;
    gap: 10px;
    align-items: flex-start;
  }
}
</style>
