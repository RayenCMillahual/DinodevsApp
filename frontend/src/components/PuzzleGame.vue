<template>
  <div class="puzzle-game">
    <!-- Header -->
    <div class="puzzle-header">
      <div class="header-info">
        <span class="timer" :class="{ 'timer-critical': timeRemaining <= 10 }">
          <i class="fas fa-hourglass-end"></i> {{ formatTime(timeRemaining) }}
        </span>
        <span class="level">Nivel {{ currentLevel }}</span>
      </div>
      <div class="progress-bar">
        <div class="progress-fill" :style="{ width: `${(matchedPairs / totalPairs) * 100}%` }"></div>
      </div>
    </div>

    <!-- Game Over Modal -->
    <div v-if="gameOver" class="game-over-modal">
      <div class="modal-content">
        <i class="fas fa-trophy"></i>
        <h2>¡Completado!</h2>
        <p>Nivel {{ currentLevel }} completado en {{ formatTime(60 - timeRemaining) }}</p>
        <button v-if="currentLevel < 3" @click="nextLevel" class="btn-next-level">
          Siguiente Nivel <i class="fas fa-arrow-right"></i>
        </button>
        <button v-else @click="finishGame" class="btn-finish">
          Terminar Juego <i class="fas fa-flag-checkered"></i>
        </button>
        <button @click="restartLevel" class="btn-restart">
          Reintentar <i class="fas fa-redo"></i>
        </button>
      </div>
    </div>

    <!-- Game Board -->
    <div v-if="!gameOver" class="puzzle-board">
      <div
        v-for="(piece, index) in puzzlePieces"
        :key="index"
        class="puzzle-piece"
        :class="{ 'matched': piece.matched }"
        @click="selectPiece(piece)"
      >
        <div class="piece-inner">
          <div class="piece-number">{{ piece.number }}</div>
          <div class="piece-icon">{{ piece.icon }}</div>
        </div>
      </div>
    </div>

    <!-- Info Text -->
    <div v-if="!gameOver" class="game-info">
      <p>{{ infoText }}</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onBeforeUnmount } from 'vue'

const emit = defineEmits(['gameFinished'])

const currentLevel = ref(1)
const matchedPairs = ref(0)
const totalPairs = ref(3)
const timeRemaining = ref(60)
const gameOver = ref(false)
const selectedPieces = ref([])
const timerInterval = ref(null)

const puzzlePieces = ref(generatePuzzle(1))

