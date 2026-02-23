# 🚀 FIREBASE QUICK START - Tarjeta Rápida

## ¿Qué necesitas hacer?

Solo **6 pasos en Firebase Console** (30 minutos total)

---

## Los 6 Pasos Resumidos

### 1️⃣ Crear Proyecto
→ https://console.firebase.google.com → "Crear proyecto"

### 2️⃣ Registrar App Web
→ Icono `</>` → Nombre: `dinodevs-frontend` → **COPIA las credenciales**

### 3️⃣ Crear Firestore
→ "Firestore Database" → "Crear" → Modo: **"test"**

### 4️⃣ Reglas de Seguridad
→ "Reglas" → Copia el contenido de: **PASOS_FIREBASE_CONSOLE.md** → "Publicar"

### 5️⃣ Actualizar .env
→ Abre: `frontend/.env` → Reemplaza los valores con los de Firebase → Guarda

### 6️⃣ Habilitar Auth (Opcional)
→ "Authentication" → "Get started" → "Email/Contraseña" → Activa

---

## Después de los 6 Pasos

```bash
cd frontend
npm run dev
```

Abre: `http://localhost:5173`

---

## Prueba Rápida

1. Loguea con Auth0
2. Selecciona Memory Game
3. Juega y termina
4. Verifica que tu puntuación aparece en "Tus Estadísticas"
5. Ve a Firebase Console > Firestore > Verifica la colección `users`

---

## ✅ Archivos Ya Listos

| Archivo | Propósito | Estado |
|---------|-----------|--------|
| `frontend/src/config/firebase.js` | Inicializa Firebase | ✅ Listo |
| `frontend/src/services/firestoreService.js` | Operaciones Firestore | ✅ Listo |
| `frontend/src/views/DinoJuegos.vue` | Integración juegos | ✅ Listo |
| `frontend/.env` | Variables de entorno | ✅ Listo |

---

## Si Algo No Funciona

### Error: "Cannot read property 'apiKey'"
→ Revisa que `.env` tenga los valores correctos de Firebase

### Error: "Firestore permission denied"
→ Verifica que publicaste las reglas de seguridad

### No se guardan los datos
→ Loguea con Auth0 y verifica en DevTools (F12) que `user.sub` tiene un valor

---

## Documentación Completa

- **ESTADO_FIREBASE_COMPLETADO.md** - Guía completa (lo recomendado)
- **PASOS_FIREBASE_CONSOLE.md** - Pasos detallados
- **FIREBASE_SETUP_GUIA.md** - Referencia técnica

---

## Resumen

**Tu código:**  ✅ 100% listo
**Tu trabajo:** 6 pasos en Firebase Console (30 minutos)
**Resultado:**  Puntuaciones guardadas automáticamente en la nube ☁️

