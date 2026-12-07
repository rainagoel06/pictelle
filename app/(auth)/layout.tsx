import Logo from '@/components/Logo'
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <main className="grid min-h-screen place-items-center px-5"><div className="w-full max-w-sm"><div className="mb-6 flex justify-center"><Logo /></div>{children}</div></main>
}
