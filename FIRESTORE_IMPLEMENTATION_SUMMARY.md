# 🔥 Firebase Firestore - Implementación Completa

## 📋 Resumen de lo Implementado

Has recibido un **sistema completo de puntuaciones con Firebase Firestore** que se integra perfectamente con tu Auth0. Aquí está todo lo que está listo para usar:

---

## 📁 Archivos Creados

### 1. **firebase.js** - Configuración de Firebase
**Ubicación**: `frontend/src/config/firebase.js`

```javascript
// Inicializa Firebase y Firestore
import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'

// Exporta la instancia de Firestore
export const db = getFirestore(app)
```

**Lo que hace**:
- Conecta tu app de Vue con Firebase
- Inicializa Firestore
- Gestiona las credenciales desde `.env.local`

---

### 2. **firestoreService.js** - Servicio de Firestore
**Ubicación**: `frontend/src/services/firestoreService.js`

**Funciones principales**:

```javascript
// Crear/obtener perfil de usuario
createUserProfile(userId, userData)
getUserProfile(userId)

// Guardar y cargar puntuaciones
saveGameScore(userId, gameType, scoreData)
getUserScores(userId, gameType)

// Leaderboards
getGameLeaderboard(gameType)      // Top 10 de un juego
getGlobalLeaderboard()             // Top 10 global

// Estadísticas
getGameStats(userId, gameType)    // Stats detalladas

// Otros
updateUserPoints(userId, points)
resetUserStats(userId)
```

---

### 3. **useFirestoreScores.js** - Composable
**Ubicación**: `frontend/src/composables/useFirestoreScores.js`

**El composable que usarás en tus componentes**:

```javascript
// En tu componente
const {
  saveScore,           // Guardar puntuación
  totalPoints,         // Puntos totales (computed)
  totalGamesPlayed,    // Juegos jugados (computed)
  totalWins,          // Victorias (computed)
  winRate,            // Tasa de victoria (computed)
  userProfile,        // Perfil del usuario (ref)
  loading,            // Loading state (ref)
  error,              // Error messages (ref)

  // Métodos
  loadUserScores,
  loadGameLeaderboard,
  loadGlobalLeaderboard,
  loadGameStats,
  refreshUserProfile
} = useFirestoreScores()
```

---

### 4. **FirestoreLeaderboard.vue** - Componente de Rankings
**Ubicación**: `frontend/src/components/FirestoreLeaderboard.vue`

**Características**:
- ✅ Leaderboard global (top 10 usuarios)
- ✅ Leaderboards por juego (memory, trivia, puzzle, race)
- ✅ Tabs para cambiar entre leaderboards
- ✅ Medallas (🥇🥈🥉) para los top 3
- ✅ Avatar de usuarios
- ✅ Botón para refrescar en tiempo real
- ✅ 100% responsive

**Cómo usarlo**:
```vue
<template>
  <FirestoreLeaderboard />
</template>

<script setup>
import FirestoreLeaderboard from '@/components/FirestoreLeaderboard.vue'
</script>
```

---

### 5. **UserStatsPanel.vue** - Panel de Estadísticas
**Ubicación**: `frontend/src/components/UserStatsPanel.vue`

**Características**:
- ✅ Info del usuario (avatar, nombre, email)
- ✅ 4 tarjetas: Puntos totales, Juegos, Victorias, Tasa victoria
- ✅ Detalles por juego (mejor puntuación, promedio, etc)
- ✅ Actualización automática
- ✅ Estilos glassmorphism

**Cómo usarlo**:
```vue
<template>
  <UserStatsPanel />
</template>

<script setup>
import UserStatsPanel from '@/components/UserStatsPanel.vue'
</script>
```

---

## 🚀 Cómo Usar - Pasos Rápidos

