'use client'
import { createContext, useCallback, useContext, useState } from 'react'
type T = { id: number; msg: string; error?: boolean }
const Ctx = createContext<(msg: string, error?: boolean) => void>(() => {})
export const useToast = () => useContext(Ctx)
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<T[]>([])
  const push = useCallback((msg: string, error?: boolean) => {
    const id = Date.now() + Math.random(); setItems((i) => [...i, { id, msg, error }])
    setTimeout(() => setItems((i) => i.filter((t) => t.id !== id)), 3200)
  }, [])
  return <Ctx.Provider value={push}>{children}
    <div aria-live="polite" className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
      {items.map((t) => <div key={t.id} className={`settle rounded-md border px-4 py-2 text-sm shadow-md ${t.error ? 'border-[#9a3b2e] bg-gallery text-[#9a3b2e]' : 'border-putty bg-gallery'}`}>{t.msg}</div>)}
    </div></Ctx.Provider>
}
