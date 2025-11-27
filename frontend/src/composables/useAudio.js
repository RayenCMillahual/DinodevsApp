import { ref, computed } from 'vue'

// Audio Context
let audioContext = null

function initAudioContext() {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)()
  }
  return audioContext
}

export function useAudio() {
  const isMuted = ref(localStorage.getItem('audio-muted') === 'true')
  const volume = ref(parseFloat(localStorage.getItem('audio-volume') || '0.7'))

  const toggleMute = () => {
    isMuted.value = !isMuted.value
    localStorage.setItem('audio-muted', isMuted.value.toString())
  }

  const setVolume = (value) => {
    volume.value = Math.max(0, Math.min(1, value))
    localStorage.setItem('audio-volume', volume.value.toString())
  }

  // Sound effects using Web Audio API
  const playSound = (frequency = 440, duration = 0.1, type = 'sine') => {
    if (isMuted.value) return

    try {
      const ctx = initAudioContext()
      const oscillator = ctx.createOscillator()
      const gainNode = ctx.createGain()

      oscillator.connect(gainNode)
      gainNode.connect(ctx.destination)

      oscillator.frequency.value = frequency
      oscillator.type = type
      gainNode.gain.setValueAtTime(volume.value * 0.3, ctx.currentTime)
      gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration)

      oscillator.start(ctx.currentTime)
      oscillator.stop(ctx.currentTime + duration)
    } catch (error) {
      console.debug('Audio playback not available:', error)
    }
  }

  // Sound effects preset
  const sounds = {
    click: () => playSound(400, 0.05),
    success: () => {
      playSound(600, 0.1)
      setTimeout(() => playSound(800, 0.15), 100)
    },
    error: () => {
      playSound(200, 0.1)
      setTimeout(() => playSound(150, 0.2), 100)
    },
    levelUp: () => {
      playSound(523, 0.1)
      setTimeout(() => playSound(659, 0.1), 100)
      setTimeout(() => playSound(784, 0.2), 200)
    },
    victory: () => {
      playSound(600, 0.15)
      setTimeout(() => playSound(800, 0.15), 150)
      setTimeout(() => playSound(1000, 0.3), 300)
    },
    notification: () => playSound(880, 0.08),
  }

  // Particle effect audio (just visual feedback)
  const createParticles = (element, count = 10, duration = 600) => {
    if (!element) return

    const rect = element.getBoundingClientRect()
    const startX = rect.left + rect.width / 2
    const startY = rect.top + rect.height / 2

    for (let i = 0; i < count; i++) {
      const particle = document.createElement('div')
      const angle = (Math.PI * 2 * i) / count
      const velocity = 4 + Math.random() * 4
      const size = 4 + Math.random() * 8

      particle.style.cssText = `
        position: fixed;
        left: ${startX}px;
        top: ${startY}px;
        width: ${size}px;
        height: ${size}px;
        background: linear-gradient(135deg, #4ade80, #22c55e);
        border-radius: 50%;
        pointer-events: none;
        z-index: 10000;
        animation: particleFloat ${duration}ms ease-out forwards;
        --tx: ${Math.cos(angle) * velocity * 50}px;
        --ty: ${Math.sin(angle) * velocity * 50}px;
      `

      document.body.appendChild(particle)

      setTimeout(() => particle.remove(), duration)
    }
  }

  return {
    isMuted,
    volume,
    toggleMute,
    setVolume,
    playSound,
    sounds,
    createParticles,
  }
}
