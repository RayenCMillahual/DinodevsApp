import * as functions from 'firebase-functions'

// En desarrollo local, usar variables de entorno
// En producción, usar functions.config()
const isEmulator = process.env.FUNCTIONS_EMULATOR === 'true'

const domain: string = isEmulator 
  ? (process.env.AUTH0_DOMAIN || '') 
  : functions.config().auth0?.domain

const mgmtClientId: string = isEmulator
  ? (process.env.AUTH0_MGMT_CLIENT_ID || '')
  : functions.config().auth0?.mgmt_client_id

const mgmtClientSecret: string = isEmulator
  ? (process.env.AUTH0_MGMT_CLIENT_SECRET || '')
  : functions.config().auth0?.mgmt_client_secret

const audience = `https://${domain}/api/v2/`

// Validar que las configuraciones existan
if (!domain || !mgmtClientId || !mgmtClientSecret) {
  const missingConfigs = []
  if (!domain) missingConfigs.push('AUTH0_DOMAIN')
  if (!mgmtClientId) missingConfigs.push('AUTH0_MGMT_CLIENT_ID')
  if (!mgmtClientSecret) missingConfigs.push('AUTH0_MGMT_CLIENT_SECRET')

  const errorMsg = `⚠️ Configuración de Auth0 Management incompleta. Faltan: ${missingConfigs.join(', ')}`
  console.error(errorMsg)

  if (!isEmulator) {
    console.error('En producción, usa: firebase functions:config:set auth0.domain=<value> ...')
  }
}

let cachedToken: { access_token: string; exp: number } | null = null

async function getManagementToken(): Promise<string> {
  const now = Math.floor(Date.now() / 1000)
  if (cachedToken && cachedToken.exp > now + 30) return cachedToken.access_token

  const res = await fetch(`https://${domain}/oauth/token`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      client_id: mgmtClientId,
      client_secret: mgmtClientSecret,
      audience,
      grant_type: 'client_credentials'
    })
  })

  const data = (await res.json()) as any
  if (!res.ok) throw new Error(data?.error || 'Failed to get management token')

  const { access_token, expires_in } = data
  cachedToken = { access_token, exp: Math.floor(Date.now() / 1000) + (expires_in || 3600) }
  return access_token
}

export async function mgmtGetUser(userId: string): Promise<any> {
  const token = await getManagementToken()
  const res = await fetch(`https://${domain}/api/v2/users/${encodeURIComponent(userId)}`, {
    headers: { Authorization: `Bearer ${token}` }
  })
  const data = await res.json()
  if (!res.ok) throw new Error((data as any)?.message || 'Failed to fetch user')
  return data
}

export async function mgmtSendVerificationEmail(userId: string): Promise<any> {
  const token = await getManagementToken()
  const res = await fetch(`https://${domain}/api/v2/jobs/verification-email`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ user_id: userId })
  })
  const data = await res.json()
  if (!res.ok) throw new Error((data as any)?.message || 'Failed to send verification email')
  return data
}