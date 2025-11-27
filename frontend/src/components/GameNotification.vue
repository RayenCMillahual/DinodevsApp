<template>
  <transition name="notification">
    <div v-if="isVisible" :class="['notification', type]">
      <div class="notification-content">
        <div class="icon-section">
          <i v-if="type === 'win'" class="fas fa-trophy"></i>
          <i v-else class="fas fa-times-circle"></i>
        </div>

        <div class="message-section">
          <h3 v-if="type === 'win'">¡GANASTE!</h3>
          <h3 v-else>¡Perdiste esta ronda</h3>

          <p class="game-name">{{ gameName }}</p>
          <p class="score-text">{{ scoreText }}</p>

          <div v-if="type === 'win'" class="points-gained">
            <i class="fas fa-plus"></i>
            <span>+{{ points }} puntos</span>
          </div>
        </div>

        <div class="action-section">
          <button @click="onRetry" class="btn-retry">
            <i class="fas fa-redo"></i>
            Jugar de Nuevo
          </button>
          <button @click="onMenu" class="btn-menu">
            <i class="fas fa-home"></i>
            Ir al Menú
          </button>
        </div>
      </div>

      <div class="confetti" v-if="type === 'win'">
        <span v-for="i in 20" :key="i" class="confetti-piece"></span>
      </div>
    </div>
  </transition>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useAudio } from '@/composables/useAudio'

const props = defineProps({
  type: {
    type: String,
    validator: (value) => ['win', 'loss'].includes(value),
    required: true
  },
  gameName: {
    type: String,
    required: true
  },
  score: {
    type: Number,
    required: true
  },
  points: {
    type: Number,
    default: 0
  },
  message: {
    type: String,
    default: ''
  },
  visible: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['retry', 'menu', 'update-visible'])
const { sounds } = useAudio()

const isVisible = ref(props.visible)

const scoreText = () => {
  if (props.type === 'win') {
    return `Ganaste ${props.score} puntos`
  } else {
    return 'Intenta de nuevo para ganar puntos'
  }
}

watch(() => props.visible, (newVal) => {
  isVisible.value = newVal
  if (newVal) {
    if (props.type === 'win') {
      sounds.victory()
    } else {
      sounds.error()
    }
  }
})

function onRetry() {
  sounds.click()
  isVisible.value = false
  emit('update-visible', false)
  emit('retry')
}

function onMenu() {
  sounds.click()
  isVisible.value = false
  emit('update-visible', false)
  emit('menu')
}
</script>

<style scoped>
.notification {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 2000;
  animation: slideInScale 0.6s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.notification.win {
  --primary-color: #4ade80;
  --secondary-color: #22c55e;
  --accent-color: #fbbf24;
  --bg-color: linear-gradient(135deg, rgba(74, 222, 128, 0.1), rgba(34, 197, 94, 0.05));
}

.notification.loss {
  --primary-color: #ff6b6b;
  --secondary-color: #ff5252;
  --accent-color: #fbbf24;
  --bg-color: linear-gradient(135deg, rgba(255, 107, 107, 0.1), rgba(255, 82, 82, 0.05));
}

.notification-content {
  background: var(--bg-color);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 2px solid var(--primary-color);
  border-radius: 24px;
  padding: 40px;
  box-shadow:
    0 20px 60px rgba(0, 0, 0, 0.3),
    inset 0 1px 0 rgba(255, 255, 255, 0.2);
  max-width: 500px;
  width: 90%;
  display: flex;
  flex-direction: column;
  gap: 25px;
  position: relative;
  overflow: hidden;
}

.notification-content::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, transparent, rgba(255, 255, 255, 0.1));
  pointer-events: none;
  border-radius: 24px;
}

.icon-section {
  text-align: center;
  font-size: 4rem;
  animation: bounce 0.8s ease-in-out infinite;
}

.notification.win .icon-section {
  color: var(--accent-color);
}

.notification.loss .icon-section {
  color: var(--primary-color);
}

.message-section {
  text-align: center;
}

.message-section h3 {
  font-size: 2.5rem;
  margin: 0 0 15px 0;
  color: var(--accent-color);
  text-transform: uppercase;
  letter-spacing: 2px;
}

.game-name {
  font-size: 1.2rem;
  color: #d4c9a1;
  margin: 0 0 10px 0;
  font-weight: 600;
}

.score-text {
  font-size: 1.1rem;
  color: #bba76d;
  margin: 0;
}

.points-gained {
  margin-top: 15px;
  padding: 12px;
  background: rgba(74, 222, 128, 0.2);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: #4ade80;
  font-weight: 600;
  font-size: 1.2rem;
}

.action-section {
  display: flex;
  gap: 12px;
  flex-direction: column;
}

