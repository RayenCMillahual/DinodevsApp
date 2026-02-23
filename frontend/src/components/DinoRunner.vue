<template>
  <div class="dino-runner">
    <!-- Game Stats -->
    <div class="game-stats">
      <div class="stat-item">
        <span class="stat-label">Puntuación</span>
        <span class="stat-value">{{ score }}</span>
      </div>
      <div class="stat-item">
        <span class="stat-label">Velocidad</span>
        <span class="stat-value">{{ gameSpeed }}x</span>
      </div>
      <div class="stat-item">
        <span class="stat-label">Obstáculos Evitados</span>
        <span class="stat-value">{{ obstaclesAvoided }}</span>
      </div>
    </div>

    <!-- Game Over Modal -->
    <div v-if="gameOver" class="game-over-modal">
      <div class="modal-content">
        <i class="fas fa-skull"></i>
        <h2>¡Game Over!</h2>
        <div class="final-stats">
          <div class="stat">
            <span>Puntuación Final</span>
            <span class="value">{{ score }}</span>
          </div>
          <div class="stat">
            <span>Obstáculos Evitados</span>
            <span class="value">{{ obstaclesAvoided }}</span>
          </div>
          <div class="stat">
            <span>Distancia</span>
            <span class="value">{{ distance }}m</span>
          </div>
        </div>
        <button @click="restartGame" class="btn-restart">
          <i class="fas fa-redo"></i> Jugar de Nuevo
        </button>
      </div>
    </div>

    <!-- Game Board -->
    <div v-if="!gameOver" class="game-board" @keydown="handleKeyPress">
      <!-- Dino Player -->
      <div class="dino-player" :style="{ top: playerY + '%' }">
        <div class="dino-body">🦖</div>
      </div>

      <!-- Obstacles -->
      <div
        v-for="(obstacle, index) in obstacles"
        :key="index"
        class="obstacle"
        :style="{ right: obstacle.x + '%', top: obstacle.y + '%' }"
      >
        <i :class="obstacle.icon"></i>
      </div>

      <!-- Background -->
      <div class="game-background">
        <div class="cloud cloud-1"></div>
        <div class="cloud cloud-2"></div>
        <div class="cloud cloud-3"></div>
      </div>
    </div>

    <!-- Instructions -->
    <div v-if="!gameStarted && !gameOver" class="instructions">
      <p>Usa <strong>ARRIBA</strong> y <strong>ABAJO</strong> para moverte</p>
      <p>¡Evita los obstáculos!</p>
      <button @click="startGame" class="btn-start">
        <i class="fas fa-play"></i> Comenzar
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, onBeforeUnmount } from 'vue'

const emit = defineEmits(['gameFinished'])

const gameStarted = ref(false)
const gameOver = ref(false)
const playerY = ref(50)
const score = ref(0)
const gameSpeed = ref(1)
const obstaclesAvoided = ref(0)
const distance = ref(0)
const obstacles = ref([])
const gameLoopInterval = ref(null)
const spawnInterval = ref(null)

const playerSize = 8
const moveStep = 5
const minY = 10
const maxY = 80

function startGame() {
  gameStarted.value = true
  gameLoopInterval.value = setInterval(gameLoop, 30)
  spawnInterval.value = setInterval(spawnObstacle, Math.max(800, 1500 - gameSpeed.value * 200))
}

function gameLoop() {
  if (!gameStarted.value || gameOver.value) return

  // Update distance and score
  distance.value += gameSpeed.value * 0.5
  score.value = Math.floor(distance.value * 10)

  // Move obstacles
  obstacles.value.forEach((obstacle, index) => {
    obstacle.x += gameSpeed.value * 2

    // Check collision
    if (
      obstacle.x < 15 &&
      obstacle.x > 5 &&
      Math.abs(obstacle.y - playerY.value) < 12
    ) {
      endGame()
    }

    // Remove off-screen obstacles
    if (obstacle.x > 100) {
      obstacles.value.splice(index, 1)
      obstaclesAvoided.value++

      // Increase difficulty
      if (obstaclesAvoided.value % 5 === 0) {
        gameSpeed.value = Math.min(gameSpeed.value + 0.2, 3)
      }
    }
  })
}

