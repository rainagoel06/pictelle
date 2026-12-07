import Link from 'next/link'
export default function Logo({ href = '/' }: { href?: string }) {
  return <Link href={href} className="flex items-center gap-2 font-serif text-xl font-semibold"><span className="grid h-7 w-7 place-items-center rounded-sm bg-sage text-sm text-wash">P</span>Pictelle</Link>
}
