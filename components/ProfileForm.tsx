'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { api } from '@/lib/api'
import LogoutButton from './LogoutButton'
import { useToast } from './Toast'

export default function ProfileForm({ email, name }: { email: string; name: string }) {
  const toast = useToast()
  const router = useRouter()
  const [full, setFull] = useState(name)
  const [err, setErr] = useState('')

  async function saveName(e: React.FormEvent) {
    e.preventDefault()
    if (!full.trim()) return setErr('Name cannot be empty.')
    setErr('')
    try {
      await api('/api/profile', 'PATCH', { name: full.trim() })
      toast('Profile updated')
      router.refresh()
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Failed', true)
    }
  }

  return (
    <div className="grid max-w-xl gap-6">
      <form onSubmit={saveName} className="card space-y-4 p-6">
        <h2 className="text-xl font-semibold">Account</h2>
        <div>
          <label htmlFor="em" className="mb-1 block text-sm font-medium">Email</label>
          <input id="em" className="input bg-linen" value={email} readOnly />
        </div>
        <div>
          <label htmlFor="nm" className="mb-1 block text-sm font-medium">Full name</label>
          <input id="nm" className="input" value={full} onChange={(e) => setFull(e.target.value)} />
        </div>
        {err && <p role="alert" className="text-sm text-[#9a3b2e]">{err}</p>}
        <button className="btn-primary">Save changes</button>
      </form>
      <div>
        <LogoutButton />
      </div>
    </div>
  )
}

