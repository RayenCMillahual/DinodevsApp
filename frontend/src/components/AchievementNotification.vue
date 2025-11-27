<template>
  <transition name="achievement">
    <div v-if="show" class="achievement-notification animate-slide-in-right">
      <div class="achievement-card">
        <div class="achievement-icon-wrapper">
          <i :class="achievement.icon" class="achievement-icon"></i>
          <div class="icon-glow"></div>
        </div>

        <div class="achievement-text">
          <h4>¡Logro Desbloqueado!</h4>
          <h3>{{ achievement.name }}</h3>
          <p>{{ achievement.description }}</p>
        </div>

        <button @click="close" class="close-btn" title="Cerrar">
          <i class="fas fa-times"></i>
        </button>
      </div>

      <div class="confetti-burst">
        <span v-for="i in 12" :key="i" class="confetti-particle"></span>
      </div>
    </div>
  </transition>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  achievement: {
    type: Object,
    required: true
  },
  duration: {
    type: Number,
    default: 4000
  }
})

const emit = defineEmits(['close'])
const show = ref(false)
let timeout = null

watch(() => props.achievement, (newVal) => {
  if (newVal) {
    show.value = true
    clearTimeout(timeout)
    timeout = setTimeout(() => {
      close()
    }, props.duration)
  }
}, { deep: true })

function close() {
  show.value = false
  emit('close')
}
</script>

<style scoped>
.achievement-notification {
  position: fixed;
  top: 20px;
  right: 20px;
  z-index: 3000;
  max-width: 400px;
  width: 100%;
}

.achievement-card {
  background: linear-gradient(135deg, rgba(251, 191, 36, 0.15), rgba(245, 158, 11, 0.1));
  border: 2px solid #fbbf24;
  border-radius: 16px;
  padding: 1.5rem;
  display: flex;
  align-items: center;
  gap: 1.5rem;
  backdrop-filter: blur(20px);
  box-shadow:
    0 20px 50px rgba(251, 191, 36, 0.25),
    inset 0 1px 0 rgba(255, 255, 255, 0.2);
  position: relative;
  overflow: hidden;
}

.achievement-card::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, transparent, rgba(255, 255, 255, 0.1));
  pointer-events: none;
  border-radius: 16px;
}

.achievement-icon-wrapper {
  position: relative;
  flex-shrink: 0;
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1;
}

.achievement-icon {
  font-size: 2.5rem;
  color: #fbbf24;
  filter: drop-shadow(0 4px 8px rgba(251, 191, 36, 0.3));
  animation: bounce 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55);
}

.icon-glow {
  position: absolute;
  inset: -10px;
  background: radial-gradient(circle, rgba(251, 191, 36, 0.4), transparent);
  border-radius: 50%;
  animation: pulse 2s ease-in-out infinite;
  z-index: -1;
}

.achievement-text {
  flex: 1;
  position: relative;
  z-index: 1;
}

.achievement-text h4 {
  margin: 0;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: #fbbf24;
}

.achievement-text h3 {
  margin: 0.25rem 0 0.5rem 0;
  font-size: 1.3rem;
  color: #1a3a1a;
  font-weight: 700;
}

.achievement-text p {
  margin: 0;
  font-size: 0.9rem;
  color: #6c757d;
}

.close-btn {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(251, 191, 36, 0.15);
  border: 1px solid rgba(251, 191, 36, 0.3);
  border-radius: 8px;
  color: #fbbf24;
  cursor: pointer;
  transition: all 0.3s ease;
  flex-shrink: 0;
  position: relative;
  z-index: 1;
}

.close-btn:hover {
  background: rgba(251, 191, 36, 0.25);
  transform: rotate(90deg);
}

.confetti-burst {
  position: absolute;
  inset: 0;
  pointer-events: none;
  border-radius: 16px;
  overflow: hidden;
}

.confetti-particle {
  position: absolute;
  display: block;
  width: 8px;
  height: 8px;
  background: #fbbf24;
  border-radius: 50%;
  animation: confetti-fall 2s ease-out forwards;
}

.confetti-particle:nth-child(1) {
  left: 10%;
  top: -10px;
  animation-delay: 0s;
}

.confetti-particle:nth-child(2) {
  left: 20%;
  top: -10px;
  animation-delay: 0.1s;
}

.confetti-particle:nth-child(3) {
  left: 30%;
  top: -10px;
  animation-delay: 0.2s;
}

.confetti-particle:nth-child(4) {
  left: 40%;
  top: -10px;
  animation-delay: 0.3s;
}

.confetti-particle:nth-child(5) {
  left: 50%;
  top: -10px;
  animation-delay: 0.4s;
}

.confetti-particle:nth-child(6) {
  left: 60%;
  top: -10px;
  animation-delay: 0.5s;
}

.confetti-particle:nth-child(7) {
  right: 30%;
  top: -10px;
  animation-delay: 0.6s;
}

.confetti-particle:nth-child(8) {
  right: 20%;
  top: -10px;
  animation-delay: 0.7s;
}

.confetti-particle:nth-child(9) {
  right: 10%;
  top: -10px;
  animation-delay: 0.8s;
}

.confetti-particle:nth-child(10) {
  left: 15%;
  top: -10px;
  animation-delay: 0.9s;
}

.confetti-particle:nth-child(11) {
  left: 45%;
  top: -10px;
  animation-delay: 1s;
}

.confetti-particle:nth-child(12) {
  right: 25%;
  top: -10px;
  animation-delay: 1.1s;
}

@keyframes bounce {
  0% {
    transform: scale(0) rotate(-180deg);
  }
  100% {
    transform: scale(1) rotate(0);
  }
}

@keyframes pulse {
  0%, 100% {
    transform: scale(1);
    opacity: 0.5;
  }
  50% {
    transform: scale(1.2);
    opacity: 0.8;
  }
}

@keyframes confetti-fall {
  to {
    transform: translateY(300px) rotate(360deg) scaleY(0);
    opacity: 0;
  }
}

.achievement-enter-active,
.achievement-leave-active {
  transition: all 0.3s ease;
}

.achievement-enter-from,
.achievement-leave-to {
  opacity: 0;
  transform: translateX(400px);
}

/* Dark Mode */
:root[data-theme='dark'] .achievement-text h3 {
  color: #e9ecef;
}

/* Responsive */
@media (max-width: 480px) {
  .achievement-notification {
    top: 10px;
    right: 10px;
    left: 10px;
    max-width: none;
  }

  .achievement-card {
    padding: 1rem;
    gap: 1rem;
  }

  .achievement-text h3 {
    font-size: 1.1rem;
  }

  .close-btn {
    width: 28px;
    height: 28px;
  }
}
</style>
