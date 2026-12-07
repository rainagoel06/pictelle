'use client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { api } from '@/lib/api'
import { useToast } from './Toast'
type Mode = 'login' | 'signup' | 'forgot' | 'reset'
const T: Record<Mode, [string, string]> = { login: ['Welcome back', 'Log in'], signup: ['Create your account', 'Sign up'], forgot: ['Reset your password', 'Send reset link'], reset: ['Choose a new password', 'Update password'] }
export default function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter(); const toast = useToast()
  const [busy, setBusy] = useState(false); const [error, setError] = useState(''); const [info, setInfo] = useState('')
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setError(''); setInfo('')
    const f = new FormData(e.currentTarget)
    const email = String(f.get('email') || '').trim(), password = String(f.get('password') || ''), name = String(f.get('name') || '').trim()
    if (mode !== 'reset' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError('Enter a valid email address.')
    if ((mode === 'signup' || mode === 'reset') && password.length < 6) return setError('Password must be at least 6 characters.')
    if (mode === 'signup' && !name) return setError('Enter your name.')
    if (mode === 'reset' && password !== String(f.get('confirm'))) return setError('Passwords do not match.')
    setBusy(true)
    try {
      const token = new URLSearchParams(window.location.search).get('token')
      await api(`/api/auth/${mode}`, 'POST', { email, password, name, token })
      if (mode === 'forgot') { setInfo('If an account exists for that email, a reset link has been generated.'); setBusy(false); return }
      toast(mode === 'reset' ? 'Password updated' : 'Welcome to Pictelle'); router.push('/dashboard'); router.refresh()
    } catch (e) { setError(e instanceof Error ? e.message : 'Something went wrong.'); setBusy(false) }
  }
  const field = (id: string, label: string, type = 'text', auto?: string) => <div><label htmlFor={id} className="mb-1 block text-sm font-medium">{label}</label><input id={id} name={id} type={type} autoComplete={auto} className="input" /></div>
  return <div className="card settle p-7">
    <h1 className="mb-5 text-2xl">{T[mode][0]}</h1>
    <form onSubmit={submit} className="space-y-4" noValidate>
      {mode === 'signup' && field('name', 'Full name', 'text', 'name')}
      {mode !== 'reset' && field('email', 'Email', 'email', 'email')}
      {mode !== 'forgot' && field('password', mode === 'reset' ? 'New password' : 'Password', 'password', mode === 'login' ? 'current-password' : 'new-password')}
      {mode === 'reset' && field('confirm', 'Confirm password', 'password', 'new-password')}
      {error && <p role="alert" className="text-sm text-[#9a3b2e]">{error}</p>}
      {info && <p role="status" className="rounded-md bg-sagetint p-3 text-sm text-sage">{info}</p>}
      <button className="btn-primary w-full" disabled={busy}>{busy ? 'Please wait…' : T[mode][1]}</button>
    </form>
    <div className="mt-5 flex justify-between text-sm text-sage">
      {mode === 'login' && <><Link href="/forgot-password">Forgot password?</Link><Link href="/signup">Create account</Link></>}
      {mode === 'signup' && <Link href="/login">Already have an account? Log in</Link>}
      {(mode === 'forgot' || mode === 'reset') && <Link href="/login">Back to login</Link>}
    </div></div>
}