### PASO 1: Configurar Firebase Console
1. Ve a [Firebase Console](https://console.firebase.google.com)
2. Crea un proyecto (o usa uno existente)
3. Habilita **Firestore Database**
4. Copia las credenciales en `.env.local`:

```bash
VITE_FIREBASE_API_KEY=AIzaSyD...
VITE_FIREBASE_AUTH_DOMAIN=tu-proyecto.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=tu-proyecto
VITE_FIREBASE_STORAGE_BUCKET=tu-proyecto.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=12345...
VITE_FIREBASE_APP_ID=1:12345...:web:abcd...
```

### PASO 2: Instalar Firebase SDK
```bash
npm install firebase
```

### PASO 3: Usar en tus Juegos

En **MemoryGame.vue** (o cualquier juego):

```vue
<script setup>
import { useFirestoreScores } from '@/composables/useFirestoreScores'

const { saveScore } = useFirestoreScores()

// Cuando termina el juego:
const handleGameFinish = async (finalScore, didWin) => {
  await saveScore('memory', finalScore, didWin, {
    attempts: 8,
    timeUsed: 45
  })
}
</script>
```

### PASO 4: Mostrar Puntuaciones

En tu página de **Información** o **Perfil**:

```vue
<template>
  <div>
    <UserStatsPanel />
    <FirestoreLeaderboard />
  </div>
</template>

<script setup>
import UserStatsPanel from '@/components/UserStatsPanel.vue'
import FirestoreLeaderboard from '@/components/FirestoreLeaderboard.vue'
</script>
```

---

## 📊 Estructura de Firestore

```
firestore
├── users/{userId}
│   ├── email: string
│   ├── displayName: string
│   ├── totalPoints: number (0)
│   ├── totalGamesPlayed: number (0)
│   ├── totalWins: number (0)
│   ├── createdAt: timestamp
│   ├── lastGameDate: timestamp
│   └── gameStats: {
│       memory: { games, wins, bestScore, totalPoints },
│       trivia: { games, wins, bestScore, totalPoints },
│       puzzle: { games, wins, bestScore, totalPoints },
│       race: { games, wins, bestScore, totalPoints }
│     }
│
└── scores/{scoreId}
    ├── userId: string
    ├── gameType: string
    ├── score: number
    ├── won: boolean
    ├── timestamp: timestamp
    └── gameData: object
```

---

## 🎯 Flujo de Datos

### Cuando un usuario termina un juego:

```
1. Usuario termina Memory Game
   ↓
2. saveScore('memory', 1250, true) se ejecuta
   ↓
3. Firestore recibe la puntuación:
   - Crea doc en scores/{scoreId}
   - Actualiza users/{userId} con:
     * totalPoints += 1250
     * totalGamesPlayed += 1
     * totalWins += 1 (si ganó)
     * gameStats.memory.games += 1
     * gameStats.memory.totalPoints += 1250
     * etc...
   ↓
4. El composable recarga automáticamente
   ↓
5. Las tarjetas de estadísticas se actualizan
```

---

## 💡 Ejemplos de Uso

### Guardar Puntuación en un Juego

```javascript
const { saveScore } = useFirestoreScores()

const endGame = async (score, won) => {
  try {
    await saveScore('trivia', score, won, {
      questionsCorrect: 8,
      totalQuestions: 10,
      averageTime: 3.5
    })

    console.log('✅ Puntuación guardada en Firestore')
  } catch (error) {
    console.error('❌ Error:', error)
  }
}
```

### Obtener Stats de un Jugador

```javascript
const { loadGameStats, gameStats } = useFirestoreScores()

await loadGameStats('memory')

console.log(gameStats.value.memory)
// {
//   gameType: 'memory',
//   games: 5,
//   wins: 3,
//   bestScore: 1450,
//   totalPoints: 5400,
//   winRate: 60,
//   averageScore: 1080
// }
```

### Cargar Leaderboard

```javascript
const { loadGameLeaderboard, gameLeaderboard } = useFirestoreScores()

await loadGameLeaderboard('memory')

gameLeaderboard.value.forEach((player, index) => {
  console.log(`${index + 1}. ${player.displayName}: ${player.score}`)
})
```

---

## 🔒 Reglas de Firestore (Seguridad)

Las reglas están en **FIREBASE CONSOLE → Firestore → Rules**:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Usuarios pueden leer/escribir su propio documento
    match /users/{userId} {
      allow read: if request.auth.uid == userId;
      allow create, update: if request.auth.uid == userId;
    }

    // Cualquiera autenticado puede guardar/leer puntuaciones
    match /scores/{scoreId} {
      allow create: if request.auth != null;
      allow read: if request.auth != null;
    }
  }
}
```

---

## 📱 Componentes Listos para Usar

### 1. FirestoreLeaderboard
- Leaderboards completos
- Todos los juegos
- Top 10 global
- Actualización en tiempo real

### 2. UserStatsPanel
- Perfil del usuario
- Estadísticas principales
- Detalles por juego
- Actualizaciones automáticas

### 3. useFirestoreScores (Composable)
- Manejo de datos
- Métodos reactivos
- Estados automáticos
- Computados para datos clave

---

## ✅ Checklist de Implementación

- [ ] Instalar Firebase SDK: `npm install firebase`
- [ ] Crear proyecto en Firebase Console
- [ ] Habilitar Firestore Database
- [ ] Copiar credenciales en `.env.local`
- [ ] Configurar reglas de Firestore
- [ ] Integrar `saveScore()` en Memory Game
- [ ] Integrar `saveScore()` en Trivia Game
- [ ] Integrar `saveScore()` en Puzzle Game
- [ ] Integrar `saveScore()` en Race Game
- [ ] Agregar `FirestoreLeaderboard` a una página
- [ ] Agregar `UserStatsPanel` a una página
- [ ] Probar guardado de puntuaciones
- [ ] Verificar que se actualicen leaderboards

---

## 🐛 Troubleshooting

### Error: "No access to document"
**Problema**: Reglas de Firestore incorrectas

**Solución**: Verifica las reglas en Firebase Console

### Error: "Firebase is not initialized"
**Problema**: Credenciales en `.env.local` incorrectas o faltantes

**Solución**: Copia las credenciales correctamente

### Error: "User not found"
**Problema**: El perfil del usuario no se creó automáticamente

**Solución**: El composable lo hace automáticamente en `onMounted()`, asegúrate de usarlo

### No aparecen puntos en Firestore
**Problema**: No estás llamando a `saveScore()` cuando termina el juego

**Solución**: Agrega `await saveScore(...)` en el handler de fin de juego

---

## 🎓 Próximos Pasos

### 1. Integrar en Juegos
En cada juego, cuando termina:
```javascript
await saveScore(gameType, finalScore, didWin, gameData)
```

### 2. Crear Página de Rankings
Crea una nueva vista que muestre:
- `<FirestoreLeaderboard />`

### 3. Crear Página de Perfil
Crea una nueva vista que muestre:
- `<UserStatsPanel />`
- Historial de puntuaciones
- Badges/Logros

### 4. Agregar Notificaciones
Cuando se guarda una puntuación:
- Mostrar Toast con feedback
- Reproducir sonido de éxito
- Actualizar UI automáticamente

---

## 📚 Documentación Completa

Para más detalles, consulta:
- **FIREBASE_FIRESTORE_SETUP.md** - Guía paso a paso de configuración
- **Código fuente** - Archivos en `src/services/` y `src/composables/`

---

## 🌟 Lo que conseguiste

✅ Sistema completo de puntuaciones
✅ Guardado automático en Firestore
✅ Leaderboards en tiempo real
✅ Estadísticas por usuario y por juego
✅ Componentes listos para usar
✅ Integración con Auth0
✅ 100% Responsive
✅ Estilos modernos glasmorphism
✅ Seguridad con reglas de Firestore

---

## 🚀 ¡Listo para Empezar!

Ahora tienes todo para:
1. Que cada usuario acumule puntos
2. Que los puntos se guarden automáticamente en Firestore
3. Ver leaderboards en tiempo real
4. Comparar estadísticas con otros jugadores

**¡Solo necesitas conectar los juegos y configurar Firebase!** 🔥✨
