# 🔥 PASOS QUE DEBES HACER EN FIREBASE CONSOLE

## ✅ LO QUE YA HICE (Código Listo)

- ✅ Creé `frontend/src/config/firebase.js` - Configuración de Firebase
- ✅ Creé `frontend/src/services/firestoreService.js` - Servicio de Firestore
- ✅ Actualicé `DinoJuegos.vue` para usar Firebase Firestore
- ✅ Creé documentación completa (FIREBASE_SETUP_GUIA.md)
- ✅ Firebase SDK ya está en `package.json` (^12.6.0)

**Tu código ya está listo para conectarse a Firebase. SOLO FALTA la configuración en Firebase Console.**

---

## 📋 PASOS QUE DEBES HACER TÚ EN FIREBASE (30 MINUTOS)

### PASO 1: Crear Proyecto Firebase
**Duración: 5-10 minutos**

1. Ve a https://console.firebase.google.com
2. Haz clic en "Crear un proyecto"
3. Nombre: `DinoDevs` (o el que prefieras)
4. Deja todo por defecto
5. Haz clic en "Crear proyecto"
6. Espera a que se cree (2-5 minutos)

### PASO 2: Registrar App Web
**Duración: 2 minutos**

1. En la consola Firebase, verás tu proyecto
2. Haz clic en el ícono `</>` (Web)
3. Nombre de la app: `dinodevs-frontend`
4. Haz clic en "Registrar app"
5. **COPIA ESTA CONFIGURACIÓN** (la necesitas en el Paso 5)

```javascript
// Tu configuración se verá así:
{
  apiKey: "AIzaSy...",
  authDomain: "dinodevs-abc123.firebaseapp.com",
  projectId: "dinodevs-abc123",
  storageBucket: "dinodevs-abc123.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123"
}
```

### PASO 3: Crear Base de Datos Firestore
**Duración: 3 minutos**

1. En el menú izquierdo de Firebase, ve a **"Firestore Database"**
2. Haz clic en **"Crear base de datos"**
3. Selecciona:
   - **Ubicación**: La más cercana a ti (ej: `europe-west1` para España)
   - **Modo de inicio**: **"Modo prueba"** (IMPORTANTE: para desarrollo)
4. Haz clic en **"Crear"**
5. Espera a que se cree (30-60 segundos)

✅ **Firestore está lista para recibir datos**

### PASO 4: Configurar Reglas de Seguridad
**Duración: 3 minutos**

1. En Firestore, ve a la pestaña **"Reglas"**
2. Reemplaza TODO el contenido con esto:

