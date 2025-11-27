<template>
  <div class="puzzle-game">
    <!-- Difficulty Selection State -->
    <div v-if="gameState === 'selecting'" class="difficulty-selection">
      <h2>Elige la Dificultad del Puzzle</h2>
      <p>{{ dinoName }}</p>

      <div class="difficulty-grid">
        <button
          @click="startGame('easy')"
          class="difficulty-btn easy"
        >
          <i class="fas fa-star"></i>
          <span class="label">Fácil</span>
          <span class="info">9 Piezas</span>
        </button>

        <button
          @click="startGame('normal')"
          class="difficulty-btn normal"
        >
          <i class="fas fa-star-and-a-half"></i>
          <span class="label">Normal</span>
          <span class="info">16 Piezas</span>
        </button>

        <button
          @click="startGame('hard')"
          class="difficulty-btn hard"
        >
          <i class="fas fa-star"></i>
          <span class="label">Difícil</span>
          <span class="info">25 Piezas</span>
        </button>
      </div>
    </div>

    <!-- Playing State -->
    <div v-if="gameState === 'playing'" class="puzzle-container">
      <!-- Game Header -->
      <div class="puzzle-header">
        <div class="header-info">
          <h3>{{ dinoName }}</h3>
          <p>Dificultad: {{ difficultyLabel }}</p>
        </div>

        <div class="header-stats">
          <div class="stat">
            <i class="fas fa-cube"></i>
            <span>{{ placedPieces }}/{{ totalPieces }}</span>
          </div>
          <div class="stat">
            <i class="fas fa-arrows-alt"></i>
            <span>{{ movements }}</span>
          </div>
          <div class="stat">
            <i class="fas fa-hourglass-end"></i>
            <span>{{ formatTime(timeElapsed) }}</span>
          </div>
        </div>
      </div>

      <!-- Game Board -->
      <div class="puzzle-board-wrapper">
        <!-- Target board (completed puzzle goes here) -->
        <div class="target-board">
          <h4>Puzzle Completo</h4>
          <div class="target-image" :style="{ gridTemplateColumns: `repeat(${gridSize}, 1fr)` }">
            <div
              v-for="(piece, index) in placedPuzzle"
              :key="`target-${index}`"
              class="puzzle-slot"
            >
              <img v-if="piece" :src="piece.image" :alt="piece.name" />
            </div>
          </div>
        </div>

        <!-- Pieces to drag -->
        <div class="pieces-board">
          <h4>Piezas</h4>
          <div class="pieces-container" :style="{ gridTemplateColumns: `repeat(auto-fit, minmax(80px, 1fr))` }">
            <div
              v-for="(piece, index) in availablePieces"
              :key="`piece-${index}`"
              class="draggable-piece"
              draggable="true"
              @dragstart="onDragStart(piece, index)"
              @dragend="onDragEnd"
            >
              <img :src="piece.image" :alt="`Piece ${index}`" />
            </div>
          </div>
        </div>
      </div>

      <!-- Buttons -->
      <div class="puzzle-buttons">
        <button @click="useHint" :disabled="!canUseHint" class="btn-hint">
          <i class="fas fa-lightbulb"></i> Pista ({{ hintsLeft }})
        </button>
        <button @click="resetPuzzle" class="btn-reset">
          <i class="fas fa-redo"></i> Reiniciar
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import dinosaurios from '@/data/dinosaurios.json'

const emit = defineEmits(['game-started', 'puzzle-progress', 'game-finished'])

// State
const gameState = ref('selecting') // selecting, playing, finished
const difficulty = ref('normal')
const selectedDino = ref(null)
const placedPuzzle = ref([])
const availablePieces = ref([])
const movements = ref(0)
const timeElapsed = ref(0)
const timeInterval = ref(null)
const draggedPiece = ref(null)
const hintsUsed = ref(0)
const maxHints = 3

// Computed
const dinoName = computed(() => selectedDino.value?.nombreComun || 'Dinosaurio')
const totalPieces = computed(() => {
  if (difficulty.value === 'easy') return 9
  if (difficulty.value === 'normal') return 16
  return 25
})
const gridSize = computed(() => {
  if (difficulty.value === 'easy') return 3
  if (difficulty.value === 'normal') return 4
  return 5
})
const placedPieces = computed(() => placedPuzzle.value.filter(p => p !== null).length)
const difficultyLabel = computed(() => {
  const labels = { easy: 'Fácil', normal: 'Normal', hard: 'Difícil' }
  return labels[difficulty.value]
})
const canUseHint = computed(() => hintsUsed.value < maxHints && placedPieces.value < totalPieces.value)
const hintsLeft = computed(() => maxHints - hintsUsed.value)

