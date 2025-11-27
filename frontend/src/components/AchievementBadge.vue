<template>
  <div class="achievement-badge" :class="{ unlocked: achievement.unlocked }" v-if="achievement">
    <div class="badge-icon">
      <i :class="achievement.icon"></i>
    </div>
    <div class="badge-content">
      <h4>{{ achievement.name }}</h4>
      <p>{{ achievement.description }}</p>
    </div>
    <div v-if="achievement.unlocked" class="unlock-badge">
      <i class="fas fa-check"></i>
    </div>
  </div>
</template>

<script setup>
defineProps({
  achievement: {
    type: Object,
    required: true,
    validator: (value) => {
      return value && value.name && value.description && value.icon
    }
  }
})
</script>

<style scoped>
.achievement-badge {
  background: linear-gradient(135deg, rgba(74, 222, 128, 0.1), rgba(34, 197, 94, 0.05));
  border: 2px solid rgba(74, 222, 128, 0.3);
  border-radius: 12px;
  padding: 1.5rem;
  display: flex;
  align-items: center;
  gap: 1rem;
  backdrop-filter: blur(10px);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  overflow: hidden;
}

.achievement-badge::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, transparent, rgba(255, 255, 255, 0.1));
  pointer-events: none;
  border-radius: 12px;
}

.achievement-badge.unlocked {
  border-color: #fbbf24;
  box-shadow: 0 0 20px rgba(251, 191, 36, 0.3);
  transform: translateY(-2px);
}

.achievement-badge:hover {
  border-color: #4ade80;
  box-shadow: 0 4px 12px rgba(74, 222, 128, 0.2);
}

.badge-icon {
  font-size: 2.5rem;
  color: #4ade80;
  min-width: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.2));
}

.achievement-badge.unlocked .badge-icon {
  color: #fbbf24;
  animation: bounce 0.6s ease-in-out;
}

.badge-content {
  flex: 1;
  position: relative;
  z-index: 1;
}

.badge-content h4 {
  margin: 0 0 0.25rem 0;
  font-size: 1.1rem;
  color: #1a3a1a;
  font-weight: 700;
}

.achievement-badge.unlocked .badge-content h4 {
  color: #fbbf24;
}

.badge-content p {
  margin: 0;
  font-size: 0.9rem;
  color: #6c757d;
}

.unlock-badge {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #fbbf24, #f59e0b);
  border-radius: 50%;
  color: white;
  font-weight: 700;
  box-shadow: 0 4px 12px rgba(251, 191, 36, 0.4);
  animation: pulse 2s ease-in-out infinite;
}

@keyframes bounce {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.1); }
}

@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.05); }
}
</style>
