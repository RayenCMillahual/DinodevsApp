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
})

function onRetry() {
  isVisible.value = false
  emit('update-visible', false)
  emit('retry')
}

function onMenu() {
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
  animation: slideIn 0.5s ease-out;
}

.notification.win {
  --primary-color: #4ade80;
  --secondary-color: #22c55e;
  --accent-color: #fbbf24;
}

.notification.loss {
  --primary-color: #ff6b6b;
  --secondary-color: #ff5252;
  --accent-color: #fbbf24;
}

.notification-content {
  background: linear-gradient(135deg, #3c6652, #4a7a5b);
  border: 3px solid var(--primary-color);
  border-radius: 20px;
  padding: 40px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
  max-width: 500px;
  width: 90%;
  display: flex;
  flex-direction: column;
  gap: 25px;
  backdrop-filter: blur(10px);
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

@for $i from 1 through 20 {
  .confetti-piece:nth-child(#{$i}) {
    left: #{random(100)}%;
    top: -10px;
    animation-delay: #{$i * 0.1}s;
    opacity: #{0.5 + random(50) / 100};
  }
}

/* Animations */
@keyframes slideIn {
  from {
    opacity: 0;
    transform: translate(-50%, -60%);
  }
  to {
    opacity: 1;
    transform: translate(-50%, -50%);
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
