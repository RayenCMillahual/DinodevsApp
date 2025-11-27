<template>
  <div class="race-game">
    <!-- Difficulty Selection State -->
    <div v-if="gameState === 'selecting'" class="difficulty-selection">
      <h2>¿Contra cuántos dinosaurios quieres correr?</h2>
      <p>¡Elige tus competidores!</p>

      <div class="difficulty-grid">
        <button @click="startRace(2)" class="difficulty-btn">
          <i class="fas fa-users"></i>
          <span class="label">2 Competidores</span>
          <span class="info">Fácil</span>
        </button>

        <button @click="startRace(3)" class="difficulty-btn">
          <i class="fas fa-users"></i>
          <span class="label">3 Competidores</span>
          <span class="info">Normal</span>
        </button>

        <button @click="startRace(4)" class="difficulty-btn">
          <i class="fas fa-users"></i>
          <span class="label">4 Competidores</span>
          <span class="info">Difícil</span>
        </button>
      </div>
    </div>

    <!-- Starting Countdown -->
    <div v-if="gameState === 'starting'" class="countdown-section">
      <h2>¡Prepárate!</h2>
      <div class="countdown">
        {{ countdown }}
      </div>
    </div>

    <!-- Racing State -->
    <div v-if="gameState === 'racing'" class="race-container">
      <!-- Header -->
      <div class="race-header">
        <h3>Carrera de Dinosaurios</h3>
        <div class="race-timer">
          <i class="fas fa-stopwatch"></i>
          <span>{{ timeRemaining }}s</span>
        </div>
      </div>

      <!-- Racers -->
      <div class="racers-section">
        <div
          v-for="(racer, index) in racers"
          :key="index"
          :class="['racer', { 'player': index === 0 }]"
        >
          <div class="racer-info">
            <span class="racer-name">{{ racer.name }}</span>
            <span class="racer-position">{{ Math.round(racer.position) }}/100m</span>
          </div>

          <div class="racer-track">
            <div class="progress-bar">
              <div class="progress-fill" :style="{ width: racer.position + '%' }"></div>
              <div class="racer-icon" :style="{ left: racer.position + '%' }">
                <i class="fas fa-dinosaur"></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Click Button for Player -->
      <div class="click-section">
        <button @click="playerClick" class="click-btn" :disabled="timeRemaining <= 0">
          <i class="fas fa-hand-paper"></i>
          ¡HALAAA! ({{ clickCount }})
        </button>
        <p class="click-info">¡Haz clic rápido para que tu dinosaurio corra más rápido!</p>
      </div>
    </div>

    <!-- Finish State -->
    <div v-if="gameState === 'finished'" class="finish-section">
      <div v-if="winner" class="victory">
        <i class="fas fa-trophy"></i>
        <h2>¡GANASTE!</h2>
        <p>{{ playerRacer.name }} cruzó la meta primero</p>
      </div>
      <div v-else class="defeat">
        <i class="fas fa-sad-tear"></i>
        <h2>¡Casi lo logras!</h2>
        <p>{{ playerRacer.name }} quedó en posición {{ playerPosition }}</p>
      </div>

      <div class="final-stats">
        <div class="stat">
          <span>Clics:</span>
          <strong>{{ clickCount }}</strong>
        </div>
        <div class="stat">
          <span>Tiempo:</span>
          <strong>{{ 30 - timeRemaining }}s</strong>
        </div>
        <div class="stat">
          <span>Puntuación:</span>
          <strong>{{ finalScore }}</strong>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import dinosaurios from '@/data/dinosaurios.json'

const emit = defineEmits(['game-started', 'player-click', 'game-finished'])

// State
const gameState = ref('selecting')
const countdown = ref(3)
const countdownInterval = ref(null)
const timeRemaining = ref(30)
const raceInterval = ref(null)
const racers = ref([])
const clickCount = ref(0)
const finalScore = ref(0)
const winner = ref(false)

