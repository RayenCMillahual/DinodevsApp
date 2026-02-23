<template>
  <div class="trivia-game">
    <!-- Game Header -->
    <div class="trivia-header">
      <div class="progress-bar">
        <div class="progress-fill" :style="{ width: `${(currentQuestion / questions.length) * 100}%` }"></div>
      </div>
      <span class="question-counter">{{ currentQuestion }}/{{ questions.length }}</span>
    </div>

    <!-- Game Over Modal -->
    <div v-if="gameOver" class="game-over-modal">
      <div class="modal-content">
        <div class="score-display">
          <i class="fas fa-star"></i>
          <span class="final-score">{{ score }}</span>
          <span class="score-text">/ {{ questions.length * 10 }}</span>
        </div>
        <h2>¡Juego Terminado!</h2>
        <p class="accuracy">Precisión: {{ accuracy }}%</p>
        <button @click="restartGame" class="btn-restart">
          <i class="fas fa-redo"></i> Jugar de Nuevo
        </button>
      </div>
    </div>

    <!-- Question Card -->
    <div v-else class="question-container">
      <div class="question-card">
        <h2 class="question-text">{{ questions[currentQuestion - 1].question }}</h2>
        <div class="answers-grid">
          <button
            v-for="(answer, index) in shuffledAnswers"
            :key="index"
            class="answer-btn"
            :class="{
              'selected': selectedAnswer === answer,
              'correct': answered && answer === questions[currentQuestion - 1].correct,
              'incorrect': answered && selectedAnswer === answer && answer !== questions[currentQuestion - 1].correct
            }"
            @click="selectAnswer(answer)"
            :disabled="answered"
          >
            {{ answer }}
          </button>
        </div>
      </div>

      <button
        v-if="selectedAnswer && !answered"
        @click="submitAnswer"
        class="btn-submit"
      >
        Confirmar
      </button>

      <button
        v-if="answered && currentQuestion < questions.length"
        @click="nextQuestion"
        class="btn-next"
      >
        Siguiente <i class="fas fa-arrow-right"></i>
      </button>

      <button
        v-if="answered && currentQuestion === questions.length"
        @click="finishGame"
        class="btn-finish"
      >
        Terminar <i class="fas fa-flag-checkered"></i>
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const emit = defineEmits(['gameFinished'])

const questions = [
  {
    question: '¿En qué período vivió el Triceratops?',
    correct: 'Cretácico',
    answers: ['Triásico', 'Jurásico', 'Cretácico', 'Pérmico']
  },
  {
    question: '¿Cuál es el dinosaurio más grande?',
    correct: 'Argentinosaurus',
    answers: ['Tiranosaurio', 'Argentinosaurus', 'Brachiosaurus', 'Diplodocus']
  },
  {
    question: '¿Hace cuánto tiempo se extinguieron los dinosaurios?',
    correct: '66 millones de años',
    answers: ['100 millones de años', '66 millones de años', '45 millones de años', '80 millones de años']
  },
  {
    question: '¿Cuál dinosaurio era un carnívoro cazador?',
    correct: 'Tiranosaurio Rex',
    answers: ['Tiranosaurio Rex', 'Triceratops', 'Estegosaurio', 'Brachiosaurus']
  },
  {
    question: '¿Qué significaba el nombre "Estegosaurio"?',
    correct: 'Lagarto con techo',
    answers: ['Lagarto rápido', 'Lagarto con techo', 'Lagarto voladero', 'Lagarto gigante']
  }
]

const currentQuestion = ref(1)
const selectedAnswer = ref(null)
const answered = ref(false)
const score = ref(0)
const gameOver = ref(false)
const answeredQuestions = ref([])

const shuffledAnswers = computed(() => {
  const answers = [...questions[currentQuestion.value - 1].answers]
  return answers.sort(() => Math.random() - 0.5)
})

const accuracy = computed(() => {
  if (answeredQuestions.value.length === 0) return 0
  const correct = answeredQuestions.value.filter(q => q.correct).length
  return Math.round((correct / answeredQuestions.value.length) * 100)
})

function selectAnswer(answer) {
  if (!answered.value) {
    selectedAnswer.value = answer
  }
}

function submitAnswer() {
  answered.value = true
  const isCorrect = selectedAnswer.value === questions[currentQuestion.value - 1].correct

  if (isCorrect) {
    score.value += 10
  }

  answeredQuestions.value.push({ answer: selectedAnswer.value, correct: isCorrect })
}

function nextQuestion() {
  if (currentQuestion.value < questions.length) {
    currentQuestion.value++
    selectedAnswer.value = null
    answered.value = false
  }
}

function finishGame() {
  gameOver.value = true
  emit('gameFinished', {
    score: score.value,
    maxScore: questions.length * 10,
    accuracy: accuracy.value
  })
}

function restartGame() {
  currentQuestion.value = 1
  selectedAnswer.value = null
  answered.value = false
  score.value = 0
  gameOver.value = false
  answeredQuestions.value = []
}
</script>

<style scoped>
.trivia-game {
  background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%);
  padding: 20px;
  border-radius: 16px;
  color: white;
  font-family: 'Raleway', sans-serif;
  min-height: 500px;
  display: flex;
  flex-direction: column;
  position: relative;
}

