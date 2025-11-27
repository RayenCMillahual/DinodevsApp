import { Request, Response, NextFunction } from 'express'
import jwksRsa from 'jwks-rsa'
import jwt, { JwtHeader, VerifyOptions, JwtPayload } from 'jsonwebtoken'
import * as functions from 'firebase-functions'

const domain = functions.config().auth0?.domain as string
const audience = functions.config().auth0?.audience as string

if (!domain || !audience) {
  console.warn('⚠️ Faltan configs auth0.domain o auth0.audience (firebase functions:config:set ...).')
}

interface KeyParams {
  header: JwtHeader
  callback: (err: Error | null, key?: string) => void
}

interface PublicKey {
  publicKey?: string
  rsaPublicKey?: string
}

const jwks = jwksRsa.expressJwtSecret({
  jwksUri: `https://${domain}/.well-known/jwks.json`,
  cache: true,
  rateLimit: true,
  jwksRequestsPerMinute: 10
})

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload
    }
  }
}

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  try {
    const auth = req.headers.authorization || ''
    const token = auth.startsWith('Bearer ') ? auth.slice(7) : null
    if (!token) return res.status(401).json({ message: 'Missing token' })

    const getKey = (header: JwtHeader, callback: (err: Error | null, key?: string) => void) => {
      jwks(header, (err: any, key: PublicKey) => {
        if (err) return callback(err)
        callback(null, key?.publicKey || key?.rsaPublicKey)
      })
    }

    jwt.verify(
      token,
      getKey as any,
      {
        audience,
        issuer: `https://${domain}/`,
        algorithms: ['RS256']
      } as VerifyOptions,
      (err, decoded) => {
        if (err) return res.status(401).json({ message: 'Invalid token', error: err.message })
        req.user = decoded as JwtPayload
        next()
      }
    )
  } catch (e: any) {
    return res.status(401).json({ message: 'Unauthorized', error: e?.message })
  }
}
