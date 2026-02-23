<template>
  <div class="dino-info">
    <div class="bienvenida">
      <img src="@/assets/dinoinfo.jpg" alt="Dinosaurio" class="foto-intro">
      <section class="intro">
        <h1>Bienvenidos al Mundo de los Dinosaurios</h1>
        <p>
          Descubre la asombrosa historia de estas criaturas prehistóricas. Aquí encontrarás
          datos curiosos, descubrimientos recientes y lugares increíbles para aprender y
          explorar más sobre los dinosaurios. ¡Embárcate en este viaje a través del tiempo y
          déjate sorprender por el pasado!
        </p>
      </section>
    </div>

    <!-- Línea del tiempo -->
    <h2 class="linea-titulo">LÍNEA DEL TIEMPO</h2>
    <div class="timeline">
      <div class="timeline-item" v-for="(periodo, index) in timelineData" :key="index">
        <div class="timeline-dot">
          <i class="fa-solid fa-paw timeline-icon"></i>
        </div>
        <h3>{{ periodo.nombre }}</h3>
        <h4>{{ periodo.duracion }}</h4>
        <p>{{ periodo.descripcion }}</p>
      </div>
    </div>

    <RandomDinoInfo />

    <!-- Carrusel -->
    <h1 class="card-titulo">CONOCE A LOS GIGANTES DEL PASADO</h1>
    <div
      class="carousel-container"
      @mouseenter="handleMouseEnter"
      @mouseleave="handleMouseLeave"
    >
      <div class="carousel">
        <button class="carousel-button prev" @click="prevSlide" title="Anterior">❮</button>
        <div class="carousel-track-container">
          <div class="carousel-track" :style="{ transform: `translateX(calc(-${currentIndex} * 100%))` }">
            <div
              class="carousel-slide"
              v-for="(dino, index) in dinosaurios"
              :key="dino.nombreCientifico"
              :class="{ 'is-center': index === currentIndex, 'is-blurred': index !== currentIndex }"
            >
              <DinoCard :dino="dino" />
            </div>
          </div>
        </div>
        <button class="carousel-button next" @click="nextSlide" title="Siguiente">❯</button>
      </div>

      <!-- Indicadores de progreso (dots) -->
      <div class="carousel-indicators">
        <button
          v-for="(dino, index) in dinosaurios"
          :key="`indicator-${index}`"
          class="indicator-dot"
          :class="{ active: index === currentIndex }"
          @click="goToSlide(index)"
          :title="`Ir a ${dino.nombre}`"
        ></button>
      </div>

      <!-- Botón de autoplay toggle -->
      <button
        class="autoplay-toggle"
        @click="toggleAutoplay"
        :title="isAutoplayEnabled ? 'Pausar autoplay' : 'Reanudar autoplay'"
      >
        <i :class="isAutoplayEnabled ? 'fas fa-pause' : 'fas fa-play'"></i>
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed } from 'vue'
import DinoCard from "@/components/DinoCard.vue";
import RandomDinoInfo from "@/components/RandomDinoInfo.vue";
import dinosaurios from "@/data/dinosaurios.json";

const currentIndex = ref(0);
const autoplayInterval = ref(null);
const isHovering = ref(false);
const isAutoplayEnabled = ref(true);
const autoplaySpeed = ref(4000); // 4 segundos

const timelineData = [
  {
    nombre: 'TRIÁSICO',
    duracion: '(hace 250-201 millones de años)',
    descripcion: 'Período inicial, donde surgieron los primeros dinosaurios. Los continentes estaban unidos en un supercontinente llamado Pangea.'
  },
  {
    nombre: 'JURÁSICO',
    duracion: '(hace 201-145 millones de años)',
    descripcion: 'Era de los dinosaurios gigantes como el Brachiosaurus y el Stegosaurus. Aparición de las primeras aves, como el Archaeopteryx.'
  },
  {
    nombre: 'CRETÁCICO',
    duracion: '(hace 145-66 millones de años)',
    descripcion: 'Dinosaurios famosos como el T-Rex dominaron. Las plantas con flores comenzaron a dominar los ecosistemas.'
  },
  {
    nombre: 'EXTINCIÓN',
    duracion: '(hace 66 millones de años)',
    descripcion: 'Fin de la era de los dinosaurios. Más del 75% de las especies desaparecieron, marcando el fin de la era de los dinosaurios.'
  }
];

const nextSlide = () => {
  currentIndex.value = (currentIndex.value + 1) % dinosaurios.length;
};