.btn-retry,
.btn-menu {
  padding: 15px 20px;
  border: none;
  border-radius: 10px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.btn-retry {
  background: linear-gradient(135deg, var(--primary-color), var(--secondary-color));
  color: #172c10;
}

.btn-retry:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 20px rgba(74, 222, 128, 0.4);
}

.btn-menu {
  background: transparent;
  border: 2px solid var(--primary-color);
  color: var(--primary-color);
}

.btn-menu:hover {
  background: rgba(74, 222, 128, 0.1);
  transform: translateY(-3px);
}

.notification.loss .btn-retry {
  background: linear-gradient(135deg, #ff6b6b, #ff5252);
  color: #fff;
}

.notification.loss .btn-menu {
  border-color: #ff6b6b;
  color: #ff6b6b;
}

.notification.loss .btn-menu:hover {
  background: rgba(255, 107, 107, 0.1);
}

/* Confetti */
.confetti {
  position: absolute;
  width: 100%;
  height: 100%;
  top: 0;
  left: 0;
  pointer-events: none;
  overflow: hidden;
  border-radius: 20px;
}

.confetti-piece {
  position: absolute;
  width: 10px;
  height: 10px;
  background: var(--accent-color);
  border-radius: 50%;
  display: block;
  animation: confetti-fall 3s ease-out forwards;
}

.confetti-piece:nth-child(1) { left: 5%; top: -10px; animation-delay: 0.1s; opacity: 0.7; }
.confetti-piece:nth-child(2) { left: 10%; top: -10px; animation-delay: 0.2s; opacity: 0.8; }
.confetti-piece:nth-child(3) { left: 15%; top: -10px; animation-delay: 0.3s; opacity: 0.6; }
.confetti-piece:nth-child(4) { left: 20%; top: -10px; animation-delay: 0.4s; opacity: 0.9; }
.confetti-piece:nth-child(5) { left: 25%; top: -10px; animation-delay: 0.5s; opacity: 0.7; }
.confetti-piece:nth-child(6) { left: 30%; top: -10px; animation-delay: 0.6s; opacity: 0.8; }
.confetti-piece:nth-child(7) { left: 35%; top: -10px; animation-delay: 0.7s; opacity: 0.6; }
.confetti-piece:nth-child(8) { left: 40%; top: -10px; animation-delay: 0.8s; opacity: 0.9; }
.confetti-piece:nth-child(9) { left: 45%; top: -10px; animation-delay: 0.9s; opacity: 0.7; }
.confetti-piece:nth-child(10) { left: 50%; top: -10px; animation-delay: 1s; opacity: 0.8; }
.confetti-piece:nth-child(11) { left: 55%; top: -10px; animation-delay: 1.1s; opacity: 0.6; }
.confetti-piece:nth-child(12) { left: 60%; top: -10px; animation-delay: 1.2s; opacity: 0.9; }
.confetti-piece:nth-child(13) { left: 65%; top: -10px; animation-delay: 1.3s; opacity: 0.7; }
.confetti-piece:nth-child(14) { left: 70%; top: -10px; animation-delay: 1.4s; opacity: 0.8; }
.confetti-piece:nth-child(15) { left: 75%; top: -10px; animation-delay: 1.5s; opacity: 0.6; }
.confetti-piece:nth-child(16) { left: 80%; top: -10px; animation-delay: 1.6s; opacity: 0.9; }
.confetti-piece:nth-child(17) { left: 85%; top: -10px; animation-delay: 1.7s; opacity: 0.7; }
.confetti-piece:nth-child(18) { left: 90%; top: -10px; animation-delay: 1.8s; opacity: 0.8; }
.confetti-piece:nth-child(19) { left: 95%; top: -10px; animation-delay: 1.9s; opacity: 0.6; }
.confetti-piece:nth-child(20) { left: 98%; top: -10px; animation-delay: 2s; opacity: 0.9; }

/* Animations */
@keyframes slideInScale {
  from {
    opacity: 0;
    transform: translate(-50%, -50%) scale(0.85) rotateX(10deg);
  }
  to {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1) rotateX(0);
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

@keyframes confetti-fall {
  to {
    transform: translateY(300px) rotate(360deg);
    opacity: 0;
  }
}

.notification-enter-active,
.notification-leave-active {
  transition: all 0.3s ease;
}

.notification-enter-from,
.notification-leave-to {
  opacity: 0;
  transform: translate(-50%, -60%);
}

/* Responsive */
@media (max-width: 600px) {
  .notification-content {
    padding: 30px 20px;
    gap: 20px;
  }

  .message-section h3 {
    font-size: 2rem;
  }

  .icon-section {
    font-size: 3rem;
  }

  .action-section {
    flex-direction: column;
  }

  .btn-retry,
  .btn-menu {
    width: 100%;
  }
}
</style>
