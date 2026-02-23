<template>
  <div class="achievements-panel">
    <!-- Header -->
    <div class="achievements-header">
      <h2>🏆 Logros</h2>
      <div class="progress-container">
        <div class="progress-bar">
          <div class="progress-fill" :style="{ width: stats.progress + '%' }"></div>
        </div>
        <span class="progress-text">{{ stats.unlockedCount }}/{{ stats.totalPossible }}</span>
      </div>
    </div>

    <!-- Reward Points -->
    <div class="reward-info">
      <span class="reward-icon">💎</span>
      <span class="reward-text">{{ stats.totalReward }} puntos obtenidos</span>
    </div>

    <!-- Achievements Grid -->
    <div class="achievements-grid">
      <div
        v-for="achievement in stats.achievements"
        :key="achievement.id"
        class="achievement-card unlocked"
      >
        <div class="achievement-icon">{{ achievement.icon }}</div>
        <div class="achievement-content">
          <h3>{{ achievement.name }}</h3>
          <p>{{ achievement.description }}</p>
          <span class="reward-badge">+{{ achievement.reward }} pts</span>
        </div>
      </div>
    </div>

    <!-- Locked Achievements Hint -->
    <div v-if="stats.unlockedCount < stats.totalPossible" class="locked-hint">
      <p>🔒 {{ stats.totalPossible - stats.unlockedCount }} logros por desbloquear</p>
      <p class="hint-text">¡Sigue jugando para desbloquear más logros!</p>
    </div>

    <!-- Notification Modal -->
    <transition name="slide-up">
      <div v-if="showNotification" class="achievement-notification">
        <div class="notification-content">
          <span class="notification-icon">🎉</span>
          <div>
            <h3>¡LOGRO DESBLOQUEADO!</h3>
            <p>{{ newAchievement.name }}</p>
            <span class="notification-reward">+{{ newAchievement.reward }} puntos</span>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getAchievementStats } from '@/services/achievementsService'

const props = defineProps({
  userId: {
    type: String,
    required: true
  }
})

const stats = ref({
  unlockedCount: 0,
  totalPossible: 0,
  progress: 0,
  totalReward: 0,
  achievements: []
})

const showNotification = ref(false)
const newAchievement = ref(null)

onMounted(async () => {
  await loadAchievements()
})

async function loadAchievements() {
  try {
    console.log('📊 Cargando logros...')
    const achievementStats = await getAchievementStats(props.userId)
    stats.value = achievementStats
    console.log('✅ Logros cargados:', achievementStats)
  } catch (error) {
    console.error('❌ Error cargando logros:', error)
  }
}

// Método para mostrar notificación cuando se desbloquea un logro
function showNewAchievementNotification(achievement) {
  newAchievement.value = achievement
  showNotification.value = true

  setTimeout(() => {
    showNotification.value = false
  }, 3000)

  // Recargar logros
  loadAchievements()
}

defineExpose({ showNewAchievementNotification, loadAchievements })
</script>

<style scoped>
.achievements-panel {
  background: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  margin-bottom: 24px;
}

.achievements-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  flex-wrap: wrap;
  gap: 16px;
}

.achievements-header h2 {
  font-size: 1.5rem;
  color: #333;
  margin: 0;
}

.progress-container {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 200px;
}

.progress-bar {
  flex: 1;
  height: 8px;
  background: #e0e0e0;
  border-radius: 4px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #10b981, #059669);
  transition: width 0.3s ease;
}

.progress-text {
  font-weight: 600;
  color: #667eea;
  font-size: 0.9rem;
  min-width: 45px;
}

.reward-info {
  display: flex;
  align-items: center;
  gap: 8px;
  background: linear-gradient(135deg, #fbbf24, #f59e0b);
  color: white;
  padding: 12px 16px;
  border-radius: 8px;
  margin-bottom: 20px;
  font-weight: 600;
}

.reward-icon {
  font-size: 1.2rem;
}

.achievements-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.achievement-card {
  background: #f8f9fa;
  border: 2px solid #e0e0e0;
  border-radius: 12px;
  padding: 16px;
  display: flex;
  gap: 12px;
  transition: all 0.3s ease;
  cursor: pointer;
}

.achievement-card.unlocked {
  background: linear-gradient(135deg, #f0fdf4, #f0fdf4);
  border-color: #10b981;
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.1);
}

.achievement-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.15);
}

.achievement-icon {
  font-size: 2rem;
  flex-shrink: 0;
}

.achievement-content {
  flex: 1;
}

.achievement-content h3 {
  margin: 0 0 4px 0;
  font-size: 1rem;
  color: #333;
}

.achievement-content p {
  margin: 0 0 8px 0;
  font-size: 0.85rem;
  color: #666;
}

.reward-badge {
  display: inline-block;
  background: #667eea;
  color: white;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 0.8rem;
  font-weight: 600;
}

.locked-hint {
  background: #f0f4ff;
  border-left: 4px solid #667eea;
  padding: 16px;
  border-radius: 8px;
  text-align: center;
}

.locked-hint p {
  margin: 0;
  color: #667eea;
  font-weight: 600;
}

.hint-text {
  font-size: 0.9rem;
  color: #999 !important;
  margin-top: 4px;
}

/* Achievement Notification */
.achievement-notification {
  position: fixed;
  bottom: 30px;
  right: 30px;
  background: linear-gradient(135deg, #fbbf24, #f59e0b);
  color: white;
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.3);
  z-index: 1000;
  min-width: 320px;
}

.notification-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

.notification-icon {
  font-size: 2.5rem;
  animation: bounce 0.6s ease-in-out infinite;
}

.notification-content h3 {
  margin: 0;
  font-size: 1.1rem;
}

.notification-content p {
  margin: 4px 0;
  font-size: 1rem;
  font-weight: 600;
}

.notification-reward {
  display: block;
  margin-top: 8px;
  padding: 6px 12px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 4px;
  font-size: 0.9rem;
  font-weight: 700;
}

@keyframes bounce {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.2);
  }
}

.slide-up-enter-active,
.slide-up-leave-active {
  transition: all 0.3s ease;
}

.slide-up-enter-from {
  transform: translateY(100px);
  opacity: 0;
}

.slide-up-leave-to {
  transform: translateY(100px);
  opacity: 0;
}

@media (max-width: 768px) {
  .achievements-panel {
    padding: 16px;
  }

  .achievements-grid {
    grid-template-columns: 1fr;
  }

  .achievement-notification {
    bottom: 20px;
    right: 20px;
    min-width: 280px;
  }
}
</style>