// Computed
const playerRacer = computed(() => racers.value[0] || {})
const playerPosition = computed(() => {
  const playerDist = playerRacer.value.position
  return racers.value.filter(r => r.position > playerDist).length + 1
})

// Methods
function selectRandomDinos(count) {
  const shuffled = dinosaurios.sort(() => Math.random() - 0.5)
  return shuffled.slice(0, count).map(dino => ({
    name: dino.nombreComun,
    position: 0,
    speed: Math.random() * 0.8 + 0.5,
    lastSpeedBoost: 0
  }))
}

function startRace(competitorCount) {
  const allRacers = selectRandomDinos(competitorCount + 1)
  // First racer is the player
  allRacers[0].isPlayer = true
  racers.value = allRacers

  gameState.value = 'starting'
  countdown.value = 3
  countdownInterval.value = setInterval(() => {
    countdown.value--
    if (countdown.value < 0) {
      clearInterval(countdownInterval.value)
      gameState.value = 'racing'
      timeRemaining.value = 30
      startRaceTimer()
      emit('game-started')
    }
  }, 1000)
}

function startRaceTimer() {
  raceInterval.value = setInterval(() => {
    // Update racer positions
    racers.value.forEach((racer, index) => {
      if (index === 0) {
        // Player controlled by clicks - already updated in playerClick
      } else {
        // AI racers: base speed + variation
        racer.position += racer.speed + Math.random() * 0.3
      }

      // Cap at 100
      if (racer.position > 100) {
        racer.position = 100
      }
    })

    timeRemaining.value--

    // Check for winners
    const anyAtFinish = racers.value.some(r => r.position >= 100)
    if (anyAtFinish || timeRemaining.value <= 0) {
      finishRace()
    }
  }, 100)
}

function playerClick() {
  if (gameState.value !== 'racing' || timeRemaining.value <= 0) return

  clickCount.value++
  playerRacer.value.position += 8 + Math.random() * 4 // 8-12 meters per click

  // Cap at 100
  if (playerRacer.value.position > 100) {
    playerRacer.value.position = 100
  }

  emit('player-click', { clickCount: clickCount.value })

  // Check if player won
  if (playerRacer.value.position >= 100) {
    finishRace()
  }
}

function finishRace() {
  clearInterval(raceInterval.value)
  gameState.value = 'finished'

  // Determine winner
  const sortedByPosition = [...racers.value].sort((a, b) => b.position - a.position)
  winner.value = sortedByPosition[0].isPlayer

  // Calculate score
  finalScore.value = calculateScore()

  emit('game-finished', {
    score: finalScore.value,
    position: playerPosition.value,
    time: 30 - timeRemaining.value,
    clickCount: clickCount.value,
    winner: winner.value,
    competitorCount: racers.value.length - 1
  })
}

function calculateScore() {
  const baseScore = winner.value ? 100 : 50
  const speedBonus = Math.max(0, (40 - clickCount.value) / 40 * 300) // Fewer clicks = more points
  const timeBonus = Math.max(0, (timeRemaining.value / 30) * 200)
  const difficultyFactor = 1 + (racers.value.length - 1) * 0.5

  return Math.round((baseScore + speedBonus + timeBonus) * difficultyFactor)
}

onMounted(() => {
  // Component mounted
})

onUnmounted(() => {
  clearInterval(countdownInterval.value)
  clearInterval(raceInterval.value)
})
</script>

<style scoped>
.race-game {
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

/* Countdown */
.countdown-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 80vh;
  text-align: center;
}

.countdown-section h2 {
  font-size: 2.5rem;
  color: #d4c9a1;
  margin-bottom: 30px;
}

.countdown {
  font-size: 5rem;
  font-weight: 800;
  color: #4ade80;
  animation: pulse 1s infinite;
  text-shadow: 0 0 20px rgba(74, 222, 128, 0.5);
}

@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.1); }
}

/* Race Container */
.race-container {
  max-width: 900px;
  margin: 0 auto;
}

.race-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: linear-gradient(135deg, #3c6652, #4a7a5b);
  padding: 20px;
  border-radius: 12px;
  margin-bottom: 30px;
}