// Methods
function formatTime(seconds) {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`
}

function selectRandomDino() {
  selectedDino.value = dinosaurios[Math.floor(Math.random() * dinosaurios.length)]
}

function generatePuzzlePieces() {
  const pieces = []
  for (let i = 0; i < totalPieces.value; i++) {
    pieces.push({
      id: i,
      name: `Piece ${i}`,
      image: selectedDino.value.image,
      position: i
    })
  }
  return shuffleArray(pieces)
}

function shuffleArray(array) {
  const shuffled = [...array]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

function startGame(selectedDifficulty) {
  difficulty.value = selectedDifficulty
  placedPuzzle.value = new Array(totalPieces.value).fill(null)
  availablePieces.value = generatePuzzlePieces()
  movements.value = 0
  timeElapsed.value = 0
  hintsUsed.value = 0
  gameState.value = 'playing'

  startTimer()
  emit('game-started')
}

function startTimer() {
  timeInterval.value = setInterval(() => {
    timeElapsed.value++
  }, 1000)
}

function onDragStart(piece, index) {
  draggedPiece.value = { piece, index }
}

function onDragEnd() {
  draggedPiece.value = null
}

function placePuzzlePiece(slotIndex) {
  if (!draggedPiece.value || placedPuzzle.value[slotIndex] !== null) return

  const { piece, index } = draggedPiece.value
  placedPuzzle.value[slotIndex] = piece
  availablePieces.value.splice(index, 1)
  movements.value++

  emit('puzzle-progress', { placed: placedPieces.value, total: totalPieces.value })

  if (placedPieces.value === totalPieces.value) {
    finishGame()
  }
}

function useHint() {
  if (!canUseHint.value) return

  // Find first empty slot and place a piece there
  const emptyIndex = placedPuzzle.value.findIndex(p => p === null)
  if (emptyIndex !== -1 && availablePieces.value.length > 0) {
    const piece = availablePieces.value[0]
    placedPuzzle.value[emptyIndex] = piece
    availablePieces.value.shift()
    hintsUsed.value++
    movements.value++

    emit('puzzle-progress', { placed: placedPieces.value, total: totalPieces.value })

    if (placedPieces.value === totalPieces.value) {
      finishGame()
    }
  }
}

function resetPuzzle() {
  placedPuzzle.value = new Array(totalPieces.value).fill(null)
  availablePieces.value = generatePuzzlePieces()
  movements.value = 0
  timeElapsed.value = 0
  hintsUsed.value = 0
}

function finishGame() {
  clearInterval(timeInterval.value)
  gameState.value = 'finished'

  const score = calculateScore()
  emit('game-finished', {
    score: score,
    movements: movements.value,
    difficulty: difficulty.value,
    time: timeElapsed.value,
    usedHint: hintsUsed.value > 0
  })
}

function calculateScore() {
  const baseScoringMap = { easy: 500, normal: 1000, hard: 1500 }
  const baseScore = baseScoringMap[difficulty.value]
  const difficultyMultiplier = totalPieces.value / 9
  const movementPenalty = movements.value * 2
  const assistanceBonus = hintsUsed.value === 0 ? 250 : 0

  return Math.max(0, Math.round(baseScore * difficultyMultiplier - movementPenalty + assistanceBonus))
}

onMounted(() => {
  selectRandomDino()
})

onUnmounted(() => {
  clearInterval(timeInterval.value)
})
</script>

<style scoped>
.puzzle-game {
  width: 100%;
  min-height: 100vh;
  background-color: #2e4d3d;
  color: #f0ead2;
  padding: 20px;
  box-sizing: border-box;
  font-family: 'Raleway', sans-serif;
}

/* Difficulty Selection */
.difficulty-selection {
  max-width: 800px;
  margin: 60px auto;
  text-align: center;
}

.difficulty-selection h2 {
  font-size: 2.5rem;
  color: #d4c9a1;
  margin-bottom: 10px;
}

.difficulty-selection p {
  font-size: 1.5rem;
  color: #bba76d;
  margin-bottom: 40px;
}

.difficulty-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 20px;
  max-width: 600px;
  margin: 0 auto;
}

.difficulty-btn {
  padding: 30px 20px;
  background: linear-gradient(135deg, #3c6652, #4a7a5b);
  border: 2px solid #4ade80;
  border-radius: 15px;
  color: #f0ead2;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  transition: all 0.3s ease;
  font-family: 'Raleway', sans-serif;
}

.difficulty-btn i {
  font-size: 2.5rem;
  color: #fbbf24;
}

.difficulty-btn .label {
  font-size: 1.3rem;
  font-weight: 600;
}

.difficulty-btn .info {
  font-size: 0.9rem;
  color: #bba76d;
}

.difficulty-btn:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 30px rgba(74, 222, 128, 0.3);
  border-color: #22c55e;
}

.difficulty-btn:active {
  transform: translateY(-2px);
}

/* Puzzle Container */
.puzzle-container {
  max-width: 1000px;
  margin: 0 auto;
}

.puzzle-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: linear-gradient(135deg, #3c6652, #4a7a5b);
  padding: 20px;
  border-radius: 12px;
  margin-bottom: 25px;
}

.header-info h3 {
  margin: 0;
  font-size: 1.8rem;
  color: #d4c9a1;
}

.header-info p {
  margin: 5px 0 0 0;
  font-size: 1rem;
  color: #bba76d;
}

.header-stats {
  display: flex;
  gap: 20px;
}

.stat {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 1.1rem;
  font-weight: 600;
  color: #4ade80;
}

.stat i {
  font-size: 1.3rem;
}

/* Puzzle Board */
.puzzle-board-wrapper {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 25px;
  margin-bottom: 30px;
}

.target-board,
.pieces-board {
  background: linear-gradient(135deg, #3c6652, #4a7a5b);
  padding: 20px;
  border-radius: 12px;
  border: 2px solid #4ade80;
}

.target-board h4,
.pieces-board h4 {
  margin-top: 0;
  margin-bottom: 15px;
  color: #d4c9a1;
  font-size: 1.2rem;
}

.target-image {
  display: grid;
  gap: 8px;
  background-color: rgba(0, 0, 0, 0.2);
  padding: 10px;
  border-radius: 8px;
  min-height: 300px;
}

.puzzle-slot {
  aspect-ratio: 1;
  background-color: rgba(74, 222, 128, 0.1);
  border: 2px dashed #4ade80;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s ease;
}

.puzzle-slot:hover {
  background-color: rgba(74, 222, 128, 0.2);
  border-color: #22c55e;
}

.puzzle-slot img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.pieces-container {
  display: grid;
  gap: 12px;
}

.draggable-piece {
  aspect-ratio: 1;
  background-color: rgba(74, 222, 128, 0.15);
  border: 2px solid #4ade80;
  border-radius: 8px;
  cursor: grab;
  overflow: hidden;
  transition: all 0.3s ease;
}

.draggable-piece:hover {
  transform: scale(1.05);
  border-color: #22c55e;
  box-shadow: 0 4px 12px rgba(74, 222, 128, 0.3);
}

.draggable-piece:active {
  cursor: grabbing;
}

.draggable-piece img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* Puzzle Buttons */
.puzzle-buttons {
  display: flex;
  gap: 15px;
  justify-content: center;
  flex-wrap: wrap;
}

.btn-hint,
.btn-reset {
  padding: 12px 24px;
  background: linear-gradient(135deg, #4ade80, #22c55e);
  color: #172c10;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 8px;
}

.btn-hint:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(74, 222, 128, 0.3);
}

.btn-hint:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-reset {
  background: linear-gradient(135deg, #3c6652, #4a7a5b);
  border: 2px solid #4ade80;
  color: #4ade80;
}

.btn-reset:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(74, 222, 128, 0.3);
}

/* Responsive */
@media (max-width: 1024px) {
  .puzzle-board-wrapper {
    grid-template-columns: 1fr;
  }

  .puzzle-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 15px;
  }

  .header-stats {
    width: 100%;
    justify-content: space-between;
  }
}

@media (max-width: 768px) {
  .puzzle-game {
    padding: 15px;
  }

  .difficulty-grid {
    grid-template-columns: 1fr;
  }

  .target-image {
    min-height: 200px;
  }

  .header-info h3 {
    font-size: 1.5rem;
  }

  .stat {
    font-size: 0.95rem;
  }
}

@media (max-width: 480px) {
  .puzzle-game {
    padding: 10px;
  }

  .difficulty-selection h2 {
    font-size: 1.8rem;
  }

  .puzzle-header {
    padding: 15px;
  }

  .header-info h3 {
    font-size: 1.3rem;
  }

  .btn-hint,
  .btn-reset {
    padding: 10px 16px;
    font-size: 0.9rem;
  }
}
</style>
