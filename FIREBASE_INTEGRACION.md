# 🔥 INTEGRACIÓN FIREBASE - ESTADO ACTUAL

## 📊 RESUMEN

Tu proyecto DinosDevs ahora tiene **3 formas de usar Firebase**:

1. ✅ **Firebase Firestore** - Base de datos NoSQL en la nube
2. ✅ **Firebase Storage** - Almacenamiento de archivos
3. ✅ **Firebase Authentication** - Autenticación (opcional junto con Auth0)

---

## 📁 ARCHIVOS NUEVOS CREADOS

### 1. **`frontend/src/config/firebase.js`** (Configuración)
```javascript
// Inicializa Firebase
// Conecta con emuladores en desarrollo
// Exporta: app, auth, db, storage
```

### 2. **`frontend/src/services/firestoreService.js`** (Servicio Firestore)
```javascript
// saveGameScore()           - Guardar puntuación de juego
// getUserGameScores()       - Obtener historial de juegos
// getUserGameStats()        - Obtener estadísticas de juegos
// getUserGeneralStats()     - Estadísticas generales del usuario
// getGameLeaderboard()      - Obtener top 10 jugadores
// createUserProfile()       - Crear perfil de usuario
// getUserProfile()          - Obtener datos del usuario
```

---

## 🚀 CÓMO USAR FIREBASE EN TU PROYECTO

### OPCIÓN 1: Mantener Auth0 + Firebase Firestore (RECOMENDADO)

**Ventaja:** Lo mejor de ambos mundos
- Auth0 maneja la autenticación (login/logout/seguridad)
- Firebase Firestore maneja los datos (puntuaciones, estadísticas)

**Implementación en DinoJuegos.vue:**

```javascript
// ANTES (usando Express Functions)
const response = await fetch(`${API_BASE}/games/memory/score`, {
  method: 'POST',
  headers: { Authorization: `Bearer ${token}` },
  body: JSON.stringify(scoreData)
})

// DESPUÉS (usando Firebase Firestore)
import { saveGameScore } from '@/services/firestoreService'

async function onGameFinished(scoreData) {
  try {
    // Obtener ID del usuario desde Auth0
    const userId = user.value.sub

    // Guardar en Firebase Firestore
    await saveGameScore(userId, 'memory', {
      score: scoreData.score,
      timeRemaining: scoreData.timeRemaining,
      attempts: scoreData.attempts,
      completed: true
    })

    // Recargar estadísticas
    const stats = await getUserGeneralStats(userId)
    console.log('Estadísticas actualizadas:', stats)
  } catch (error) {
    console.error('Error guardando puntuación:', error)
  }
}
```

### OPCIÓN 2: Cambiar Completamente a Firebase

**Ventaja:** Un solo proveedor (Firebase)
- Firebase Auth para login
- Firebase Firestore para datos
- Más simple, menos dependencias

**Pasos:**
1. Cambiar componente Login para usar Firebase Auth
2. Actualizar App.vue para usar getAuth() de Firebase
3. Eliminar dependencia de Auth0
4. Usar los servicios de Firestore directamente

---

## 🔑 CONFIGURACIÓN PASO A PASO

### PASO 1: Crear Proyecto Firebase
→ Seguir `FIREBASE_SETUP_GUIA.md`

### PASO 2: Actualizar Variables de Entorno
En `frontend/.env`:

```env
# Firebase
VITE_FIREBASE_API_KEY=Tu_API_Key
VITE_FIREBASE_AUTH_DOMAIN=tu-proyecto.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=tu-proyecto
VITE_FIREBASE_STORAGE_BUCKET=tu-proyecto.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123
```

### PASO 3: Instalar Firebase SDK

```bash
cd frontend
npm install firebase
```

### PASO 4: Verificar Instalación

```bash
npm run dev
# Abre DevTools (F12) > Console
# Deberías ver mensajes de Firebase conectado
```

---

## 📊 ESTRUCTURA DE DATOS EN FIRESTORE

### Ejemplo Completo:

```
firestore/
└── users/
    └── auth0|1a2b3c4d5e6f7g8h9i0j/
        ├── profile: {
        │   uid: "auth0|1a2b3c4d5e6f7g8h9i0j",
        │   email: "usuario@example.com",
        │   name: "Usuario",
        │   avatar: null,
        │   createdAt: Timestamp(2024-11-28T15:30:00Z),
        │   updatedAt: Timestamp(2024-11-28T15:30:00Z)
        │ }
        │
        ├── gameScores/
        │   ├── memory/
        │   │   └── scores/
        │   │       ├── abc123def: {
        │   │       │   score: 150,
        │   │       │   timeRemaining: 25,
        │   │       │   attempts: 3,
        │   │       │   completed: true,
        │   │       │   game: "memory",
        │   │       │   timestamp: Timestamp(2024-11-28T16:00:00Z)
        │   │       │ }
        │   │       └── xyz789uvw: { ... }
        │   │
        │   ├── trivia/
        │   │   └── scores/
        │   │       └── abc456: { score: 40, accuracy: 80, ... }
        │   │
        │   ├── puzzle/
        │   │   └── scores/
        │   │       └── abc789: { score: 100, level: 2, ... }
        │   │
        │   └── runner/
        │       └── scores/
        │           └── abc012: { score: 5000, distance: 500, ... }
        │
        └── gameStats/
            ├── memory: {
            │   game: "memory",
            │   bestScore: 200,
            │   averageScore: 175,
            │   totalGames: 5,
            │   lastScore: 200,
            │   lastPlayedAt: Timestamp(2024-11-28T16:30:00Z),
            │   updatedAt: Timestamp(2024-11-28T16:30:00Z)
            │ }
            ├── trivia: { ... }
            ├── puzzle: { ... }
            └── runner: { ... }
```

