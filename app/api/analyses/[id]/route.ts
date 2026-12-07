import { NextResponse } from 'next/server'
import { getUser } from '@/lib/auth'
import { deleteAnalysis, updateAnalysis } from '@/lib/db'
type Ctx = { params: Promise<{ id: string }> }
const no = (s: number, error: string) => NextResponse.json({ error }, { status: s })
export async function PATCH(req: Request, { params }: Ctx) {
  const user = await getUser(); if (!user) return no(401, 'Please log in again.')
  const ok = updateAnalysis(user.id, (await params).id, await req.json().catch(() => ({})))
  return ok ? NextResponse.json({ ok: true }) : no(404, 'Analysis not found.')
}
export async function DELETE(_: Request, { params }: Ctx) {
  const user = await getUser(); if (!user) return no(401, 'Please log in again.')
  return deleteAnalysis(user.id, (await params).id) ? NextResponse.json({ ok: true }) : no(404, 'Analysis not found.')
}
