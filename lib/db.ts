import Database from 'better-sqlite3'
import fs from 'fs'
import path from 'path'
import type { Analysis } from './types'
const g = globalThis as unknown as { ptdb?: Database.Database }
function init() {
  const dir = path.join(process.cwd(), 'data'); fs.mkdirSync(dir, { recursive: true })
  const d = new Database(path.join(dir, 'pictelle.db')); d.pragma('journal_mode = WAL'); d.pragma('foreign_keys = ON')
  d.exec(`create table if not exists users (id text primary key, email text unique not null, name text not null, password_hash text not null, created_at text default (datetime('now')));
  create table if not exists reset_tokens (token_hash text primary key, user_id text not null references users(id) on delete cascade, expires_at integer not null);
  create table if not exists analyses (id text primary key, user_id text not null references users(id) on delete cascade, thumbnail text not null, caption text not null, alt_text text, social_caption text, length text, style text, scene text,
    tags text default '[]', objects text default '[]', colors text default '[]', has_people integer default 0, favorite integer default 0, generations integer default 1, story text default '', created_at text default (datetime('now')));
  create index if not exists idx_analyses_user on analyses(user_id, created_at desc);`)
  try { d.exec(`alter table analyses add column story text default ''`) } catch {}
  return d
}
export const db = g.ptdb ?? (g.ptdb = init())
export type User = { id: string; email: string; name: string }
const COLS = ['thumbnail', 'caption', 'alt_text', 'social_caption', 'length', 'style', 'scene', 'tags', 'objects', 'colors', 'has_people', 'favorite', 'generations', 'story']

const enc = (k: string, v: unknown) => ['tags', 'objects', 'colors'].includes(k) ? JSON.stringify(Array.isArray(v) ? v.map(String) : []) : ['has_people', 'favorite'].includes(k) ? (v ? 1 : 0) : k === 'generations' ? Math.max(1, Number(v) || 1) : String(v ?? '')
type Row = Record<string, unknown>
const dec = (r: Row): Analysis => ({ ...(r as unknown as Analysis), tags: JSON.parse(String(r.tags)), objects: JSON.parse(String(r.objects)), colors: JSON.parse(String(r.colors)), has_people: !!r.has_people, favorite: !!r.favorite, created_at: String(r.created_at).replace(' ', 'T') + 'Z' })
export const listAnalyses = (userId: string, favoritesOnly = false) =>
  (db.prepare(`select * from analyses where user_id = ? ${favoritesOnly ? 'and favorite = 1' : ''} order by created_at desc, rowid desc`).all(userId) as Row[]).map(dec)
export function insertAnalysis(userId: string, data: Row) {
  if (!String(data.caption || '').trim() || !String(data.thumbnail || '').startsWith('data:image/') || String(data.thumbnail).length > 500_000) throw new Error('Invalid analysis data.')
  const id = crypto.randomUUID(); const cols = COLS.filter((c) => c in data)
  db.prepare(`insert into analyses (id, user_id, ${cols.join(',')}) values (?, ?, ${cols.map(() => '?').join(',')})`).run(id, userId, ...cols.map((c) => enc(c, data[c])))
  return id
}
export function updateAnalysis(userId: string, id: string, data: Row) {
  const cols = COLS.filter((c) => c in data && c !== 'thumbnail'); if (!cols.length) return false
  return db.prepare(`update analyses set ${cols.map((c) => `${c} = ?`).join(',')} where id = ? and user_id = ?`).run(...cols.map((c) => enc(c, data[c])), id, userId).changes > 0
}
export const deleteAnalysis = (userId: string, id: string) => db.prepare('delete from analyses where id = ? and user_id = ?').run(id, userId).changes > 0
