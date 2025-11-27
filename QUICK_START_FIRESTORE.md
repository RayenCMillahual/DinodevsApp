# 🚀 Quick Start - Firebase Firestore en 5 Minutos

## ⚡ Configuración Rápida

### 1. Instalar Firebase (1 minuto)

```bash
npm install firebase
```

### 2. Agregar Credenciales (1 minuto)

Ve a `frontend/.env.local` y añade:

```bash
VITE_FIREBASE_API_KEY=tu_api_key_aqui
VITE_FIREBASE_AUTH_DOMAIN=tu-proyecto.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=tu-proyecto
VITE_FIREBASE_STORAGE_BUCKET=tu-proyecto.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abcdef123456
```

**¿Cómo obtenerlas?**
1. Firebase Console → Tu Proyecto → Settings
2. Copia el objeto de configuración de tu app web

### 3. Usar en tu Juego (2 minutos)

En **MemoryGame.vue** (o tu juego):

```vue
<script setup>
import { useFirestoreScores } from '@/composables/useFirestoreScores'

const { saveScore, totalPoints } = useFirestoreScores()

// Cuando termina el juego:
const handleGameEnd = async () => {
  await saveScore('memory', 1250, true)
  // ✅ Puntuación guardada en Firestore
}
</script>

<template>
  <div>
    <p>Puntos: {{ totalPoints }}</p>
    <button @click="handleGameEnd">Terminar Juego</button>
  </div>
</template>
```

### 4. Mostrar Leaderboard (1 minuto)

En cualquier página:

```vue
<template>
  <FirestoreLeaderboard />
</template>

<script setup>
import FirestoreLeaderboard from '@/components/FirestoreLeaderboard.vue'
</script>
```

---

## ✅ ¡Eso es Todo!

Ahora cada usuario:
- ✅ Acumula puntos automáticamente
- ✅ Se guardan en Firestore en tiempo real
- ✅ Aparece en los leaderboards
- ✅ Ve sus estadísticas actualizadas

---

## 📊 Métodos Disponibles

```javascript
// Composable para usar en cualquier componente
const {
  saveScore(gameType, score, won, gameData),    // Guardar puntuación
  loadGameLeaderboard(gameType),                 // Obtener ranking
  loadGlobalLeaderboard(),                       // Ranking global
  loadGameStats(gameType),                       // Estadísticas
  totalPoints,                                    // Puntos totales
  totalGamesPlayed,                              // Juegos jugados
  totalWins,                                     // Victorias
  winRate                                        // Tasa de victoria
} = useFirestoreScores()
```

---

## 🎮 Integración por Juego

### Memory Game
```javascript
await saveScore('memory', score, won)
```

### Trivia Game
```javascript
await saveScore('trivia', score, won)
```

### Puzzle Game
```javascript
await saveScore('puzzle', score, won)
```

### Race Game
```javascript
await saveScore('race', score, won)
```

---

## 🎁 Componentes Listos

### UserStatsPanel
Muestra las estadísticas del usuario:
```vue
<UserStatsPanel />
```

### FirestoreLeaderboard
Muestra los rankings:
```vue
<FirestoreLeaderboard />
```

---

## 🔥 Firebase Console

1. Abre [console.firebase.google.com](https://console.firebase.google.com)
2. Crea un proyecto (o usa uno existente)
3. Ve a **Firestore Database**
4. Click en **Create Database**
5. Elige **Production mode**
6. ¡Listo!

---

## ❓ Preguntas Frecuentes

**P: ¿Dónde se guardan las puntuaciones?**
R: En Firestore de Firebase, automáticamente en `users/{userId}` y `scores/{scoreId}`

**P: ¿Cómo veo los datos en Firestore?**
R: Firebase Console → Firestore Database → colecciones

**P: ¿Se actualiza en tiempo real?**
R: Sí, Firestore es en tiempo real. Los leaderboards se actualizan al instante.

**P: ¿Necesito backend?**
R: No, Firestore maneja todo. Solo necesitas las credenciales en `.env.local`

**P: ¿Es seguro?**
R: Sí, usa Auth0 + reglas de Firestore para proteger los datos

---

## 📈 Ejemplo Completo

```vue
<template>
  <div class="game-container">
    <!-- Mostrar puntos actuales -->
    <h1>Puntos: {{ totalPoints }}</h1>

    <!-- Juego aquí -->
    <div class="game-board">
      <!-- Tu juego -->
    </div>

    <!-- Resultado -->
    <button @click="finishGame" v-if="!gameOver">Terminar</button>

    <!-- Leaderboard -->
    <FirestoreLeaderboard v-if="gameOver" />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useFirestoreScores } from '@/composables/useFirestoreScores'
import FirestoreLeaderboard from '@/components/FirestoreLeaderboard.vue'

const { saveScore, totalPoints } = useFirestoreScores()
const gameOver = ref(false)
const finalScore = ref(0)

const finishGame = async () => {
  finalScore.value = 1250
  await saveScore('memory', finalScore.value, true)
  gameOver.value = true
}
</script>
```

---

## 🎉 ¡Ya Está!

Tienes un sistema completo de:
- ✅ Guardado de puntuaciones
- ✅ Leaderboards en tiempo real
- ✅ Estadísticas por usuario
- ✅ Sincronización con Auth0

**¡Solo integra en tus juegos y disfruta!** 🚀
