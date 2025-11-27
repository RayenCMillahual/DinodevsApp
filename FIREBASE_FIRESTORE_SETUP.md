# 🔥 Firebase Firestore - Guía Completa de Integración

## 1. Instalación de Firebase SDK

### Instalar el paquete de Firebase

```bash
npm install firebase
```

### Verificar que esté instalado

```bash
npm ls firebase
```

---

## 2. Configuración de Firebase Console

### Paso 1: Crear un proyecto en Firebase

1. Ve a [Firebase Console](https://console.firebase.google.com)
2. Click en "Add project"
3. Ingresa un nombre (ej: "dinosdevs")
4. Completa los pasos de configuración
5. Click en "Create project"

### Paso 2: Obtener las credenciales

1. En tu proyecto, haz click en **Settings** (engranaje)
2. Ve a **Project Settings**
3. En la sección "Your apps", click en **Web** (icono `</>`)
4. Registra tu app (nombre: "DinosDevs Frontend")
5. Copia el objeto de configuración que te muestra

```javascript
const firebaseConfig = {
  apiKey: "AIzaSyD...",
  authDomain: "tu-proyecto.firebaseapp.com",
  projectId: "tu-proyecto",
  storageBucket: "tu-proyecto.appspot.com",
  messagingSenderId: "12345...",
  appId: "1:12345...:web:abcd..."
}
```

### Paso 3: Habilitar Firestore Database

1. En Firebase Console, ve a **Firestore Database**
2. Click en **Create Database**
3. Elige: **Start in production mode**
4. Selecciona la región (ej: `us-central1`)
5. Click en **Enable**

### Paso 4: Configurar reglas de Firestore

1. Ve a **Firestore Database** → **Rules**
2. Reemplaza el contenido con estas reglas:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Usuarios pueden leer su propio documento
    match /users/{userId} {
      allow read: if request.auth.uid == userId;
      allow create, update: if request.auth.uid == userId;
    }

    // Cualquiera autenticado puede guardar puntuaciones
    match /scores/{scoreId} {
      allow create: if request.auth != null;
      allow read: if request.auth != null;
    }
  }
}
```

3. Click en **Publish**

---

## 3. Variables de Entorno

### Crear archivo `.env.local`

En la raíz del proyecto `frontend`, crea o edita `.env.local`:

```bash
# Firebase Configuration
VITE_FIREBASE_API_KEY=AIzaSyD...
VITE_FIREBASE_AUTH_DOMAIN=tu-proyecto.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=tu-proyecto
VITE_FIREBASE_STORAGE_BUCKET=tu-proyecto.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=12345...
VITE_FIREBASE_APP_ID=1:12345...:web:abcd...

# Auth0 (ya existentes)
VITE_AUTH0_DOMAIN=tu-dominio.auth0.com
VITE_AUTH0_CLIENT_ID=abc123...
VITE_AUTH0_AUDIENCE=https://tu-api.com
VITE_API_BASE=http://localhost:3000/api
```

### Obtener las credenciales de Firebase

1. Abre Firebase Console
2. Settings → Project Settings
3. En "Your apps", busca tu app web
4. Copia la configuración que necesitas

---

## 4. Estructura de Firestore

### Base de Datos

```
firestore
├── users/
│   └── {userId}
│       ├── email: "usuario@ejemplo.com"
│       ├── displayName: "Juan"
│       ├── photoURL: "https://..."
│       ├── totalPoints: 5250
│       ├── totalGamesPlayed: 15
│       ├── totalWins: 8
│       ├── createdAt: timestamp
│       ├── lastGameDate: timestamp
│       └── gameStats: {
│           memory: {
│             games: 5,
│             wins: 3,
│             bestScore: 1450,
│             totalPoints: 5400
│           },
│           trivia: { ... },
│           puzzle: { ... },
│           race: { ... }
│         }
│
└── scores/
    └── {scoreId}
        ├── userId: "{userId}"
        ├── gameType: "memory"
        ├── score: 1250
        ├── won: true
        ├── timestamp: timestamp
        └── gameData: { difficulty: "easy", ... }
