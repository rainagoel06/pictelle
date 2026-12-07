import { redirect } from 'next/navigation'
import Sidebar from '@/components/Sidebar'
import TopBar from '@/components/TopBar'
import { getUser } from '@/lib/auth'

export default async function DashLayout({ children }: { children: React.ReactNode }) {
  const user = await getUser()
  if (!user) redirect('/login')

  return (
    <div className="h-screen w-full overflow-hidden bg-linen flex flex-col md:flex-row">
      <Sidebar user={user} />
      <div className="flex-1 flex flex-col h-screen overflow-y-auto min-w-0">
        <TopBar user={user} />
        <main className="w-full max-w-6xl mx-auto flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  )
}

