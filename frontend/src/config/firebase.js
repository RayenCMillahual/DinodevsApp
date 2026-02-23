import { initializeApp } from 'firebase/app'
import { getAuth, connectAuthEmulator } from 'firebase/auth'
import { getFirestore, connectFirestoreEmulator } from 'firebase/firestore'
import { getStorage, connectStorageEmulator } from 'firebase/storage'

// Tu configuración de Firebase (reemplaza con tus valores reales)
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyC1234567890ABCDEFGHIJKLMNOPQRST',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'dinodevs-rayen.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'dinodevs-rayen',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'dinodevs-rayen.appspot.com',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '123456789',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:123456789:web:abc123def456'
}

// Inicializar Firebase
const app = initializeApp(firebaseConfig)

// Inicializar servicios
const auth = getAuth(app)
const db = getFirestore(app)
const storage = getStorage(app)

// Conectar emuladores en desarrollo
// DESACTIVADO: Usar Firebase Cloud en lugar de emulador local
// if (import.meta.env.DEV) {
//   try {
//     connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
//   } catch (e) {
//     // Ya está conectado
//   }
//
//   try {
//     connectFirestoreEmulator(db, 'localhost', 8080)
//   } catch (e) {
//     // Ya está conectado
//   }
//
//   try {
//     connectStorageEmulator(storage, 'localhost', 9199)
//   } catch (e) {
//     // Ya está conectado
//   }
// }

console.log('🔥 Conectando a Firebase Cloud Firestore...')
console.log('Proyecto:', import.meta.env.VITE_FIREBASE_PROJECT_ID)

export { app, auth, db, storage }
export default app