```

---

## 5. Cómo Usar en tu Código

### Opción A: Usar el composable `useFirestoreScores`

#### En un componente de juego:

```vue
<template>
  <div class="game">
    <!-- Tu juego aquí -->
    <div>Puntos: {{ totalPoints }}</div>
    <button @click="finishGame">Terminar</button>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useFirestoreScores } from '@/composables/useFirestoreScores'

const { saveScore, totalPoints, loading } = useFirestoreScores()

const gameScore = ref(1250)

const finishGame = async () => {
  try {
    await saveScore('memory', gameScore.value, true, {
      difficulty: 'normal',
      timeSpent: 45
    })

    console.log('✅ Puntuación guardada!')
  } catch (error) {
    console.error('❌ Error:', error)
  }
}
</script>
```

### Opción B: Usar el servicio directamente

```javascript
import { saveGameScore, getUserProfile } from '@/services/firestoreService'

const userId = 'auth0|123456'

// Guardar puntuación
await saveGameScore(userId, 'memory', {
  score: 1250,
  won: true,
  gameData: { duration: 45 }
})

// Obtener perfil
const profile = await getUserProfile(userId)
console.log('Puntos totales:', profile.totalPoints)
```

---

## 6. Integración en Juegos

### Paso 1: Importar el composable

```javascript
import { useFirestoreScores } from '@/composables/useFirestoreScores'

const { saveScore, totalPoints } = useFirestoreScores()
```

### Paso 2: Guardar puntuación cuando termina el juego

```javascript
// Cuando el juego termina
const handleGameEnd = async (finalScore, didWin) => {
  try {
    await saveScore('memory', finalScore, didWin, {
      attempts: attemptCount,
      timeUsed: 60 - timeRemaining
    })

    // Mostrar mensaje de éxito
    console.log('✅ Puntuación guardada en Firestore!')
  } catch (error) {
    console.error('Error guardando puntuación:', error)
  }
}
```

### Paso 3: Mostrar puntos actualizados

```javascript
// En el template
<div class="user-stats">
  <p>Puntos totales: {{ totalPoints }}</p>
  <p>Juegos jugados: {{ totalGamesPlayed }}</p>
  <p>Victorias: {{ totalWins }}</p>
  <p>Tasa de victoria: {{ winRate }}%</p>
</div>
```

---

## 7. Métodos Disponibles

### Guardado y Carga

```javascript
// Guardar puntuación
await saveScore('memory', 1250, true, { data })

// Cargar puntuaciones del usuario
await loadUserScores('memory')  // De un juego específico
await loadUserScores()          // De todos los juegos

// Cargar leaderboards
await loadGameLeaderboard('memory')  // Top 10 del juego
await loadGlobalLeaderboard()        // Top 10 global

// Cargar estadísticas
await loadGameStats('memory')  // Stats de un juego
```

### Actualización

```javascript
// Agregar puntos directos
await addPoints(100)

// Refrescar datos del usuario
await refreshUserProfile()
```

---

## 8. Estructura de Datos de Puntuación

### Al guardar una puntuación:

```javascript
await saveScore(gameType, score, won, gameData)

// Ejemplo:
await saveScore('memory', 1450, true, {
  difficulty: 'normal',
  attempts: 8,
  timeUsed: 45,
  cardsMatched: 3
})
```

### Lo que sucede automáticamente:

1. **Se crea** un documento en `scores/{scoreId}`
2. **Se actualiza** `users/{userId}` con:
   - `totalPoints` += score
   - `totalGamesPlayed` += 1
   - Si ganó: `totalWins` += 1
   - `gameStats.{gameType}.games` += 1
   - `gameStats.{gameType}.totalPoints` += score
   - Si es mejor puntuación: `gameStats.{gameType}.bestScore` = score

---

## 9. Leaderboards

### Obtener leaderboard de un juego

```javascript
const { loadGameLeaderboard, gameLeaderboard } = useFirestoreScores()

await loadGameLeaderboard('memory')