function generatePuzzle(level) {
  const pairsCount = 2 + level
  const pieces = []

  for (let i = 1; i <= pairsCount; i++) {
    pieces.push(
      { id: i * 2 - 1, number: i, icon: '🦕', matched: false },
      { id: i * 2, number: i, icon: '🦖', matched: false }
    )
  }

  return pieces.sort(() => Math.random() - 0.5)
}

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`
}

function selectPiece(piece) {
  if (piece.matched || selectedPieces.value.includes(piece)) return

  selectedPieces.value.push(piece)

  if (selectedPieces.value.length === 2) {
    const [first, second] = selectedPieces.value

    if (first.number === second.number) {
      first.matched = true
      second.matched = true
      matchedPairs.value++

      if (matchedPairs.value === totalPairs.value) {
        finalizarNivel()
      }
    }

    setTimeout(() => {
      selectedPieces.value = []
    }, 800)
  }
}

function finalizarNivel() {
  gameOver.value = true
  clearInterval(timerInterval.value)
}

function nextLevel() {
  currentLevel.value++
  totalPairs.value = 2 + currentLevel.value
  matchedPairs.value = 0
  timeRemaining.value = 60
  gameOver.value = false
  selectedPieces.value = []
  puzzlePieces.value = generatePuzzle(currentLevel.value)
  startTimer()
}

function restartLevel() {
  matchedPairs.value = 0
  timeRemaining.value = 60
  gameOver.value = false
  selectedPieces.value = []
  puzzlePieces.value = generatePuzzle(currentLevel.value)
  startTimer()
}

function finishGame() {
  emit('gameFinished', {
    level: currentLevel.value,
    score: currentLevel.value * 100,
    time: 60 - timeRemaining.value
  })
}

function startTimer() {
  timerInterval.value = setInterval(() => {
    timeRemaining.value--
    if (timeRemaining.value <= 0) {
      clearInterval(timerInterval.value)
      gameOver.value = true
    }
  }, 1000)
}

const infoText = computed(() => {
  if (matchedPairs.value === 0) return '¡Haz clic en las piezas para encontrar pares!'
  if (matchedPairs.value === totalPairs.value) return '¡Nivel completado!'
  return `${totalPairs.value - matchedPairs.value} pares faltantes`
})

onBeforeUnmount(() => {
  clearInterval(timerInterval.value)
})

// Iniciar el juego
startTimer()
</script>

<style scoped>
.puzzle-game {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: clamp(1.5rem, 4vw, 2.5rem);
  border-radius: 16px;
  color: white;
  font-family: 'Raleway', sans-serif;
  min-height: 500px;
  display: flex;
  flex-direction: column;
  position: relative;
}

.puzzle-header {
  margin-bottom: 2rem;
}

.header-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
  font-size: clamp(0.9rem, 2.5vw, 1.1rem);
}

.timer {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  transition: all 0.3s ease;
}

.timer-critical {
  background: rgba(255, 107, 107, 0.3);
  color: #ff6b6b;
  animation: pulse 0.6s infinite;
}

@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.05); }
}

.level {
  padding: 0.5rem 1rem;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  font-weight: 600;
}

.progress-bar {
  width: 100%;
  height: 10px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 10px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #4ade80, #22c55e);
  transition: width 0.4s ease;
}

.puzzle-board {
  flex: 1;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(clamp(60px, 15vw, 120px), 1fr));
  gap: clamp(0.75rem, 2vw, 1.5rem);
  align-content: center;
  align-items: center;
  justify-items: center;
  margin: 2rem 0;
}

.puzzle-piece {
  width: clamp(60px, 15vw, 120px);
  height: clamp(60px, 15vw, 120px);
  background: rgba(255, 255, 255, 0.1);
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 12px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.puzzle-piece:hover:not(.matched) {
  transform: translateY(-5px);
  background: rgba(255, 255, 255, 0.2);
  border-color: rgba(255, 255, 255, 0.5);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2);
}

.puzzle-piece.matched {
  background: linear-gradient(135deg, #4ade80, #22c55e);
  border-color: #4ade80;
  box-shadow: 0 0 15px rgba(74, 222, 128, 0.4);
}

.piece-inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.25rem;
}

.piece-number {
  font-size: clamp(0.9rem, 2.5vw, 1.2rem);
  font-weight: 700;
  color: rgba(255, 255, 255, 0.8);
}

.piece-icon {
  font-size: clamp(1.5rem, 4vw, 2.5rem);
}

.game-info {
  text-align: center;
  font-size: clamp(0.9rem, 2.5vw, 1.1rem);
  color: rgba(255, 255, 255, 0.8);
  font-weight: 500;
  animation: fadeIn 0.4s ease;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.game-over-modal {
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

.modal-content {
  background: linear-gradient(135deg, #667eea, #764ba2);
  padding: clamp(2rem, 5vw, 3rem);
  border-radius: 20px;
  text-align: center;
  max-width: 400px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  animation: slideUp 0.4s ease;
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

.modal-content i {
  font-size: clamp(2.5rem, 8vw, 4rem);
  color: #fbbf24;
  margin-bottom: 1rem;
  animation: bounce 0.6s ease;
}

@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-15px); }
}

.modal-content h2 {
  font-size: clamp(1.5rem, 4vw, 2.2rem);
  margin-bottom: 1rem;
}

.modal-content p {
  font-size: clamp(0.9rem, 2.5vw, 1.1rem);
  margin-bottom: 1.5rem;
  color: rgba(255, 255, 255, 0.8);
}

.btn-next-level,
.btn-finish,
.btn-restart {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: clamp(0.75rem, 2vw, 1rem);
  border: none;
  border-radius: 10px;
  font-size: clamp(0.9rem, 2.5vw, 1rem);
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  width: 100%;
  margin-bottom: 0.75rem;
}

.btn-next-level,
.btn-finish {
  background: linear-gradient(135deg, #4ade80, #22c55e);
  color: #0f0f0f;
}

.btn-restart {
  background: rgba(255, 255, 255, 0.1);
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.3);
}

.btn-next-level:hover,
.btn-finish:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 20px rgba(74, 222, 128, 0.4);
}

.btn-restart:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: translateY(-3px);
}

@media (max-width: 768px) {
  .puzzle-game {
    padding: 1rem;
    min-height: 400px;
  }

  .puzzle-board {
    gap: 0.75rem;
    margin: 1.5rem 0;
  }
}

@media (max-width: 480px) {
  .puzzle-game {
    padding: 0.75rem;
    min-height: 350px;
  }

  .puzzle-board {
    gap: 0.5rem;
    margin: 1rem 0;
  }

  .header-info {
    flex-direction: column;
    gap: 0.5rem;
  }

  .puzzle-piece {
    border-radius: 10px;
  }
}

@media (max-width: 320px) {
  .puzzle-game {
    padding: 0.5rem;
  }

  .puzzle-board {
    gap: 0.35rem;
    margin: 0.75rem 0;
  }

  .puzzle-piece {
    border-radius: 8px;
  }

  .header-info {
    font-size: 0.8rem;
  }
}
</style>