---

## 🔐 REGLAS DE SEGURIDAD DE FIRESTORE

Las reglas están configuradas para:

✅ Cada usuario solo puede ver/modificar sus propios datos
✅ Las estadísticas se leen globalmente (para leaderboard)
✅ Solo usuarios autenticados pueden escribir

**Archivo:** `FIREBASE_SETUP_GUIA.md` → Sección "Reglas de Seguridad"

---

## 🎮 INTEGRACIÓN CON JUEGOS

### Memory Game

```javascript
// En MemoryGame.vue
const { saveGameScore } = await import('@/services/firestoreService')

async function finishGame() {
  const userId = user.value.sub // Desde Auth0
  await saveGameScore(userId, 'memory', {
    score: score.value,
    timeRemaining: timeRemaining.value,
    attempts: attemptCount.value,
    completed: true
  })
}
```

### Trivia Game

```javascript
async function finishGame() {
  const userId = user.value.sub
  await saveGameScore(userId, 'trivia', {
    score: score.value,
    maxScore: questions.length * 10,
    accuracy: accuracy.value
  })
}
```

### Puzzle Game

```javascript
async function nextLevel() {
  if (currentLevel.value < 3) {
    const userId = user.value.sub
    await saveGameScore(userId, 'puzzle', {
      score: currentLevel.value * 100,
      level: currentLevel.value,
      completed: true
    })
    // Ir al siguiente nivel
  }
}
```

### Dino Runner

```javascript
async function endGame() {
  const userId = user.value.sub
  await saveGameScore(userId, 'runner', {
    score: score.value,
    distance: distance.value,
    obstaclesAvoided: obstaclesAvoided.value
  })
}
```

---

## 📈 ACTUALIZAR ESTADÍSTICAS EN TIEMPO REAL

```javascript
import { getUserGeneralStats } from '@/services/firestoreService'

async function loadUserStats() {
  const stats = await getUserGeneralStats(user.value.sub)
  console.log('Puntuación más alta:', stats.bestGameScore)
  console.log('Total de juegos:', stats.totalGamesPlayed)
  console.log('Promedio:', stats.averageScoreOverall)
}
```

---

## 🏆 OBTENER LEADERBOARD

```javascript
import { getGameLeaderboard } from '@/services/firestoreService'

async function loadLeaderboard() {
  const top10 = await getGameLeaderboard('memory', 'all', 10)
  console.log(top10)
  // [
  //   { rank: 1, username: "Player_xyz", score: 500, ... },
  //   { rank: 2, username: "Player_abc", score: 450, ... },
  //   ...
  // ]
}
```

---

## ✅ CHECKLIST DE IMPLEMENTACIÓN

- [ ] Crear proyecto Firebase en console.firebase.google.com
- [ ] Copiar credenciales Firebase
- [ ] Actualizar `frontend/.env` con credenciales
- [ ] Ejecutar `npm install firebase` en frontend
- [ ] Verificar que `frontend/src/config/firebase.js` existe
- [ ] Verificar que `frontend/src/services/firestoreService.js` existe
- [ ] Actualizar DinoJuegos.vue para usar Firestore
- [ ] Actualizar cada componente de juego (Memory, Trivia, Puzzle, Runner)
- [ ] Probar guardando una puntuación
- [ ] Verificar en Firebase Console que los datos se guardan
- [ ] Probar leaderboard
- [ ] Probar estadísticas personales

---

## 🐛 SOLUCIÓN DE PROBLEMAS

### ❌ "Firebase config not found"
**Solución:** Asegúrate que exista `frontend/src/config/firebase.js`

### ❌ "Firestore permission denied"
**Solución:** Verifica reglas de seguridad en Firebase Console

### ❌ "User not authenticated"
**Solución:** Asegúrate de que el usuario está logueado en Auth0

### ❌ "Cannot read property 'sub' of undefined"
**Solución:** Usa `user.value?.sub` en lugar de `user.value.sub`

---

## 🎯 PRÓXIMAS MEJORAS

### Corto Plazo
- [ ] Integrar Firestore en todos los juegos
- [ ] Mostrar leaderboard en tiempo real
- [ ] Guardar perfil de usuario
- [ ] Crear historial de juegos

### Mediano Plazo
- [ ] Cloud Functions para procesamiento
- [ ] Storage para avatares de usuarios
- [ ] Notificaciones en tiempo real
- [ ] Chat entre jugadores

### Largo Plazo
- [ ] Migrar completamente de Express Functions a Firebase
- [ ] Implementar Firebase Hosting
- [ ] Cloud Firestore backups automáticos
- [ ] Analytics y tracking

---

## 📖 REFERENCIAS ÚTILES

- [Firebase Docs](https://firebase.google.com/docs)
- [Firestore Data Modeling](https://firebase.google.com/docs/firestore/data-model)
- [Firestore Security Rules](https://firebase.google.com/docs/firestore/security/start)
- [Firebase SDK for Web](https://firebase.google.com/docs/web/setup)

---

**¡Tu proyecto ahora está listo para usar Firebase!** 🚀
