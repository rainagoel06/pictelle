import { SignJWT, jwtVerify } from 'jose'
import { cookies } from 'next/headers'
import { db, type User } from './db'
const NAME = 'pt_session'
const DEFAULT_SECRET = 'pictelle_secret_auth_key_2026_default_secret_string_32chars'
const key = () => new TextEncoder().encode(process.env.AUTH_SECRET || DEFAULT_SECRET)
export async function startSession(userId: string) {
  const token = await new SignJWT({}).setProtectedHeader({ alg: 'HS256' }).setSubject(userId).setExpirationTime('7d').sign(key())
  ;(await cookies()).set(NAME, token, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 60 * 60 * 24 * 7 })
}
export async function endSession() { (await cookies()).delete(NAME) }
export async function getUser(): Promise<User | null> {
  const t = (await cookies()).get(NAME)?.value; if (!t) return null
  try { const { payload } = await jwtVerify(t, key()); return (db.prepare('select id, email, name from users where id = ?').get(payload.sub) as User | undefined) ?? null } catch { return null }
}
