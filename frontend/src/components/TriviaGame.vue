<template>
  <div class="trivia-game">
    <!-- Loading State -->
    <div v-if="gameState === 'loading'" class="loading-state">
      <div class="spinner"></div>
      <p>Generando preguntas increíbles...</p>
    </div>

    <!-- Playing State -->
    <div v-if="gameState === 'playing'" class="trivia-container">
      <!-- Progress and Timer -->
      <div class="trivia-header">
        <div class="progress-section">
          <div class="progress-bar">
            <div class="progress-fill" :style="{ width: progressPercentage + '%' }"></div>
          </div>
          <p class="question-counter">Pregunta {{ currentQuestionIndex + 1 }} de {{ totalQuestions }}</p>
        </div>

        <div class="timer-section">
          <div :class="['timer', { 'timer-critical': timeRemaining <= 5 }]">
            <i class="fas fa-hourglass-end"></i>
            <span>{{ formatTime(timeRemaining) }}</span>
          </div>
        </div>
      </div>

      <!-- Question -->
      <div class="question-card">
        <h2 class="question-text">{{ currentQuestion.question }}</h2>
        <p class="streak-info" v-if="consecutiveCorrect > 0">
          <i class="fas fa-fire"></i> Racha: {{ consecutiveCorrect }}
        </p>
      </div>

      <!-- Answer Options -->
      <div class="options-container">
        <button
          v-for="(option, index) in currentQuestion.options"
          :key="index"
          @click="selectAnswer(index)"
          :disabled="answered"
          :class="[
            'option-btn',
            {
              'correct': answered && index === currentQuestion.correctIndex,
              'incorrect': answered && selectedAnswer === index && index !== currentQuestion.correctIndex,
              'disabled': answered
            }
          ]"
        >
          <span class="option-letter">{{ String.fromCharCode(65 + index) }}</span>
          <span class="option-text">{{ option }}</span>
          <i
            v-if="answered"
            :class="[
              'fas',
              index === currentQuestion.correctIndex ? 'fa-check-circle' : 'fa-times-circle'
            ]"
          ></i>
        </button>
      </div>

      <!-- Feedback -->
      <div v-if="answered" class="feedback-section">
        <p class="feedback-text" :class="selectedAnswer === currentQuestion.correctIndex ? 'correct' : 'incorrect'">
          {{ selectedAnswer === currentQuestion.correctIndex ? '¡Correcto! 🎉' : '¡Incorrecto! 😞' }}
        </p>
        <button @click="nextQuestion" class="next-btn">
          {{ currentQuestionIndex === totalQuestions - 1 ? 'Ver Resultados' : 'Siguiente Pregunta' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import dinosaurios from '@/data/dinosaurios.json'

const emit = defineEmits(['game-started', 'answer-selected', 'game-finished', 'game-timeout'])

// State
const gameState = ref('loading') // loading, playing, finished
const totalQuestions = 10
const currentQuestionIndex = ref(0)
const questions = ref([])
const selectedAnswer = ref(null)
const answered = ref(false)
const timeRemaining = ref(15)
const questionTimer = ref(null)
const correctAnswers = ref(0)
const consecutiveCorrect = ref(0)

// Computed
const currentQuestion = computed(() => questions.value[currentQuestionIndex.value])
const progressPercentage = computed(() => ((currentQuestionIndex.value) / totalQuestions) * 100)

// Methods
function formatTime(seconds) {
  return `${seconds < 10 ? '0' : ''}${seconds}s`
}

function generateQuestions() {
  questions.value = []
  const selectedDinos = shuffleArray([...dinosaurios]).slice(0, totalQuestions)

  selectedDinos.forEach((dino) => {
    const questionTypes = [
      {
        question: `¿Cuál es el nombre científico de ${dino.nombreComun}?`,
        correctAnswer: dino.nombreCientifico,
        type: 'scientific'
      },
      {
        question: `¿En qué período vivió ${dino.nombreComun}?`,
        correctAnswer: dino.periodo,
        type: 'period'
      },
      {
        question: `¿Qué tipo de alimentación tenía ${dino.nombreComun}?`,
        correctAnswer: dino.tipoAlimentacion,
        type: 'diet'
      },
      {
        question: `¿Cuánto medía ${dino.nombreComun}?`,
        correctAnswer: dino.tamano,
        type: 'size'
      }
    ]

    const selectedType = questionTypes[Math.floor(Math.random() * questionTypes.length)]
    const correctAnswer = selectedType.correctAnswer
    const correctIndex = Math.floor(Math.random() * 4)

    // Generate incorrect options
    const allDinos = dinosaurios.filter(d => d.nombreComun !== dino.nombreComun)
    const incorrectOptions = []

    for (let i = 0; i < 3; i++) {
      const randomDino = allDinos[Math.floor(Math.random() * allDinos.length)]
      let incorrectOption

      switch (selectedType.type) {
        case 'scientific':
          incorrectOption = randomDino.nombreCientifico
          break
        case 'period':
          incorrectOption = randomDino.periodo
          break
        case 'diet':
          incorrectOption = randomDino.tipoAlimentacion
          break
        case 'size':
          incorrectOption = randomDino.tamano
          break
      }

      if (!incorrectOptions.includes(incorrectOption)) {
        incorrectOptions.push(incorrectOption)
      }
    }

    // Build options array
    const options = ['', '', '', '']
    options[correctIndex] = correctAnswer

    let optionIndex = 0
    for (let i = 0; i < 4; i++) {
      if (i !== correctIndex) {
        options[i] = incorrectOptions[optionIndex++]
      }
    }

    questions.value.push({
      question: selectedType.question,
      options: options,
      correctIndex: correctIndex,
      correctAnswer: correctAnswer
    })
  })
}

function shuffleArray(array) {
  const shuffled = [...array]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

function startTimer() {
  if (questionTimer.value) clearInterval(questionTimer.value)

  timeRemaining.value = 15
  questionTimer.value = setInterval(() => {
    timeRemaining.value--
    if (timeRemaining.value <= 0) {
      selectAnswer(-1) // Timeout
    }
  }, 1000)
}

function selectAnswer(index) {
  if (answered.value) return

  selectedAnswer.value = index
  answered.value = true
  clearInterval(questionTimer.value)

  if (index !== -1) {
    emit('answer-selected', { questionIndex: currentQuestionIndex.value, selectedIndex: index })

    if (index === currentQuestion.value.correctIndex) {
      correctAnswers.value++
      consecutiveCorrect.value++
    } else {
      consecutiveCorrect.value = 0
    }
  } else {
    consecutiveCorrect.value = 0
  }
}

function nextQuestion() {
  if (currentQuestionIndex.value === totalQuestions - 1) {
    finishGame()
  } else {
    currentQuestionIndex.value++
    selectedAnswer.value = null
    answered.value = false
    startTimer()
  }
}

function finishGame() {
  gameState.value = 'finished'
  clearInterval(questionTimer.value)

  emit('game-finished', {
    score: calculateTotalScore(),
    correctAnswers: correctAnswers.value,
    totalQuestions: totalQuestions
  })
}

function calculateTotalScore() {
  let totalScore = 0
  let consecutiveStreak = 0

  // This is a simplified calculation - would need full tracking to be accurate
  // For now, calculate based on correct answers
  totalScore = correctAnswers.value * 100
  return totalScore
}

onMounted(() => {
  generateQuestions()
  gameState.value = 'playing'
  startTimer()
  emit('game-started')
})

onUnmounted(() => {
  clearInterval(questionTimer.value)
})
</script>

<style scoped>
.trivia-game {
  width: 100%;
  min-height: 100vh;
  background-color: #2e4d3d;
  color: #f0ead2;
  padding: 20px;
  box-sizing: border-box;
  font-family: 'Raleway', sans-serif;
}

/* Loading State */
.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
}

.spinner {
  width: 60px;
  height: 60px;
  border: 4px solid rgba(212, 201, 161, 0.2);
  border-top: 4px solid #d4c9a1;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 20px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.loading-state p {
  font-size: 1.2rem;
  color: #d4c9a1;
}

/* Trivia Container */
.trivia-container {
  max-width: 700px;
  margin: 0 auto;
}

.trivia-header {
  margin-bottom: 30px;
}

.progress-section {
  margin-bottom: 20px;
}

.progress-bar {
  width: 100%;
  height: 8px;
  background-color: rgba(74, 222, 128, 0.1);
  border-radius: 10px;
  overflow: hidden;
  margin-bottom: 10px;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #4ade80, #22c55e);
  transition: width 0.3s ease;
}

.question-counter {
  font-size: 0.95rem;
  color: #bba76d;
  margin: 0;
  text-align: center;
}

.timer-section {
  display: flex;
  justify-content: center;
  margin-top: 15px;
}

.timer {
  background: linear-gradient(135deg, #3c6652, #4a7a5b);
  padding: 12px 24px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 1.3rem;
  font-weight: 600;
  color: #4ade80;
  transition: all 0.3s ease;
}

.timer-critical {
  color: #ff6b6b;
  background: linear-gradient(135deg, rgba(255, 107, 107, 0.2), rgba(255, 107, 107, 0.1));
  animation: pulse-critical 0.6s infinite;
}

@keyframes pulse-critical {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.05); }
}

/* Question Card */
.question-card {
  background: linear-gradient(135deg, #3c6652, #4a7a5b);
  padding: 30px;
  border-radius: 15px;
  margin-bottom: 30px;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2);
}

.question-text {
  font-size: 1.5rem;
  margin: 0 0 15px 0;
  color: #f0ead2;
  line-height: 1.6;
  font-weight: 600;
}

.streak-info {
  margin: 0;
  font-size: 1.1rem;
  color: #fbbf24;
  display: flex;
  align-items: center;
  gap: 8px;
}

.streak-info i {
  animation: bounce 0.6s infinite;
}

@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-3px); }
}