```firestore
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Usuarios pueden leer/escribir solo sus propios datos
    match /users/{userId} {
      allow read, write: if request.auth.uid == userId;

      // Subcolecciones
      match /gameScores/{game}/scores/{scoreId} {
        allow create: if request.auth.uid == userId;
        allow read: if request.auth.uid == userId;
        allow delete: if request.auth.uid == userId;
      }

      match /gameStats/{game} {
        allow read, write: if request.auth.uid == userId;
      }

      match /profile {
        allow read, write: if request.auth.uid == userId;
      }
    }

    // Leaderboard - cualquiera puede leer
    match /{document=**} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

3. Haz clic en **"Publicar"**

✅ **Seguridad configurada**

### PASO 5: Actualizar Variables de Entorno
**Duración: 2 minutos**

1. Abre el archivo `frontend/.env` en tu editor
2. Reemplaza esto:

```env
# ANTES (valores falsos):
VITE_FIREBASE_API_KEY=AIzaSyC1234567890...
VITE_FIREBASE_AUTH_DOMAIN=dinodevs-rayen.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=dinodevs-rayen
VITE_FIREBASE_STORAGE_BUCKET=dinodevs-rayen.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123
```

Con los valores que copiaste en el PASO 2:

```env
# DESPUÉS (valores reales):
VITE_FIREBASE_API_KEY=AIzaSy-XyZ...
VITE_FIREBASE_AUTH_DOMAIN=dinodevs-abc123.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=dinodevs-abc123
VITE_FIREBASE_STORAGE_BUCKET=dinodevs-abc123.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123
```

3. **IMPORTANTE**: Guarda el archivo (Ctrl+S)

### PASO 6: Habilitar Autenticación (Opcional pero Recomendado)
**Duración: 2 minutos**

1. En el menú izquierdo, ve a **"Authentication"**
2. Haz clic en **"Get started"**
3. Haz clic en **"Email/Contraseña"**
4. Activa el switch de **"Email/Contraseña"**
5. Haz clic en **"Guardar"**

✅ **Ahora pueden crear usuarios en Firebase**

---

## 🚀 DESPUÉS DE COMPLETAR ESTOS PASOS

### 1. Instalar dependencias (si aún no lo hiciste)
```bash
cd frontend
npm install
```

### 2. Iniciar el servidor
```bash
npm run dev
```

### 3. Abrir en navegador
```
http://localhost:5173
```

### 4. Probar el flujo completo
1. Loguea con tu usuario Auth0
2. Ve a la sección de Juegos
3. Juega un juego
4. Cierra el juego
5. Verifica en Firebase Console que se guardó la puntuación

### 5. Ver datos en Firebase Console
1. Ve a tu proyecto Firebase
2. Ve a Firestore Database
3. Verifica que existe la colección `users`
4. Expande para ver tu ID de usuario
5. Verifica la estructura: `gameScores` y `gameStats`

---

## ✅ CHECKLIST FINAL

- [ ] Creé un proyecto en Firebase Console
- [ ] Registré la app web
- [ ] Copié la configuración de Firebase
- [ ] Creé base de datos Firestore
- [ ] Configuré reglas de seguridad
- [ ] Actualicé `.env` con valores reales
- [ ] Ejecuté `npm install`
- [ ] Ejecuté `npm run dev`
- [ ] Logueé con Auth0
- [ ] Jugué una partida
- [ ] Cerré el juego
- [ ] Verifiqué en Firebase Console que se guardó

---

## 🎯 QUÉ DEBERÍA VER EN LA CONSOLA DEL NAVEGADOR

Cuando inicies el juego, abre DevTools (F12) > Console y deberías ver:

```
🔥 FirebaseApp initialized successfully
✅ Firestore connected
Cargando estadísticas para usuario: auth0|1a2b3c4d...
Estadísticas cargadas: {bestGameScore: 0, totalGamesPlayed: 0, ...}
Juego seleccionado: memory
Juego terminado. Datos: {score: 150, timeRemaining: 25, ...}
Puntuación guardada en Firebase para memory
```

Si no ves estos mensajes, algo no está bien. Verifica:
1. Que las variables .env sean correctas
2. Que Firestore esté creado
3. Que las reglas de seguridad estén publicadas
4. Que estés logueado en Auth0

---

## 🆘 PROBLEMAS COMUNES

### ❌ "Cannot read property 'apiKey' of undefined"
**Causa**: Las variables de `.env` no se cargaron
**Solución**:
1. Verifica que `.env` tiene los valores correctos
2. Reinicia `npm run dev`

### ❌ "Firestore permission denied"
**Causa**: Las reglas de seguridad no están publicadas
**Solución**:
1. Ve a Firestore > Reglas
2. Verifica que el código está correcto
3. Haz clic en "Publicar"

### ❌ "Auth not initialized"
**Causa**: No estás autenticado en Auth0
**Solución**:
1. Loguea con tu cuenta Auth0
2. Asegúrate de que `user.value.sub` tiene un valor

### ❌ Los datos no se guardan
**Causa**:
1. El userId es null
2. Las reglas de seguridad están incorrectas
3. Firestore no está creado

**Solución**:
1. Abre DevTools > Console
2. Busca errores de Firebase
3. Verifica que estés logueado

---

## 📞 VERIFICACIÓN FINAL

Ejecuta esto en la consola del navegador (F12 > Console) para verificar todo:

```javascript
// Verificar que Firebase se inicializó
console.log('Firebase initialized:', !!window.firebase)

// Verificar que estás logueado
console.log('Auth0 user:', user.value?.sub)

// Verificar que Firestore está conectado
console.log('Firestore ready:', !!db)
```

Deberías ver `true` en todos

---

**¡Eso es todo lo que necesitas hacer! El código ya está listo.** 🎉

Si tienes dudas, mira `FIREBASE_SETUP_GUIA.md` para más detalles.
