<template>
  <div class="memory-game">
    <!-- Game Timer -->
    <div class="game-timer-container">
      <div :class="['timer-display', { 'timer-critical': timeRemaining <= 10 }]">
        <i class="fas fa-hourglass-end"></i>
        <span class="timer-text">{{ formatTime(timeRemaining) }}</span>
      </div>
      <p class="timer-label">Tiempo restante</p>
    </div>

    <!-- Game Over by Timeout -->
    <div v-if="timeoutGameOver" class="timeout-overlay">
      <div class="timeout-content">
        <i class="fas fa-clock"></i>
        <h2>¡Se acabó el tiempo!</h2>
        <p>No completaste el juego en 60 segundos</p>
        <p class="attempt-count">Intentos: {{ attemptCount }}</p>
        <button @click="restartGame" class="btn-restart">
          <i class="fas fa-redo"></i> Intentar de Nuevo
        </button>
      </div>
    </div>

    <!-- Game Won Results Screen -->
    <div v-if="gameOver && !timeoutGameOver" class="results-overlay">
      <div class="results-card">
        <div class="results-header">
          <i class="fas fa-trophy"></i>
          <h1>¡Ganaste!</h1>
        </div>

        <div class="results-body">
          <p class="congratulations">{{ getCongratulationsMessage() }}</p>

          <div class="stats-grid">
            <div class="stat-box">
              <span class="stat-icon">⏱️</span>
              <span class="stat-label">Tiempo</span>
              <span class="stat-value">{{ getTimeSpent() }}s</span>
            </div>

            <div class="stat-box">
              <span class="stat-icon">🎯</span>
              <span class="stat-label">Intentos</span>
              <span class="stat-value">{{ attemptCount }}</span>
            </div>

            <div class="stat-box">
              <span class="stat-icon">⭐</span>
              <span class="stat-label">Puntos</span>
              <span class="stat-value">{{ calculateScore() }}</span>
            </div>

            <div class="stat-box">
              <span class="stat-icon">🏅</span>
              <span class="stat-label">Eficiencia</span>
              <span class="stat-value">{{ getEfficiency() }}%</span>
            </div>
          </div>

          <div class="performance-message">
            <p>{{ getPerformanceMessage() }}</p>
          </div>
        </div>

        <div class="results-footer">
          <button @click="restartGame" class="btn-again">
            <i class="fas fa-redo"></i> Jugar de Nuevo
          </button>
          <button @click="finishGame" class="btn-finish">
            <i class="fas fa-home"></i> Volver al Menú
          </button>
        </div>
      </div>
    </div>

    <!-- Game Board -->
    <div v-if="!timeoutGameOver && !gameOver" class="game-board">
      <div
        class="card"
        v-for="(card, index) in shuffledCards"
        :key="`${gameKey}-${index}`"
        @click="flipCard(card)"
        :class="{'flipped': card.flipped || card.matched, 'matched': card.matched}"
      >
        <div class="card-inner">
          <div class="card-front">
            <img v-if="card.flipped || card.matched" :src="card.image" alt="Dinosaurio" />
          </div>
          <div class="card-back">
            <div class="card-back-content">🦖</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onBeforeUnmount } from 'vue'
import dino1 from '@/assets/dino1.png'
import dino2 from '@/assets/dino2.png'
import dino3 from '@/assets/dino3.png'
import { useTimer } from '@/composables/useTimer'

const emit = defineEmits(['game-started', 'card-flipped', 'game-finished', 'game-timeout'])

const gameKey = ref(0)
const cards = ref([
  { image: dino1, flipped: false, matched: false },
  { image: dino1, flipped: false, matched: false },
  { image: dino2, flipped: false, matched: false },
  { image: dino2, flipped: false, matched: false },
  { image: dino3, flipped: false, matched: false },
  { image: dino3, flipped: false, matched: false },
])
const flippedCards = ref([])
const gameOver = ref(false)
const gameStarted = ref(false)
const timeoutGameOver = ref(false)
const attemptCount = ref(0)
const matchTimeout = ref(null)

const { timeRemaining, isRunning: timerRunning, start: startTimer, stop: stopTimer } = useTimer(
  60,
  null,
  handleTimeout
)