.race-header h3 {
  margin: 0;
  font-size: 1.8rem;
  color: #d4c9a1;
}

.race-timer {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 1.5rem;
  font-weight: 600;
  color: #4ade80;
}

/* Racers Section */
.racers-section {
  background: linear-gradient(135deg, #3c6652, #4a7a5b);
  padding: 25px;
  border-radius: 12px;
  margin-bottom: 30px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.racer {
  display: grid;
  grid-template-columns: 150px 1fr;
  gap: 15px;
  align-items: center;
}

.racer.player {
  background-color: rgba(74, 222, 128, 0.1);
  padding: 15px;
  border: 2px solid #4ade80;
  border-radius: 10px;
  margin: 0 -15px;
  padding: 15px;
}

.racer-info {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.racer-name {
  font-size: 1.2rem;
  font-weight: 600;
  color: #f0ead2;
}

.racer-position {
  font-size: 0.9rem;
  color: #bba76d;
}

.racer-track {
  position: relative;
}

.progress-bar {
  width: 100%;
  height: 30px;
  background-color: rgba(0, 0, 0, 0.3);
  border-radius: 15px;
  overflow: hidden;
  position: relative;
  border: 1px solid #4ade80;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #4ade80, #22c55e);
  transition: width 0.1s linear;
}

.racer-icon {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  font-size: 1.5rem;
  transition: left 0.1s linear;
}

/* Click Section */
.click-section {
  text-align: center;
  margin-bottom: 30px;
}

.click-btn {
  padding: 20px 60px;
  background: linear-gradient(135deg, #4ade80, #22c55e);
  color: #172c10;
  border: none;
  border-radius: 12px;
  font-size: 1.5rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 0 auto 15px;
  box-shadow: 0 8px 20px rgba(74, 222, 128, 0.3);
}

.click-btn:hover:not(:disabled) {
  transform: scale(1.05);
  box-shadow: 0 12px 30px rgba(74, 222, 128, 0.5);
}

.click-btn:active:not(:disabled) {
  transform: scale(0.98);
}

.click-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.click-info {
  margin: 0;
  font-size: 1.1rem;
  color: #bba76d;
  animation: bounce 1s infinite;
}

@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-5px); }
}

/* Finish Section */
.finish-section {
  max-width: 600px;
  margin: 60px auto;
  text-align: center;
}

.victory,
.defeat {
  background: linear-gradient(135deg, #3c6652, #4a7a5b);
  padding: 40px;
  border-radius: 15px;
  margin-bottom: 30px;
}

.victory {
  border: 2px solid #4ade80;
}

.defeat {
  border: 2px solid #ff6b6b;
}

.victory i,
.defeat i {
  font-size: 4rem;
  margin-bottom: 20px;
  display: block;
}

.victory i {
  color: #fbbf24;
}

.defeat i {
  color: #ff6b6b;
}

.finish-section h2 {
  font-size: 2.5rem;
  color: #d4c9a1;
  margin: 10px 0;
}

.finish-section p {
  font-size: 1.2rem;
  color: #bba76d;
  margin: 10px 0 0 0;
}

.final-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  background: linear-gradient(135deg, #3c6652, #4a7a5b);
  padding: 25px;
  border-radius: 12px;
  border: 2px solid #4ade80;
}

.stat {
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-items: center;
}

.stat span {
  color: #bba76d;
  font-size: 0.9rem;
}

.stat strong {
  color: #4ade80;
  font-size: 1.8rem;
}

/* Responsive */
@media (max-width: 768px) {
  .race-game {
    padding: 15px;
  }

  .race-header {
    flex-direction: column;
    gap: 15px;
  }

  .racer {
    grid-template-columns: 1fr;
  }

  .click-btn {
    padding: 16px 40px;
    font-size: 1.2rem;
  }

  .final-stats {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 480px) {
  .countdown {
    font-size: 3.5rem;
  }

  .click-btn {
    padding: 12px 30px;
    font-size: 1rem;
  }
}
</style>