function spawnObstacle() {
  const randomY = minY + Math.random() * (maxY - minY)
  const icons = ['🌋', '🪨', '💥']
  const randomIcon = icons[Math.floor(Math.random() * icons.length)]

  obstacles.value.push({
    x: 100,
    y: randomY,
    icon: randomIcon
  })
}

function handleKeyPress(event) {
  if (event.key === 'ArrowUp' || event.key === 'w' || event.key === 'W') {
    playerY.value = Math.max(minY, playerY.value - moveStep)
    event.preventDefault()
  } else if (event.key === 'ArrowDown' || event.key === 's' || event.key === 'S') {
    playerY.value = Math.min(maxY, playerY.value + moveStep)
    event.preventDefault()
  }
}

function endGame() {
  gameOver.value = true
  clearInterval(gameLoopInterval.value)
  clearInterval(spawnInterval.value)

  emit('gameFinished', {
    score: score.value,
    obstaclesAvoided: obstaclesAvoided.value,
    distance: distance.value.toFixed(1)
  })
}

function restartGame() {
  gameStarted.value = false
  gameOver.value = false
  playerY.value = 50
  score.value = 0
  gameSpeed.value = 1
  obstaclesAvoided.value = 0
  distance.value = 0
  obstacles.value = []
  clearInterval(gameLoopInterval.value)
  clearInterval(spawnInterval.value)
}

onBeforeUnmount(() => {
  clearInterval(gameLoopInterval.value)
  clearInterval(spawnInterval.value)
})

onMounted(() => {
  window.addEventListener('keydown', handleKeyPress)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyPress)
  clearInterval(gameLoopInterval.value)
  clearInterval(spawnInterval.value)
})
</script>

<style scoped>
.dino-runner {
  background: linear-gradient(180deg, #87ceeb 0%, #e0f6ff 100%);
  padding: clamp(1rem, 3vw, 1.5rem);
  border-radius: 16px;
  color: #333;
  font-family: 'Raleway', sans-serif;
  min-height: 500px;
  display: flex;
  flex-direction: column;
  position: relative;
  overflow: hidden;
}

.game-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: clamp(0.75rem, 2vw, 1.5rem);
  margin-bottom: 1rem;
  z-index: 10;
}

.stat-item {
  background: rgba(255, 255, 255, 0.7);
  padding: clamp(0.75rem, 2vw, 1rem);
  border-radius: 10px;
  text-align: center;
  border: 2px solid rgba(0, 0, 0, 0.1);
  backdrop-filter: blur(10px);
}

.stat-label {
  display: block;
  font-size: clamp(0.7rem, 2vw, 0.85rem);
  color: #666;
  font-weight: 500;
  margin-bottom: 0.25rem;
}

.stat-value {
  display: block;
  font-size: clamp(1.2rem, 4vw, 1.8rem);
  font-weight: 700;
  color: #ff6b6b;
}

.game-board {
  flex: 1;
  background: linear-gradient(180deg, #87ceeb 0%, #c8e6f5 100%);
  position: relative;
  border-radius: 12px;
  border: 2px solid rgba(0, 0, 0, 0.1);
  overflow: hidden;
  min-height: 300px;
}

.game-background {
  position: absolute;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.cloud {
  position: absolute;
  color: white;
  font-size: 2rem;
  opacity: 0.6;
  animation: float 20s infinite linear;
}

.cloud-1 {
  top: 10%;
  left: 0%;
  animation-delay: 0s;
}

.cloud-2 {
  top: 30%;
  left: 0%;
  animation-delay: -5s;
}

.cloud-3 {
  top: 50%;
  left: 0%;
  animation-delay: -10s;
}

@keyframes float {
  from { transform: translateX(-10vw); }
  to { transform: translateX(110vw); }
}

.dino-player {
  position: absolute;
  left: 10%;
  width: clamp(40px, 10vw, 80px);
  height: clamp(40px, 10vw, 80px);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: top 0.1s ease;
  z-index: 20;
}

.dino-body {
  font-size: clamp(2rem, 8vw, 4rem);
  animation: run 0.6s steps(4) infinite;
}

@keyframes run {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-5px); }
}