const prevSlide = () => {
  currentIndex.value = (currentIndex.value - 1 + dinosaurios.length) % dinosaurios.length;
};

const goToSlide = (index) => {
  currentIndex.value = index;
  // Reiniciar autoplay al hacer click manual
  stopAutoplay();
  startAutoplay();
};

const startAutoplay = () => {
  if (!isAutoplayEnabled.value) return;

  autoplayInterval.value = setInterval(() => {
    if (!isHovering.value) {
      nextSlide();
    }
  }, autoplaySpeed.value);
};

const stopAutoplay = () => {
  if (autoplayInterval.value) {
    clearInterval(autoplayInterval.value);
    autoplayInterval.value = null;
  }
};

const handleMouseEnter = () => {
  isHovering.value = true;
  stopAutoplay();
};

const handleMouseLeave = () => {
  isHovering.value = false;
  startAutoplay();
};

const toggleAutoplay = () => {
  isAutoplayEnabled.value = !isAutoplayEnabled.value;
  if (isAutoplayEnabled.value && !isHovering.value) {
    startAutoplay();
  } else {
    stopAutoplay();
  }
};

onMounted(() => {
  startAutoplay();
});

onUnmounted(() => {
  stopAutoplay();
});
</script>

<style scoped>
/* Estilo principal */
@import url('https://fonts.googleapis.com/css2?family=Raleway&display=swap');

/* Sección de Introducción */
.bienvenida {
  display: flex;
  flex-direction: row-reverse;
  align-items: center;
  background-color: rgba(224, 221, 192, 0.9);
  flex-wrap: wrap;
}

.foto-intro {
  width: 250px;
  height: 250px;
  object-fit: cover;
  clip-path: polygon(10% 0%, 90% 0%, 100% 80%, 50% 100%, 0% 80%);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
  padding-right: 5%;
  margin-bottom: 15px;
}

.intro {
  padding: 20px;
  text-align: center;
  font-family: 'Trebuchet MS', 'Lucida Sans Unicode', 'Lucida Grande', 'Lucida Sans', Arial, sans-serif;
  flex: 1;
}

.intro h1 {
  color: #2e4d3d;
  font-size: clamp(1.3rem, 5vw, 2.5rem);
  margin-bottom: 10px;
  font-family: Impact, Haettenschweiler, 'Arial Narrow Bold', sans-serif;
}

.intro p {
  font-size: 16px;
  max-width: 800px;
  margin: 0 auto;
  line-height: 1.6;
  color: rgb(0, 0, 0);
}

/* Sección principal */
.dino-info {
  background-color: #2e4d3d;
  color: #f0ead2;
  padding: 20px;
  font-family: "Raleway", sans-serif;
  text-align: center;
  animation: fadeIn 1s ease-in;
  max-width: 100%;
  margin: 0 auto;
  box-sizing: border-box;
}

/* Línea del tiempo */
.linea-titulo {
  padding-top: 15px;
  font-family: 'Trebuchet MS', 'Lucida Sans Unicode', 'Lucida Grande', 'Lucida Sans', Arial, sans-serif;
  color: #f0ead2;
  text-shadow: rgb(0, 2, 1) 5px 5px 6px;
  font-size: clamp(1.3rem, 5vw, 2rem);
}

.timeline {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin: 50px 50px;
  padding: 20px 0;
  position: relative;
  border-top: 2px solid #ccc;
  flex-wrap: wrap;
}

.timeline-item {
  text-align: center;
  flex: 1;
  margin-bottom: 30px;
  position: relative;
  max-width: 250px;
}

.timeline-dot {
  width: 40px;
  height: 40px;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #3b250c;
  border-radius: 50%;
  border: 3px solid rgba(255, 255, 255, 0.932);
  margin: 0 auto;
  top: -10px;
}

.timeline-icon {
  color: #f9d342;
  font-size: 24px;
}

h3 {
  text-shadow: rgb(0, 2, 1) 5px 5px 6px;
  margin-top: 20px;
  font-size: clamp(0.9rem, 3vw, 1.2rem);
  color: #eefff1;
}

h4 {
  color: rgba(243, 201, 86, 0.89);
  font-size: clamp(0.8rem, 2.5vw, 1rem);
}

p {
  font-size: clamp(0.85rem, 2vw, 16px);
  color: #ffffff;
  margin-top: 5px;
}

.card-titulo {
  padding-top: 15px;
  font-family: 'Trebuchet MS', 'Lucida Sans Unicode', 'Lucida Grande', 'Lucida Sans', Arial, sans-serif;
  color: #f0ead2;
  text-shadow: rgb(0, 2, 1) 5px 5px 6px;
  font-size: clamp(1.3rem, 5vw, 2rem);
}