.trivia-header {
  margin-bottom: 2rem;
}

.progress-bar {
  width: 100%;
  height: 8px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 10px;
  overflow: hidden;
  margin-bottom: 1rem;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #4ade80, #22c55e);
  transition: width 0.4s ease;
}

.question-counter {
  font-size: clamp(0.85rem, 2.5vw, 1rem);
  color: #a7d8a8;
  font-weight: 600;
}

.question-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 1.5rem;
}

.question-card {
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
  padding: clamp(1.5rem, 4vw, 2.5rem);
  border-radius: 16px;
  border: 1px solid rgba(74, 222, 128, 0.2);
  animation: slideIn 0.4s ease;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.question-text {
  font-size: clamp(1.3rem, 4vw, 1.8rem);
  margin-bottom: 2rem;
  text-align: center;
  font-weight: 600;
  line-height: 1.4;
}

.answers-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 1rem;
}

.answer-btn {
  padding: clamp(0.75rem, 2vw, 1.25rem);
  background: rgba(255, 255, 255, 0.08);
  border: 2px solid rgba(74, 222, 128, 0.3);
  color: white;
  border-radius: 12px;
  cursor: pointer;
  font-size: clamp(0.85rem, 2vw, 1rem);
  font-weight: 500;
  transition: all 0.3s ease;
  font-family: 'Raleway', sans-serif;
}

.answer-btn:hover:not(:disabled) {
  background: rgba(74, 222, 128, 0.2);
  border-color: rgba(74, 222, 128, 0.6);
  transform: translateY(-3px);
}

.answer-btn.selected {
  background: rgba(74, 222, 128, 0.3);
  border-color: #4ade80;
  box-shadow: 0 0 15px rgba(74, 222, 128, 0.3);
}

.answer-btn.correct {
  background: rgba(74, 222, 128, 0.5);
  border-color: #4ade80;
  color: #fff;
  animation: pulse 0.6s ease;
}

.answer-btn.incorrect {
  background: rgba(255, 107, 107, 0.4);
  border-color: #ff6b6b;
}

@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.05); }
}

.btn-submit,
.btn-next,
.btn-finish {
  padding: clamp(0.75rem, 2vw, 1rem);
  background: linear-gradient(135deg, #4ade80, #22c55e);
  border: none;
  color: #0f0f0f;
  border-radius: 12px;
  font-size: clamp(0.9rem, 2.5vw, 1.1rem);
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  align-self: center;
  min-width: 150px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.btn-submit:hover,
.btn-next:hover,
.btn-finish:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 20px rgba(74, 222, 128, 0.4);
}

.btn-submit:active,
.btn-next:active,
.btn-finish:active {
  transform: translateY(-1px);
}

.game-over-modal {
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

.modal-content {
  background: linear-gradient(135deg, #1e3c72, #2a5298);
  padding: clamp(2rem, 5vw, 3rem);
  border-radius: 20px;
  text-align: center;
  border: 1px solid rgba(74, 222, 128, 0.2);
  max-width: 400px;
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

.score-display {
  font-size: clamp(0.8rem, 2vw, 1rem);
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.score-display i {
  font-size: clamp(1.5rem, 5vw, 2.5rem);
  color: #fbbf24;
  animation: bounce 0.6s ease;
}

@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}

.final-score {
  font-size: clamp(2rem, 8vw, 3.5rem);
  font-weight: 700;
  color: #4ade80;
}

.score-text {
  font-size: clamp(1rem, 3vw, 1.5rem);
  color: #a7d8a8;
}

.modal-content h2 {
  font-size: clamp(1.5rem, 4vw, 2.2rem);
  margin-bottom: 1rem;
}

.accuracy {
  font-size: clamp(0.9rem, 2.5vw, 1.1rem);
  color: #a7d8a8;
  margin-bottom: 1.5rem;
}

.btn-restart {
  padding: clamp(0.75rem, 2vw, 1rem);
  background: linear-gradient(135deg, #fbbf24, #f59e0b);
  border: none;
  color: #0f0f0f;
  border-radius: 12px;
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
  transform: translateY(-3px);
  box-shadow: 0 8px 20px rgba(251, 191, 36, 0.4);
}

@media (max-width: 768px) {
  .trivia-game {
    padding: 1rem;
    min-height: 400px;
  }

  .answers-grid {
    grid-template-columns: 1fr 1fr;
    gap: 0.75rem;
  }

  .question-card {
    padding: 1.25rem;
  }

  .question-text {
    margin-bottom: 1.5rem;
  }
}

@media (max-width: 480px) {
  .trivia-game {
    padding: 0.75rem;
    min-height: 350px;
  }

  .answers-grid {
    grid-template-columns: 1fr;
    gap: 0.5rem;
  }

  .question-card {
    padding: 1rem;
  }

  .question-text {
    margin-bottom: 1rem;
  }

  .btn-submit,
  .btn-next,
  .btn-finish {
    min-width: 120px;
  }
}

@media (max-width: 320px) {
  .trivia-game {
    padding: 0.5rem;
  }

  .question-card {
    padding: 0.75rem;
  }

  .answers-grid {
    gap: 0.35rem;
  }

  .answer-btn {
    padding: 0.6rem 0.5rem;
    font-size: 0.75rem;
  }
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
</style>
