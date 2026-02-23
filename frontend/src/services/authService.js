import { getAuth, signInWithCustomToken, signOut } from 'firebase/auth'
import { auth } from '../config/firebase'

/**
 * Intercambia el token de Auth0 por un token de Firebase Custom
 * Esto permite que Firestore reconozca al usuario autenticado
 */
export async function exchangeAuth0TokenForFirebase(auth0Token) {
  try {
    console.log('🔄 Intercambiando token de Auth0 por Firebase Custom Token...')

    // Llamar a una Cloud Function que genera el token personalizado
    const response = await fetch(
      'https://us-central1-dinodevs-58750.cloudfunctions.net/generateCustomToken',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${auth0Token}`
        }
      }
    )

    if (!response.ok) {
      throw new Error('No se pudo generar el token de Firebase')
    }

    const { customToken } = await response.json()
    console.log('✅ Token de Firebase obtenido')

    // Iniciar sesión en Firebase con el custom token
    const firebaseAuth = getAuth()
    const userCredential = await signInWithCustomToken(firebaseAuth, customToken)
    console.log('✅ Usuario autenticado en Firebase:', userCredential.user.uid)

    return userCredential.user
  } catch (error) {
    console.error('❌ Error intercambiando tokens:', error)
    throw error
  }
}

/**
 * Cierra la sesión en Firebase
 */
export async function signOutFromFirebase() {
  try {
    const firebaseAuth = getAuth()
    await signOut(firebaseAuth)
    console.log('✅ Sesión de Firebase cerrada')
  } catch (error) {
    console.error('❌ Error al cerrar sesión:', error)
  }
}

/**
 * Obtiene el usuario actual de Firebase
 */
export function getCurrentFirebaseUser() {
  const firebaseAuth = getAuth()
  return firebaseAuth.currentUser
}