/* Carrusel Moderno */
.carousel-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.5rem;
  padding: 2rem 0;
  position: relative;
}

.carousel {
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
  width: 80%;
  max-width: 900px;
  margin: 0 auto;
  overflow: hidden;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 20px;
  padding: 1.5rem 0;
  backdrop-filter: blur(10px);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.1);
  transition: box-shadow 0.3s ease;
}

.carousel:hover {
  box-shadow: 0 8px 32px rgba(74, 222, 128, 0.2);
}

.carousel-track-container {
  width: 100%;
  overflow: hidden;
  border-radius: 15px;
}

.carousel-track {
  display: flex;
  transition: transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.carousel-slide {
  min-width: 100%;
  padding: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  transition: transform 0.4s ease, opacity 0.4s ease, filter 0.4s ease;
}

.carousel-slide.is-center {
  transform: scale(1.1);
  opacity: 1;
  filter: blur(0);
  animation: slideEnter 0.5s ease-out;
}

.carousel-slide.is-blurred {
  transform: scale(0.8);
  opacity: 0.4;
  filter: blur(8px);
}

@keyframes slideEnter {
  from {
    opacity: 0.5;
    filter: blur(5px);
  }
  to {
    opacity: 1;
    filter: blur(0);
  }
}

/* Botones de navegación */
.carousel-button {
  background: linear-gradient(135deg, rgba(74, 222, 128, 0.3), rgba(34, 197, 94, 0.2));
  color: #f0ead2;
  border: 2px solid rgba(74, 222, 128, 0.5);
  border-radius: 50%;
  width: 50px;
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  position: absolute;
  top: 50%;
  z-index: 10;
  transform: translateY(-50%);
  font-size: 1.5rem;
  transition: all 0.3s ease;
  backdrop-filter: blur(10px);
}

.carousel-button:hover {
  background: linear-gradient(135deg, rgba(74, 222, 128, 0.5), rgba(34, 197, 94, 0.3));
  border-color: rgba(74, 222, 128, 0.8);
  transform: translateY(-50%) scale(1.1);
  box-shadow: 0 0 20px rgba(74, 222, 128, 0.4);
}

.carousel-button:active {
  transform: translateY(-50%) scale(0.95);
}

.prev {
  left: 20px;
}

.next {
  right: 20px;
}

/* Indicadores de progreso (dots) */
.carousel-indicators {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.indicator-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  border: 2px solid rgba(74, 222, 128, 0.5);
  background: transparent;
  cursor: pointer;
  transition: all 0.3s ease;
  padding: 0;
}

.indicator-dot:hover {
  transform: scale(1.3);
  border-color: rgba(74, 222, 128, 0.8);
}

.indicator-dot.active {
  background: linear-gradient(135deg, #4ade80, #22c55e);
  border-color: #4ade80;
  box-shadow: 0 0 10px rgba(74, 222, 128, 0.6);
  animation: dotPulse 0.5s ease;
}

@keyframes dotPulse {
  0% {
    transform: scale(0.8);
  }
  50% {
    transform: scale(1.2);
  }
  100% {
    transform: scale(1);
  }
}

/* Botón de autoplay toggle */
.autoplay-toggle {
  position: absolute;
  top: 1.5rem;
  right: 1.5rem;
  width: 45px;
  height: 45px;
  border-radius: 50%;
  background: linear-gradient(135deg, rgba(251, 191, 36, 0.3), rgba(245, 158, 11, 0.2));
  border: 2px solid rgba(251, 191, 36, 0.5);
  color: #fbbf24;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.1rem;
  transition: all 0.3s ease;
  z-index: 20;
  backdrop-filter: blur(10px);
}

.autoplay-toggle:hover {
  background: linear-gradient(135deg, rgba(251, 191, 36, 0.5), rgba(245, 158, 11, 0.3));
  border-color: rgba(251, 191, 36, 0.8);
  transform: scale(1.1);
  box-shadow: 0 0 20px rgba(251, 191, 36, 0.4);
}

.autoplay-toggle:active {
  transform: scale(0.95);
}

/* Animación */
@keyframes fadeIn {
  0% {
    opacity: 0;
    transform: translateY(20px);
  }
  100% {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Responsivo */
@media (max-width: 1024px) {
  .foto-intro {
    width: 220px;
    height: 220px;
    padding-right: 3%;
  }

  .intro {
    padding: 15px;
  }

  .intro h1 {
    font-size: clamp(1.2rem, 4vw, 2rem);
  }

  .timeline {
    margin: 30px 20px;
    justify-content: center;
    gap: 1rem;
  }

  .timeline-item {
    max-width: 200px;
    flex: 0 1 45%;
  }

  .carousel {
    width: 85%;
    max-width: 700px;
  }

  .carousel-button {
    width: 48px;
    height: 48px;
  }
}

@media (max-width: 768px) {
  .intro h1 {
    font-size: clamp(1.1rem, 3.5vw, 1.5rem);
  }

  .intro p {
    font-size: clamp(0.85rem, 2.5vw, 1rem);
  }

  .timeline {
    flex-direction: column;
    align-items: center;
    margin: 20px 0;
  }

  .timeline-item {
    margin-bottom: 30px;
    text-align: center;
    max-width: 300px;
  }

  .carousel-container {
    gap: 1rem;
    padding: 1rem 0;
  }

  .carousel {
    width: 95%;
    padding: 1rem 0;
  }

  .carousel-button {
    width: 45px;
    height: 45px;
    font-size: 1.3rem;
  }

  .carousel-slide.is-center {
    transform: scale(1);
  }

  .carousel-indicators {
    gap: 0.5rem;
  }

  .indicator-dot {
    width: 10px;
    height: 10px;
  }

  .autoplay-toggle {
    width: 40px;
    height: 40px;
    font-size: 1rem;
    top: 1rem;
    right: 1rem;
  }
}

@media (max-width: 480px) {
  .dino-info {
    padding: 10px;
  }

  .intro h1 {
    font-size: 1.5rem;
  }

  .intro p {
    font-size: 0.9rem;
  }

  .foto-intro {
    width: 200px;
    height: 200px;
  }

  .timeline {
    flex-direction: column;
    align-items: center;
  }

  .timeline-item {
    margin-bottom: 15px;
  }

  .carousel-container {
    gap: 0.75rem;
    padding: 0.5rem 0;
  }

  .carousel {
    width: 100%;
    padding: 0.75rem 0;
    background: rgba(0, 0, 0, 0.15);
    border-radius: 15px;
  }

  .carousel-button {
    width: 40px;
    height: 40px;
    font-size: 1.1rem;
  }

  .prev {
    left: 10px;
  }

  .next {
    right: 10px;
  }

  .carousel-slide.is-center {
    transform: scale(1);
  }

  .carousel-indicators {
    gap: 0.4rem;
  }

  .indicator-dot {
    width: 8px;
    height: 8px;
  }

  .autoplay-toggle {
    width: 35px;
    height: 35px;
    font-size: 0.9rem;
    top: 0.75rem;
    right: 0.75rem;
  }
}

@media (max-width: 320px) {
  .dino-info {
    padding: 5px;
  }

  .bienvenida {
    flex-direction: column;
  }

  .foto-intro {
    width: 150px;
    height: 150px;
    padding-right: 0;
    margin: 10px auto;
  }

  .intro {
    padding: 10px;
  }

  .intro h1 {
    font-size: clamp(0.9rem, 2.5vw, 1.2rem);
  }

  .intro p {
    font-size: clamp(0.75rem, 2vw, 0.85rem);
    line-height: 1.4;
  }

  .linea-titulo,
  .card-titulo {
    font-size: clamp(0.9rem, 3vw, 1.2rem);
    padding-top: 10px;
  }

  h3 {
    font-size: clamp(0.75rem, 2.5vw, 0.9rem);
    margin-top: 10px;
  }

  h4 {
    font-size: clamp(0.65rem, 2vw, 0.75rem);
  }

  p {
    font-size: clamp(0.7rem, 1.8vw, 0.8rem);
  }

  .timeline {
    margin: 15px 5px;
    padding: 10px 0;
  }

  .timeline-item {
    margin-bottom: 15px;
    max-width: 100%;
  }

  .carousel-container {
    gap: 0.5rem;
    padding: 0;
  }

  .carousel {
    width: 100%;
    max-width: 100%;
    padding: 0.5rem 0;
    border-radius: 10px;
  }

  .carousel-button {
    width: 35px;
    height: 35px;
    font-size: 0.9rem;
  }

  .prev {
    left: 5px;
  }

  .next {
    right: 5px;
  }

  .carousel-indicators {
    gap: 0.3rem;
  }

  .indicator-dot {
    width: 6px;
    height: 6px;
  }

  .autoplay-toggle {
    width: 30px;
    height: 30px;
    font-size: 0.8rem;
    top: 0.5rem;
    right: 0.5rem;
  }
}
</style>