/* Options Container */
.options-container {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 30px;
}

.option-btn {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 16px;
  background-color: #3c6652;
  border: 2px solid #4a7a5b;
  border-radius: 10px;
  color: #f0ead2;
  font-size: 1.05rem;
  cursor: pointer;
  transition: all 0.3s ease;
  text-align: left;
  font-family: 'Raleway', sans-serif;
}

.option-btn:hover:not(.disabled) {
  background-color: #4a7a5b;
  border-color: #4ade80;
  transform: translateX(5px);
}

.option-btn:active:not(.disabled) {
  transform: translateX(3px);
}

.option-btn.correct {
  background-color: rgba(74, 222, 128, 0.2);
  border-color: #4ade80;
  color: #4ade80;
}

.option-btn.incorrect {
  background-color: rgba(255, 107, 107, 0.2);
  border-color: #ff6b6b;
  color: #ff6b6b;
}

.option-btn.disabled {
  cursor: not-allowed;
}

.option-letter {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  background-color: rgba(74, 222, 128, 0.15);
  border-radius: 50%;
  font-weight: 600;
  flex-shrink: 0;
}

.option-btn.correct .option-letter {
  background-color: #4ade80;
  color: #172c10;
}

.option-btn.incorrect .option-letter {
  background-color: #ff6b6b;
  color: #fff;
}

