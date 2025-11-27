<template>
  <div class="progress-container">
    <div class="progress-header">
      <label class="progress-label">{{ label }}</label>
      <span class="progress-value">{{ percentage }}%</span>
    </div>
    <div class="progress-bar-wrapper">
      <div class="progress-bar" :style="{ width: percentage + '%' }">
        <div class="progress-bar-shine"></div>
        <div class="progress-bar-glow"></div>
      </div>
      <div class="progress-milestone"
           v-for="milestone in milestones"
           :key="milestone"
           :style="{ left: milestone + '%' }">
        <div class="milestone-dot"></div>
      </div>
    </div>
    <div class="progress-info">
      <small>{{ current }} / {{ max }}</small>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  label: {
    type: String,
    default: 'Progreso'
  },
  current: {
    type: Number,
    required: true
  },
  max: {
    type: Number,
    required: true
  },
  milestones: {
    type: Array,
    default: () => [25, 50, 75, 100]
  }
})

const percentage = computed(() => {
  return Math.round((props.current / props.max) * 100)
})
</script>

<style scoped>
.progress-container {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.progress-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
}

.progress-label {
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--color-text-900, #1a3a1a);
}

.progress-value {
  font-size: 1rem;
  font-weight: 700;
  background: linear-gradient(135deg, #4ade80, #22c55e);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.progress-bar-wrapper {
  position: relative;
  height: 24px;
  background: var(--color-bg-100, #e9ecef);
  border-radius: 12px;
  overflow: hidden;
  box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.08);
}

.progress-bar {
  height: 100%;
  background: linear-gradient(90deg, #4ade80 0%, #22c55e 100%);
  border-radius: 12px;
  transition: width 0.6s cubic-bezier(0.34, 1.56, 0.64, 1);
  position: relative;
  overflow: hidden;
  box-shadow: 0 0 20px rgba(74, 222, 128, 0.4);
}

.progress-bar-shine {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 50%;
  background: linear-gradient(to bottom, rgba(255, 255, 255, 0.3), transparent);
  border-radius: 12px;
}

.progress-bar-glow {
  position: absolute;
  inset: 0;
  background: radial-gradient(ellipse at right, rgba(255, 255, 255, 0.3), transparent);
  animation: shimmer 2s infinite;
}

.milestone {
  position: absolute;
  top: 0;
  width: 2px;
  height: 100%;
  background: rgba(255, 255, 255, 0.3);
}

.progress-milestone {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
}

.milestone-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  border: 2px solid var(--color-bg-100, #e9ecef);
  background: white;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.progress-info {
  display: flex;
  justify-content: flex-end;
  font-size: 0.85rem;
  color: var(--color-text-500, #6c757d);
}

@keyframes shimmer {
  0% {
    transform: translateX(-100%);
  }
  100% {
    transform: translateX(100%);
  }
}

/* Dark mode support */
:root[data-theme='dark'] .progress-bar-wrapper {
  background: var(--color-bg-100, #252d38);
}

:root[data-theme='dark'] .milestone-dot {
  border-color: var(--color-bg-100, #252d38);
  background: var(--color-bg-200, #3a4452);
}
</style>
