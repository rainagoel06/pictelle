import { jwtVerify } from 'jose'
import { NextResponse, type NextRequest } from 'next/server'
const DEFAULT_SECRET = 'pictelle_secret_auth_key_2026_default_secret_string_32chars'
export async function middleware(req: NextRequest) {
  const t = req.cookies.get('pt_session')?.value; let ok = false
  const secretKey = new TextEncoder().encode(process.env.AUTH_SECRET || DEFAULT_SECRET)
  if (t) { try { await jwtVerify(t, secretKey); ok = true } catch {} }
  const p = req.nextUrl.pathname
  if (!ok && p.startsWith('/dashboard')) return NextResponse.redirect(new URL('/login', req.url))
  if (ok && (p === '/login' || p === '/signup')) return NextResponse.redirect(new URL('/dashboard', req.url))
  return NextResponse.next()
}
export const config = { matcher: ['/dashboard/:path*', '/login', '/signup'] }
