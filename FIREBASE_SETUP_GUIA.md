# 🔥 GUÍA COMPLETA: CONFIGURAR FIREBASE COMO BACKEND

## 📋 ÍNDICE
1. [Creación del Proyecto Firebase](#creación-del-proyecto-firebase)
2. [Configuración de Autenticación](#configuración-de-autenticación)
3. [Configuración de Firestore](#configuración-de-firestore)
4. [Reglas de Seguridad](#reglas-de-seguridad)
5. [Variables de Entorno](#variables-de-entorno)
6. [Instalación de Dependencias](#instalación-de-dependencias)
7. [Verificar Conexión](#verificar-conexión)

---

## 1. Creación del Proyecto Firebase

### Paso 1: Ir a Firebase Console
1. Abre [Firebase Console](https://console.firebase.google.com)
2. Haz clic en "Crear un nuevo proyecto" o "Agregar proyecto"

### Paso 2: Configurar el Proyecto
```
Nombre del Proyecto: DinoDevs
Habilitar Google Analytics: ✓ Sí (opcional)
Ubicación: España / Latinoamérica (tu preferencia)
```

### Paso 3: Esperar a que se cree
- Espera a que Firebase cree tu proyecto (2-5 minutos)
- Verás un mensaje de confirmación

### Paso 4: Obtener Credenciales
1. Ve a "Configuración del Proyecto" (⚙️ en la esquina superior izquierda)
2. Ve a la pestaña "General"
3. Desplázate hasta "Tus apps"
4. Haz clic en "Crear" > "Web"
5. Registra tu app con un nombre (ej: "dinodevs-frontend")
6. **COPIA ESTA CONFIGURACIÓN** (la necesitarás)

```javascript
const firebaseConfig = {
  apiKey: "AIzaSy...",
  authDomain: "tu-proyecto.firebaseapp.com",
  projectId: "tu-proyecto",
  storageBucket: "tu-proyecto.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123def456"
};
```

---

## 2. Configuración de Autenticación

### Paso 1: Habilitar Métodos de Autenticación
1. En la consola Firebase, ve a "Authentication" en el menú izquierdo
2. Haz clic en la pestaña "Sign-in method"
3. Habilita los siguientes proveedores:

#### Opción A: Email/Contraseña (RECOMENDADO PARA DESARROLLO)
1. Haz clic en "Email/Contraseña"
2. Habilita "Email/Contraseña"
3. Guarda

#### Opción B: Google (PARA PRODUCCIÓN)
1. Haz clic en "Google"
2. Habilita
3. Selecciona el proyecto (debe estar creado)
4. Agrega email de soporte
5. Guarda

#### Opción C: Auth0 (LO QUE YA TIENES)
- Tu Auth0 actual ya está configurado
- Puedes mantenerlo junto con Firebase

### Paso 2: Configurar Redirecciones
En la pestaña "Settings" > "Authorized domains":
- Agrega: `localhost`
- Agrega: `127.0.0.1:5173`
- Agrega tu dominio de producción cuando esté listo

---

## 3. Configuración de Firestore

### Paso 1: Crear Base de Datos
1. En el menú izquierdo, ve a "Firestore Database"
2. Haz clic en "Crear base de datos"
3. Selecciona:
   - Ubicación: La más cercana a ti
   - Modo de seguridad: **MODO PRUEBA** (para desarrollo)
   - Haz clic en "Crear"

⚠️ **IMPORTANTE:** Cambiaremos a reglas de seguridad estrictas después

### Paso 2: Crear Colecciones (Estructura de Base de Datos)
```
users/
├── {userId}/
│   ├── gameScores/
│   │   ├── memory/
│   │   │   └── scores/ → [score, timeRemaining, attempts, timestamp]
│   │   ├── trivia/
│   │   │   └── scores/
│   │   ├── puzzle/
│   │   │   └── scores/
│   │   └── runner/
│   │       └── scores/
│   ├── gameStats/
│   │   ├── memory → [bestScore, averageScore, totalGames, lastScore, lastPlayedAt]
│   │   ├── trivia
│   │   ├── puzzle
│   │   └── runner
│   └── profile → [email, name, avatar, createdAt]
```

**NO necesitas crear esto manualmente** - Firestore lo crea automáticamente cuando añades datos

---

## 4. Reglas de Seguridad

### Paso 1: Acceder a Reglas
1. En Firestore, ve a la pestaña "Reglas"
2. Reemplaza el contenido actual con esto:

```firestore
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Usuarios pueden leer/escribir solo sus propios datos
    match /users/{userId} {
      allow read, write: if request.auth.uid == userId;

      // Subcolecciones de puntuaciones
      match /gameScores/{game}/scores/{scoreId} {
        allow create: if request.auth.uid == userId;
        allow read: if request.auth.uid == userId;
        allow delete: if request.auth.uid == userId;
      }

      // Estadísticas del usuario
      match /gameStats/{game} {
        allow read, write: if request.auth.uid == userId;
      }

      // Perfil del usuario
      match /profile {
        allow read, write: if request.auth.uid == userId;
      }
    }

    // Leaderboard - cualquiera puede leer, solo propietario puede escribir
    match /{document=**} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

### Paso 2: Publicar Reglas
Haz clic en "Publicar"

---

## 5. Variables de Entorno

### Paso 1: Actualizar `.env` del Frontend

Copia esto en `frontend/.env`:

```env
# Auth0 (mantener existente)
VITE_AUTH0_DOMAIN=dev-ym7q9bzd.us.auth0.com
VITE_AUTH0_CLIENT_ID=3M5giS0YJzp9pzP3Usw9jzH7J5noPwOl
VITE_AUTH0_AUDIENCE=https://dev-ym7q9bzd.us.auth0.com/api/v2/

# Firebase (NUEVO)
VITE_FIREBASE_API_KEY=Tu_API_Key_aquí
VITE_FIREBASE_AUTH_DOMAIN=tu-proyecto.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=tu-proyecto
VITE_FIREBASE_STORAGE_BUCKET=tu-proyecto.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123def456
```

**Obtén estos valores:**
- Ve a "Configuración del Proyecto" en Firebase
- Copia los valores de tu app web registrada

---

## 6. Instalación de Dependencias

### Paso 1: Instalar Firebase SDK

```bash
cd frontend
npm install firebase
```

### Paso 2: Verificar instalación

```bash
npm list firebase
```

Deberías ver algo como:
```
frontend@1.0.0
└── firebase@10.4.0
```

---

## 7. Verificar Conexión

### Paso 1: Crear archivo de prueba

Crea `frontend/src/test-firebase.js`:

```javascript
import { db, auth } from './config/firebase'
import { collection, getDocs } from 'firebase/firestore'

async function testFirebase() {
  try {
    console.log('🔥 Probando conexión a Firebase...')
    console.log('Auth:', auth.currentUser ? 'Conectado' : 'No conectado')
    console.log('Firestore:', db ? 'Conectado' : 'No conectado')

    // Intentar leer colección
    const snapshot = await getDocs(collection(db, 'users'))
    console.log('✅ Firestore OK - Documentos en users:', snapshot.size)
  } catch (error) {
    console.error('❌ Error:', error.message)
  }
}

testFirebase()
```

### Paso 2: Importar en main.js

Añade al principio de `frontend/src/main.js`:

```javascript
import './config/firebase'
import './test-firebase' // Solo en desarrollo
```

### Paso 3: Ejecutar frontend

```bash
npm run dev
```

### Paso 4: Verificar en consola
Abre DevTools (F12) > Console
Deberías ver:
```
🔥 Probando conexión a Firebase...
Auth: No conectado (normal sin login)
Firestore: Conectado
✅ Firestore OK - Documentos en users: 0
```

---

## 📱 Estructura de Datos en Firestore

### Ejemplo de Usuario después de jugar:

```
users/
└── auth0|1234567890/
    ├── profile: {
    │   email: "usuario@example.com",
    │   name: "Usuario",
    │   createdAt: 2024-11-28T15:30:00Z
    │ }
    ├── gameScores/
    │   └── memory/
    │       └── scores/
    │           ├── -aBc123: {
    │           │   score: 150,
    │           │   timeRemaining: 25,
    │           │   attempts: 3,
    │           │   completed: true,
    │           │   timestamp: 2024-11-28T16:00:00Z
    │           │ }
    │           └── -aBc456: {
    │               score: 200,
    │               ...
    │             }
    └── gameStats/
        └── memory: {
            game: "memory",
            bestScore: 200,
            averageScore: 175,
            totalGames: 2,
            lastScore: 200,
            lastPlayedAt: 2024-11-28T16:00:00Z,
            updatedAt: 2024-11-28T16:00:00Z
          }
```

---

## 🔐 Migración desde Auth0

### Opción 1: Mantener Ambos (RECOMENDADO)
Tu actual sistema con Auth0 sigue funcionando
Firebase Firestore se usa SOLO para guardar datos

### Opción 2: Migrar Completamente a Firebase
1. Reemplaza Auth0 con Firebase Authentication
2. Actualiza componentes de login
3. Actualiza funciones de logout

---

## 🚀 Próximos Pasos

### 1. Actualizar DinoJuegos.vue
Cambiar de llamadas HTTP a Firebase:
```javascript
// ANTES (con Express Functions)
const response = await fetch(`${API_BASE}/games/memory/score`, {
  method: 'POST',
  headers: { Authorization: `Bearer ${token}` },
  body: JSON.stringify(scoreData)
})

// DESPUÉS (con Firebase)
import { saveGameScore } from '@/services/firestoreService'
await saveGameScore(userId, 'memory', scoreData)
```

### 2. Actualizar Componentes de Juegos
Todos los juegos deben emitir `gameFinished` con los datos correctos

### 3. Desplegar a Producción
Cuando estés listo:
1. Cambiar reglas de Firestore a PRODUCCIÓN
2. Actualizar Firebase Config en Vercel/Netlify
3. Probar end-to-end

---

## ❓ Preguntas Frecuentes

### P: ¿Puedo usar Firestore y Auth0 juntos?
**R:** Sí, perfectamente. Auth0 maneja la autenticación, Firestore maneja los datos.

### P: ¿Cuánto cuesta Firebase?
**R:** Firestore tiene un plan gratuito de 50,000 lecturas/día. Suficiente para desarrollo.

### P: ¿Cómo cargo datos de prueba?
**R:** En Firestore Console, haz clic en "+" para crear un documento manualmente, o usa el código de inserción.

### P: ¿Y si no aparecen los datos?
1. Verifica reglas de seguridad
2. Verifica que estés autenticado
3. Abre DevTools y busca errores
4. Verifica el projectId en la config

---

## 📞 Soporte

Si tienes problemas:
1. Revisa la consola del navegador (F12)
2. Verifica el email en Firebase Console
3. Revisa las reglas de seguridad
4. Reinicia el servidor (`npm run dev`)

---

**¡Listo para usar Firebase como backend!** 🚀