.obstacle {
  position: absolute;
  width: clamp(35px, 8vw, 70px);
  height: clamp(35px, 8vw, 70px);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: clamp(1.5rem, 6vw, 3rem);
  animation: slideIn 0.3s ease;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: scale(0.5);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

.instructions {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
  z-index: 30;
  background: rgba(255, 255, 255, 0.95);
  padding: clamp(2rem, 5vw, 3rem);
  border-radius: 16px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
}

.instructions p {
  font-size: clamp(0.9rem, 2.5vw, 1.1rem);
  margin: clamp(0.5rem, 1vw, 1rem) 0;
  color: #333;
}

.btn-start {
  margin-top: clamp(1rem, 2vw, 1.5rem);
  padding: clamp(0.75rem, 2vw, 1rem);
  background: linear-gradient(135deg, #ff6b6b, #ff5252);
  border: none;
  color: white;
  border-radius: 10px;
  font-size: clamp(0.9rem, 2.5vw, 1.1rem);
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.btn-start:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 20px rgba(255, 107, 107, 0.4);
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
  background: linear-gradient(135deg, #ff6b6b, #ff8787);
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

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.modal-content i {
  font-size: clamp(2.5rem, 8vw, 4rem);
  color: white;
  margin-bottom: 1rem;
  animation: shake 0.6s ease;
}

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-10px); }
  75% { transform: translateX(10px); }
}

.modal-content h2 {
  font-size: clamp(1.5rem, 4vw, 2.2rem);
  color: white;
  margin-bottom: 1.5rem;
}

.final-stats {
  background: rgba(255, 255, 255, 0.15);
  padding: clamp(1rem, 2vw, 1.5rem);
  border-radius: 12px;
  margin-bottom: 1.5rem;
}

.stat {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: clamp(0.5rem, 1vw, 0.75rem) 0;
  color: white;
  font-size: clamp(0.85rem, 2.5vw, 1rem);
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
}

.stat:last-child {
  border-bottom: none;
}

.stat .value {
  font-weight: 700;
  font-size: clamp(1rem, 3vw, 1.3rem);
}

.btn-restart {
  padding: clamp(0.75rem, 2vw, 1rem);
  background: rgba(255, 255, 255, 0.2);
  border: 2px solid white;
  color: white;
  border-radius: 10px;
  font-size: clamp(0.9rem, 2.5vw, 1rem);
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.btn-restart:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: translateY(-3px);
}

@media (max-width: 768px) {
  .dino-runner {
    min-height: 400px;
  }

  .game-stats {
    gap: 0.5rem;
    margin-bottom: 0.75rem;
  }

  .game-board {
    min-height: 250px;
  }
}

@media (max-width: 480px) {
  .dino-runner {
    padding: 0.75rem;
    min-height: 350px;
  }

  .game-stats {
    grid-template-columns: 1fr;
    gap: 0.5rem;
  }

  .game-board {
    min-height: 200px;
  }

  .instructions {
    width: 90%;
    padding: 1.5rem 1rem;
  }

  .instructions p {
    margin: 0.5rem 0;
  }
}

@media (max-width: 320px) {
  .dino-runner {
    padding: 0.5rem;
  }

  .game-stats {
    gap: 0.35rem;
  }

  .game-board {
    min-height: 180px;
  }

  .instructions {
    width: 85%;
    padding: 1rem;
  }

  .instructions p {
    font-size: 0.75rem;
    margin: 0.35rem 0;
  }

  .stat-label {
    font-size: 0.6rem;
  }

  .stat-value {
    font-size: 1.1rem;
  }
}
</style>
