import { NextResponse } from 'next/server'
import { getUser } from '@/lib/auth'
import { insertAnalysis } from '@/lib/db'
export async function POST(req: Request) {
  const user = await getUser(); if (!user) return NextResponse.json({ error: 'Please log in again.' }, { status: 401 })
  try { return NextResponse.json({ id: insertAnalysis(user.id, await req.json()) }) } catch (e) { return NextResponse.json({ error: e instanceof Error ? e.message : 'Could not save.' }, { status: 400 }) }
}
