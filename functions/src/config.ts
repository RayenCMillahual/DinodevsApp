// Cargar variables de entorno de forma segura
// Evitar problemas con dotenv y claves multilinea

export const config = {
  auth0: {
    domain: process.env.AUTH0_DOMAIN || '',
    audience: process.env.AUTH0_AUDIENCE || '',
    mgmtClientId: process.env.AUTH0_MGMT_CLIENT_ID || '',
    mgmtClientSecret: process.env.AUTH0_MGMT_CLIENT_SECRET || '',
  },
  firebase: {
    projectId: process.env.FIREBASE_PROJECT_ID || '',
    privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n') || '',
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL || '',
  },
  functions: {
    isEmulator: process.env.FUNCTIONS_EMULATOR === 'true',
  },
}
