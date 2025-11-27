import { ref, onBeforeUnmount } from 'vue'

/**
 * Composable para manejar timers con cleanup automático
 * Previene memory leaks eliminando intervalos/timeouts al desmontar componente
 *
 * @param {number} initialTime - Tiempo inicial en segundos
 * @param {Function} onTick - Callback cada tick (opcional)
 * @param {Function} onComplete - Callback cuando termina (opcional)
 * @returns {Object} Estado y métodos del timer
 */
export function useTimer(initialTime, onTick, onComplete) {
  const timeRemaining = ref(initialTime)
  const isRunning = ref(false)
  const timerId = ref(null)

  function start() {
    if (isRunning.value) return

    isRunning.value = true
    timerId.value = setInterval(() => {
      timeRemaining.value--

      if (onTick) {
        onTick(timeRemaining.value)
      }

      if (timeRemaining.value <= 0) {
        stop()
        if (onComplete) {
          onComplete()
        }
      }
    }, 1000)
  }

  function stop() {
    if (timerId.value) {
      clearInterval(timerId.value)
      timerId.value = null
    }
    isRunning.value = false
  }

  function reset(newTime = initialTime) {
    stop()
    timeRemaining.value = newTime
  }

  function pause() {
    if (timerId.value) {
      clearInterval(timerId.value)
      timerId.value = null
    }
    isRunning.value = false
  }

  function resume() {
    if (!isRunning.value) {
      start()
    }
  }

  // Cleanup automático al desmontar componente
  onBeforeUnmount(() => {
    stop()
  })

  return {
    timeRemaining,
    isRunning,
    start,
    stop,
    reset,
    pause,
    resume
  }
}

/**
 * Composable para countdown con más control
 */
export function useCountdown(initialTime = 60, interval = 1000) {
  const time = ref(initialTime)
  const isActive = ref(false)
  const timerId = ref(null)

  const start = () => {
    if (isActive.value) return
    isActive.value = true

    timerId.value = setInterval(() => {
      time.value -= interval / 1000
      if (time.value <= 0) {
        time.value = 0
        stop()
      }
    }, interval)
  }

  const stop = () => {
    if (timerId.value) {
      clearInterval(timerId.value)
      timerId.value = null
    }
    isActive.value = false
  }

  const reset = (newTime = initialTime) => {
    stop()
    time.value = newTime
  }

  onBeforeUnmount(() => {
    stop()
  })

  return {
    time,
    isActive,
    start,
    stop,
    reset
  }
}