.option-text {
  flex: 1;
}

.option-btn i {
  font-size: 1.3rem;
  flex-shrink: 0;
}

/* Feedback Section */
.feedback-section {
  text-align: center;
  margin-top: 20px;
  padding: 20px;
  background: rgba(74, 222, 128, 0.1);
  border-radius: 10px;
}

.feedback-text {
  font-size: 1.3rem;
  font-weight: 600;
  margin-bottom: 15px;
  margin-top: 0;
}

.feedback-text.correct {
  color: #4ade80;
}

.feedback-text.incorrect {
  color: #ff6b6b;
}

.next-btn {
  padding: 12px 30px;
  background: linear-gradient(135deg, #4ade80, #22c55e);
  color: #172c10;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.next-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(74, 222, 128, 0.3);
}

.next-btn:active {
  transform: translateY(0);
}

/* Responsive */
@media (max-width: 768px) {
  .trivia-game {
    padding: 15px;
  }

  .question-card {
    padding: 20px;
    margin-bottom: 20px;
  }

  .question-text {
    font-size: 1.3rem;
  }

  .options-container {
    gap: 10px;
    margin-bottom: 20px;
  }

  .option-btn {
    padding: 14px;
    font-size: 1rem;
    gap: 12px;
  }

  .option-letter {
    width: 32px;
    height: 32px;
    font-size: 0.95rem;
  }

  .timer {
    font-size: 1.1rem;
    padding: 10px 20px;
  }
}

@media (max-width: 480px) {
  .trivia-game {
    padding: 10px;
  }

  .question-card {
    padding: 16px;
    margin-bottom: 16px;
  }

  .question-text {
    font-size: 1.1rem;
  }

  .option-btn {
    padding: 12px;
    font-size: 0.95rem;
    gap: 10px;
  }

  .option-letter {
    width: 28px;
    height: 28px;
    font-size: 0.85rem;
  }

  .timer {
    font-size: 1rem;
    padding: 8px 16px;
  }

  .next-btn {
    padding: 10px 20px;
    font-size: 0.9rem;
  }
}
</style>