const shuffledCards = computed(() => shuffleCards([...cards.value]))

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`
}

function shuffleCards(cardsArray) {
  for (let i = cardsArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cardsArray[i], cardsArray[j]] = [cardsArray[j], cardsArray[i]]
  }
  return cardsArray
}

function handleTimeout() {
  timeoutGameOver.value = true
  emit('game-timeout', { attemptCount: attemptCount.value })
}

function flipCard(card) {
  if (flippedCards.value.length === 2 || card.flipped || card.matched || timeoutGameOver.value) return

  if (!gameStarted.value) {
    gameStarted.value = true
    startTimer()
    emit('game-started')
  }

  card.flipped = true
  flippedCards.value.push(card)

  if (flippedCards.value.length === 2) {
    emit('card-flipped')
    attemptCount.value++
    matchTimeout.value = setTimeout(checkMatch, 1000)
  }
}

function checkMatch() {
  const [card1, card2] = flippedCards.value

  if (card1.image === card2.image) {
    card1.matched = true
    card2.matched = true
  } else {
    card1.flipped = false
    card2.flipped = false
  }

  flippedCards.value = []

  if (cards.value.every(card => card.matched)) {
    gameOver.value = true
    stopTimer()
    emit('game-finished', {
      score: calculateScore(),
      timeRemaining: timeRemaining.value,
      attempts: attemptCount.value
    })
  }
}

function getTimeSpent() {
  return 60 - timeRemaining.value
}

function calculateScore() {
  const timeSpent = getTimeSpent()
  const baseScore = 100
  const timeBonus = Math.max(0, (60 - timeSpent) * 2)
  const efficiencyBonus = Math.max(0, (6 - attemptCount.value) * 10)
  return Math.round(baseScore + timeBonus + efficiencyBonus)
}

function getEfficiency() {
  const perfectAttempts = 6
  return Math.round(((perfectAttempts / attemptCount.value) * 100))
}

function getCongratulationsMessage() {
  const messages = [
    '¡Excelente trabajo!',
    '¡Eres un maestro de la memoria!',
    '¡Increíble velocidad!',
    '¡Muy bien, dinosaurio!',
    '¡Ganaste con estilo!'
  ]
  return messages[Math.floor(Math.random() * messages.length)]
}

function getPerformanceMessage() {
  const efficiency = getEfficiency()
  const timeSpent = getTimeSpent()

  if (efficiency >= 100 && timeSpent <= 20) {
    return '🌟 ¡Perfección! Completaste el juego sin errores en tiempo récord.'
  } else if (efficiency >= 90) {
    return '⭐ ¡Excelente desempeño! Muy pocos errores y tiempo muy bueno.'
  } else if (efficiency >= 80) {
    return '👍 ¡Muy bien! Buen control de memoria.'
  } else if (efficiency >= 60) {
    return '📈 ¡Buen intento! Sigue practicando para mejorar.'
  } else {
    return '💪 ¡Sigue intentando! La práctica hace al maestro.'
  }
}

function finishGame() {
  const score = calculateScore()
  emit('game-finished', {
    score: score,
    timeRemaining: timeRemaining.value,
    attempts: attemptCount.value
  })
}

function restartGame() {
  stopTimer()
  if (matchTimeout.value) {
    clearTimeout(matchTimeout.value)
  }
  cards.value.forEach(card => {
    card.flipped = false
    card.matched = false
  })
  flippedCards.value = []
  gameOver.value = false
  gameStarted.value = false
  timeoutGameOver.value = false
  attemptCount.value = 0
  gameKey.value++
}

onBeforeUnmount(() => {
  stopTimer()
  if (matchTimeout.value) {
    clearTimeout(matchTimeout.value)
  }
})
</script>

<style scoped>
.memory-game {
  background-color: #2e4d3d;
  color: #f0ead2;
  padding: 20px;
  text-align: center;
  font-family: 'Raleway', sans-serif;
  display: flex;
  justify-content: center;
  align-items: center;
  flex-direction: column;
  width: 100%;
  margin: 0 auto;
  box-sizing: border-box;
}

.game-board {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  grid-template-rows: repeat(2, 1fr);
  gap: clamp(8px, 2vw, 20px);
  margin: clamp(10px, 3vw, 30px) auto;
  justify-items: center;
  width: clamp(280px, 90vw, 600px);
  max-width: 100%;
  overflow: visible;
  padding: 0 10px;
  box-sizing: border-box;
}

.card {
  width: clamp(90px, 22vw, 150px);
  height: clamp(90px, 22vw, 150px);
  background-color: #3c6652;
  color: #f0ead2;
  display: flex;
  justify-content: center;
  align-items: center;
  border-radius: 15px;
  cursor: pointer;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
  position: relative;
  transform-style: preserve-3d;
  transition: transform 0.3s, box-shadow 0.3s ease, background-color 0.4s;
  overflow: hidden;
}

.card:hover {
  transform: scale(1.05);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.3);
}

.card.matched {
  background: linear-gradient(135deg, #5b8e6b, #6ba57a);
  box-shadow: 0 0 20px rgba(212, 201, 161, 0.3);
}

.card img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 15px;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.card.flipped img,
.card.matched img {
  opacity: 1;
}

.card-inner {
  width: 100%;
  height: 100%;
  position: absolute;
  transform-style: preserve-3d;
  transition: transform 0.6s ease;
}

.card.flipped .card-inner {
  transform: rotateY(180deg);
}

.card-front, .card-back {
  position: absolute;
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  backface-visibility: hidden;
  border-radius: 15px;
}

.card-front {
  background: linear-gradient(135deg, #4a7a5b, #5c8a70);
  transform: rotateY(180deg);
}

.card-back {
  background: linear-gradient(135deg, #3c6652, #4a7a5b);
}

.card-back-content {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
  width: 100%;
  font-size: clamp(1.5rem, 5vw, 2.5rem);
}

@media (max-width: 768px) {
  .game-board {
    gap: clamp(8px, 1.5vw, 15px);
  }

  .card {
    width: clamp(70px, 20vw, 120px);
    height: clamp(70px, 20vw, 120px);
  }

  .game-timer-container {
    margin: 15px 0;
    padding: 12px 20px;
  }

  .timer-display {
    font-size: clamp(1.5rem, 4vw, 2rem);
  }
}

@media (max-width: 480px) {
  .memory-game {
    padding: 15px;
  }

  .game-board {
    grid-template-columns: repeat(3, 1fr);
    width: clamp(280px, 90vw, 100%);
    gap: clamp(6px, 1.5vw, 12px);
    padding: 0;
  }

  .card {
    width: clamp(60px, 18vw, 100px);
    height: clamp(60px, 18vw, 100px);
  }

  .card-back-content {
    font-size: clamp(1rem, 3vw, 1.5rem);
  }

  .game-timer-container {
    margin: 12px 0;
    padding: 10px 15px;
  }

  .timer-display {
    font-size: clamp(1.3rem, 3.5vw, 1.8rem);
  }

  .timer-display i {
    font-size: clamp(1.2rem, 3.5vw, 1.6rem);
  }

  .timeout-content {
    padding: 25px 20px;
    max-width: 90%;
  }

  .timeout-content i {
    font-size: clamp(2.5rem, 8vw, 3.5rem);
  }

  .timeout-content h2 {
    font-size: clamp(1.3rem, 4vw, 1.8rem);
  }

  .btn-restart {
    padding: 12px 24px;
    font-size: clamp(0.9rem, 3vw, 1rem);
  }
}

/* Timer Styles */
.game-timer-container {
  margin: 20px 0;
  padding: 15px 30px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  border: 2px solid rgba(74, 222, 128, 0.2);
}

.timer-display {
  font-size: clamp(1.8rem, 5vw, 2.5rem);
  font-weight: 700;
  color: #4ade80;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  margin-bottom: 8px;
  transition: all 0.3s ease;
}

.timer-display i {
  font-size: clamp(1.6rem, 4.5vw, 2.2rem);
}

.timer-critical {
  color: #ff6b6b;
  animation: pulse-timer 0.6s infinite;
  text-shadow: 0 0 10px rgba(255, 107, 107, 0.5);
}

.timer-label {
  font-size: 0.9rem;
  color: #a7d8a8;
  margin: 0;
  font-weight: 500;
}

@keyframes pulse-timer {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.1);
  }
}

/* Timeout Overlay */
.timeout-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  animation: fadeIn 0.3s ease;
}

.timeout-content {
  background: linear-gradient(135deg, #1a3a1a, #245a24);
  padding: 40px;
  border-radius: 20px;
  text-align: center;
  color: #fff;
  max-width: 400px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
  animation: slideUp 0.4s ease;
}

.timeout-content i {
  font-size: 4rem;
  color: #ff6b6b;
  margin-bottom: 20px;
  display: block;
}

.timeout-content h2 {
  font-size: 2rem;
  margin: 10px 0;
  color: #ff6b6b;
}

.timeout-content p {
  font-size: 1.1rem;
  margin: 10px 0;
  color: #c8e6c9;
}

.attempt-count {
  font-size: 1.2rem;
  color: #fbbf24;
  font-weight: 600;
  margin: 15px 0;
}

.btn-restart {
  margin-top: 20px;
  padding: 12px 30px;
  background: linear-gradient(135deg, #4ade80, #22c55e);
  color: #172c10;
  border: none;
  border-radius: 8px;
  font-size: 1.1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.btn-restart:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(74, 222, 128, 0.4);
}

.btn-restart:active {
  transform: scale(0.95);
}

/* Results Screen Styles */
.results-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  animation: fadeIn 0.3s ease;
}

.results-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 20px;
  padding: clamp(20px, 5vw, 40px);
  max-width: 500px;
  width: 90%;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  animation: slideUp 0.4s ease;
  color: white;
}

.results-header {
  text-align: center;
  margin-bottom: 30px;
}

.results-header i {
  font-size: clamp(2.5rem, 8vw, 4rem);
  color: #ffd700;
  display: block;
  margin-bottom: 15px;
  animation: bounce 0.6s ease;
}

.results-header h1 {
  font-size: clamp(1.8rem, 5vw, 2.5rem);
  margin: 0;
  color: white;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
}

.congratulations {
  text-align: center;
  font-size: clamp(1rem, 3vw, 1.3rem);
  margin-bottom: 25px;
  font-weight: 600;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: clamp(15px, 3vw, 20px);
  margin-bottom: 25px;
}

.stat-box {
  background: rgba(255, 255, 255, 0.15);
  border-radius: 12px;
  padding: clamp(12px, 2vw, 18px);
  text-align: center;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  transition: all 0.3s ease;
}

.stat-box:hover {
  background: rgba(255, 255, 255, 0.25);
  transform: translateY(-4px);
}

.stat-icon {
  display: block;
  font-size: clamp(1.5rem, 4vw, 2rem);
  margin-bottom: 8px;
}

.stat-label {
  display: block;
  font-size: clamp(0.75rem, 2vw, 0.9rem);
  color: rgba(255, 255, 255, 0.8);
  margin-bottom: 5px;
  text-transform: uppercase;
  font-weight: 600;
}

.stat-value {
  display: block;
  font-size: clamp(1.5rem, 4vw, 2rem);
  font-weight: 700;
  color: #ffd700;
}

.performance-message {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: clamp(12px, 2vw, 18px);
  margin-bottom: 25px;
  text-align: center;
  border-left: 4px solid #ffd700;
}

.performance-message p {
  margin: 0;
  font-size: clamp(0.9rem, 2.5vw, 1.1rem);
  line-height: 1.5;
}

.results-footer {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: clamp(10px, 2vw, 15px);
}

.btn-again,
.btn-finish {
  padding: clamp(12px, 2vw, 16px) clamp(16px, 3vw, 24px);
  border: none;
  border-radius: 10px;
  cursor: pointer;
  font-weight: 600;
  font-size: clamp(0.9rem, 2vw, 1rem);
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.btn-again {
  background: white;
  color: #667eea;
}

.btn-again:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(255, 255, 255, 0.3);
}

.btn-finish {
  background: rgba(255, 255, 255, 0.2);
  color: white;
  border: 2px solid white;
}

.btn-finish:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: translateY(-2px);
}

.btn-again:active,
.btn-finish:active {
  transform: scale(0.95);
}

@keyframes bounce {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-10px);
  }
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>