'use client'
import { useRouter } from 'next/navigation'
import { api } from '@/lib/api'
import { useToast } from './Toast'
export default function LogoutButton({ className = 'btn-ghost' }: { className?: string }) {
  const router = useRouter(); const toast = useToast()
  return <button className={className} onClick={async () => { await api('/api/auth/logout', 'POST'); toast('Logged out'); router.push('/'); router.refresh() }}>Logout</button>
}
