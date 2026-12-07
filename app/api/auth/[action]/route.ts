import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { createHash, randomBytes, randomUUID } from 'crypto'
import { db } from '@/lib/db'
import { endSession, startSession } from '@/lib/auth'
const bad = (error: string, status = 400) => NextResponse.json({ error }, { status })
const sha = (t: string) => createHash('sha256').update(t).digest('hex')
export async function POST(req: Request, { params }: { params: Promise<{ action: string }> }) {
  const { action } = await params
  const b = (await req.json().catch(() => ({}))) as Record<string, string>
  const email = String(b.email || '').trim().toLowerCase(), password = String(b.password || ''), name = String(b.name || '').trim()
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  try {
    if (action === 'logout') { await endSession(); return NextResponse.json({ ok: true }) }
    if (action === 'signup') {
      if (!name || !emailOk) return bad('Enter your name and a valid email.')
      if (password.length < 6) return bad('Password must be at least 6 characters.')
      if (db.prepare('select 1 from users where email = ?').get(email)) return bad('An account with this email already exists.', 409)
      const id = randomUUID(); db.prepare('insert into users (id, email, name, password_hash) values (?,?,?,?)').run(id, email, name, await bcrypt.hash(password, 10))
      await startSession(id); return NextResponse.json({ ok: true })
    }
    if (action === 'login') {
      const u = db.prepare('select id, password_hash from users where email = ?').get(email) as { id: string; password_hash: string } | undefined
      if (!emailOk || !u || !(await bcrypt.compare(password, u.password_hash))) return bad('Incorrect email or password.', 401)
      await startSession(u.id); return NextResponse.json({ ok: true })
    }
    if (action === 'forgot') {
      const u = db.prepare('select id from users where email = ?').get(email) as { id: string } | undefined
      if (u) {
        const token = randomBytes(32).toString('hex')
        db.prepare('insert into reset_tokens (token_hash, user_id, expires_at) values (?,?,?)').run(sha(token), u.id, Date.now() + 3600_000)
        // No email provider is wired in: the link is printed to the server console.
        console.log(`[Pictelle] Password reset link for ${email}: ${new URL(req.url).origin}/reset-password?token=${token}`)
      }
      return NextResponse.json({ ok: true })
    }
    if (action === 'reset') {
      if (password.length < 6) return bad('Password must be at least 6 characters.')
      const t = db.prepare('select user_id from reset_tokens where token_hash = ? and expires_at > ?').get(sha(String(b.token || '')), Date.now()) as { user_id: string } | undefined
      if (!t) return bad('This reset link is invalid or has expired. Request a new one.')
      db.prepare('update users set password_hash = ? where id = ?').run(await bcrypt.hash(password, 10), t.user_id)
      db.prepare('delete from reset_tokens where user_id = ?').run(t.user_id)
      await startSession(t.user_id); return NextResponse.json({ ok: true })
    }
    return bad('Unknown action.', 404)
  } catch (e) { return bad(e instanceof Error ? e.message : 'Something went wrong.', 500) }
}
