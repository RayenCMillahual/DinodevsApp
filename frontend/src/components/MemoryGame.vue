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

    <!-- Game Board -->
    <div v-if="!timeoutGameOver" class="game-board">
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

<script>
import dino1 from '@/assets/dino1.png';
import dino2 from '@/assets/dino2.png';
import dino3 from '@/assets/dino3.png';

export default {
  emits: ['game-started', 'card-flipped', 'game-finished', 'game-timeout'],
  data() {
    return {
      gameKey: 0,
      cards: [
        { image: dino1, flipped: false, matched: false },
        { image: dino1, flipped: false, matched: false },
        { image: dino2, flipped: false, matched: false },
        { image: dino2, flipped: false, matched: false },
        { image: dino3, flipped: false, matched: false },
        { image: dino3, flipped: false, matched: false },
      ],
      flippedCards: [],
      gameOver: false,
      gameStarted: false,
      timeRemaining: 60,
      timerInterval: null,
      timeoutGameOver: false,
      attemptCount: 0,
    };
  },
  computed: {
    shuffledCards() {
      return this.shuffleCards([...this.cards]);
    }
  },
  methods: {
    formatTime(seconds) {
      const mins = Math.floor(seconds / 60);
      const secs = seconds % 60;
      return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    },
    startTimer() {
      if (this.timerInterval) return;
      this.timerInterval = setInterval(() => {
        this.timeRemaining--;
        if (this.timeRemaining <= 0) {
          this.handleTimeout();
        }
      }, 1000);
    },
    handleTimeout() {
      if (this.timerInterval) {
        clearInterval(this.timerInterval);
        this.timerInterval = null;
      }
      this.timeoutGameOver = true;
      this.$emit('game-timeout', { attemptCount: this.attemptCount });
    },
    shuffleCards(cards) {
      // Fisher-Yates shuffle algorithm
      for (let i = cards.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [cards[i], cards[j]] = [cards[j], cards[i]];
      }
      return cards;
    },
    flipCard(card) {
      if (this.flippedCards.length === 2 || card.flipped || card.matched || this.timeoutGameOver) return;

      if (!this.gameStarted) {
        this.gameStarted = true;
        this.startTimer();
        this.$emit('game-started');
      }

      card.flipped = true;
      this.flippedCards.push(card);

      if (this.flippedCards.length === 2) {
        this.$emit('card-flipped');
        this.attemptCount++;
        setTimeout(this.checkMatch, 1000);
      }
    },
    checkMatch() {
      const [card1, card2] = this.flippedCards;

      if (card1.image === card2.image) {
        card1.matched = true;
        card2.matched = true;
      } else {
        card1.flipped = false;
        card2.flipped = false;
      }

      this.flippedCards = [];

      if (this.cards.every(card => card.matched)) {
        this.gameOver = true;
        if (this.timerInterval) {
          clearInterval(this.timerInterval);
          this.timerInterval = null;
        }
        this.$emit('game-finished', {
          timeRemaining: this.timeRemaining,
          attempts: this.attemptCount
        });
      }
    },
    reiniciarJuego() {
      if (this.timerInterval) {
        clearInterval(this.timerInterval);
        this.timerInterval = null;
      }
      this.cards.forEach(card => {
        card.flipped = false;
        card.matched = false;
      });
      this.flippedCards = [];
      this.gameOver = false;
      this.gameStarted = false;
      this.timeRemaining = 60;
      this.timeoutGameOver = false;
      this.attemptCount = 0;
      this.gameKey++;
    },
    restartGame() {
      this.reiniciarJuego();
    }
  },
  beforeUnmount() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }
};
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
  gap: 15px;
  margin: 20px auto;
  justify-items: center;
  width: 100%;
  max-width: 600px;
  overflow: hidden;
}

.card {
  width: 150px;
  height: 150px;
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
  visibility: hidden;
  transition: visibility 0.5s ease;
}

.card.flipped img {
  visibility: visible;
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
  font-size: 2.5rem;
}

@media (max-width: 768px) {
  .game-board {
    grid-template-columns: repeat(3, 1fr);
    grid-template-rows: repeat(2, 1fr);
    width: 100%;
    gap: 10px;
  }

  .card {
    width: 120px;
    height: 120px;
  }

  .card-back-content {
    font-size: 2rem;
  }
}

@media (max-width: 480px) {
  .game-board {
    grid-template-columns: repeat(2, 1fr);
    grid-template-rows: repeat(3, 1fr);
    width: 90%;
    gap: 8px;
  }

  .card {
    width: 90px;
    height: 90px;
  }

  .card-back-content {
    font-size: 1.5rem;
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
  font-size: 2.5rem;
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
  font-size: 2.2rem;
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

@media (max-width: 768px) {
  .game-timer-container {
    margin: 15px 0;
    padding: 12px 20px;
  }

  .timer-display {
    font-size: 2rem;
  }

  .timer-display i {
    font-size: 1.8rem;
  }

  .timeout-content {
    padding: 30px 20px;
    max-width: 90%;
  }

  .timeout-content i {
    font-size: 3rem;
  }

  .timeout-content h2 {
    font-size: 1.5rem;
  }
}
</style>