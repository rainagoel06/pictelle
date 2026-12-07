import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { getUser } from '@/lib/auth'
import { db } from '@/lib/db'
const no = (s: number, error: string) => NextResponse.json({ error }, { status: s })
export async function PATCH(req: Request) {
  const user = await getUser(); if (!user) return no(401, 'Please log in again.')
  const b = await req.json().catch(() => ({}))
  if (typeof b.newPassword === 'string') {
    if (b.newPassword.length < 6) return no(400, 'Password must be at least 6 characters.')
    const row = db.prepare('select password_hash from users where id = ?').get(user.id) as { password_hash: string }
    if (!(await bcrypt.compare(String(b.currentPassword || ''), row.password_hash))) return no(400, 'Current password is incorrect.')
    db.prepare('update users set password_hash = ? where id = ?').run(await bcrypt.hash(b.newPassword, 10), user.id)
  } else {
    const name = String(b.name || '').trim(); if (!name || name.length > 80) return no(400, 'Enter a name up to 80 characters.')
    db.prepare('update users set name = ? where id = ?').run(name, user.id)
  }
  return NextResponse.json({ ok: true })
}