// gameLeaderboard.value es ahora:
// [
//   { position: 1, displayName: "Juan", score: 1850, ... },
//   { position: 2, displayName: "María", score: 1750, ... },
//   ...
// ]
```

### Mostrar en template

```vue
<div class="leaderboard">
  <div v-for="player in gameLeaderboard" :key="player.userId" class="player">
    <span class="position">{{ player.position }}º</span>
    <span class="name">{{ player.displayName }}</span>
    <span class="score">{{ player.score }}</span>
  </div>
</div>
```

---

## 10. Ejemplo Completo: Memory Game

### Archivo: `MemoryGame.vue`

```vue
<template>
  <div class="memory-game">
    <div class="stats">
      <p>Puntos: {{ totalPoints }}</p>
      <p>Juegos: {{ totalGamesPlayed }}</p>
      <p>Victorias: {{ totalWins }}</p>
    </div>

    <!-- Tu juego -->
    <div class="game-board">
      <!-- Tarjetas del juego -->
    </div>

    <!-- Resultado -->
    <div v-if="gameFinished" class="result">
      <h2>{{ resultMessage }}</h2>
      <p>Puntos ganados: {{ finalScore }}</p>
      <button @click="playAgain">Jugar de nuevo</button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useFirestoreScores } from '@/composables/useFirestoreScores'

const { saveScore, totalPoints, totalGamesPlayed, totalWins } = useFirestoreScores()

const gameFinished = ref(false)
const finalScore = ref(0)
const resultMessage = ref('')

const handleGameFinish = async (score, won) => {
  finalScore.value = score
  resultMessage.value = won ? '¡Ganaste!' : 'Intentarlo de nuevo'

  try {
    // Guardar en Firestore
    await saveScore('memory', score, won, {
      attempts: 8,
      timeUsed: 45
    })

    gameFinished.value = true
  } catch (error) {
    console.error('Error guardando puntuación:', error)
  }
}

const playAgain = () => {
  gameFinished.value = false
  // Reiniciar juego
}
</script>
```

---

## 11. Troubleshooting

### Error: "No access to document"

**Problema**: Las reglas de Firestore no permiten el acceso

**Solución**: Asegúrate de que las reglas permitan a usuarios autenticados

```javascript
match /scores/{scoreId} {
  allow create: if request.auth != null;
}
```

### Error: "Firebase is not initialized"

**Problema**: Las variables de entorno no están configuradas

**Solución**: Verifica que `.env.local` tenga todas las credenciales correctas

### Error: "User not found"

**Problema**: El perfil del usuario no se creó

**Solución**: El composable `initializeUserProfile()` se ejecuta automáticamente en `onMounted()`. Asegúrate de usar `useFirestoreScores()` en tu componente.

---

## 12. Checklist de Implementación

- [ ] Instalar Firebase SDK (`npm install firebase`)
- [ ] Crear proyecto en Firebase Console
- [ ] Obtener credenciales de Firebase
- [ ] Crear archivo `.env.local` con las credenciales
- [ ] Habilitar Firestore Database
- [ ] Configurar reglas de Firestore
- [ ] Archivo `firebase.js` creado ✓
- [ ] Servicio `firestoreService.js` creado ✓
- [ ] Composable `useFirestoreScores.js` creado ✓
- [ ] Integrar en Memory Game
- [ ] Integrar en Trivia Game
- [ ] Integrar en Puzzle Game
- [ ] Integrar en Race Game
- [ ] Crear componente Leaderboard
- [ ] Crear componente de estadísticas del usuario

---

## 13. Resumen

```javascript
// 1. Importar el composable
import { useFirestoreScores } from '@/composables/useFirestoreScores'

// 2. Usar en tu componente
const { saveScore, totalPoints, loadGameLeaderboard } = useFirestoreScores()

// 3. Guardar puntuación cuando termina el juego
await saveScore('memory', 1250, true)

// 4. Mostrar puntos actualizados
<p>Puntos: {{ totalPoints }}</p>
```

¡Eso es todo! Firestore está integrando y guardando automáticamente las puntuaciones de cada usuario. 🔥✨
