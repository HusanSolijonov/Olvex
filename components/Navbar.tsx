'use client'
import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Heart, Home, Plus, Search, ShoppingBag, User, Shield } from 'lucide-react'
import { useApp } from './Providers'

export default function Navbar() {
  const { user, profile, favs, cartCount } = useApp()
  const router = useRouter(); const path = usePathname()
  const [q, setQ] = useState(''); const [scrolled, setScrolled] = useState(false)
  useEffect(() => { const f = () => setScrolled(window.scrollY > 10); f(); window.addEventListener('scroll', f, { passive: true }); return () => window.removeEventListener('scroll', f) }, [])
  const badge = (n: number) => n > 0 && <span className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-brand px-1 text-[10px] font-bold text-white">{n}</span>
  const nav = [
    { href: '/', icon: Home, label: 'Bosh' }, { href: '/favorites', icon: Heart, label: 'Sevimli', n: favs.size },
    { href: user ? '/sell' : '/login', icon: Plus, label: 'Sotish' }, { href: '/cart', icon: ShoppingBag, label: 'Savat', n: cartCount },
    { href: user ? '/profile' : '/login', icon: User, label: 'Profil' },
  ]
  return (
    <>
      <header className={`sticky top-0 z-40 transition-all ${scrolled ? 'glass py-2' : 'py-4'}`}>
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4">
          <Link href="/" className="text-2xl font-black tracking-tight"><span className="bg-gradient-to-r from-brand to-blue-500 bg-clip-text text-transparent">OLVEX</span></Link>
          <form className="relative flex-1" onSubmit={(e) => { e.preventDefault(); router.push(q ? `/?q=${encodeURIComponent(q)}` : '/') }}>
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-black/40" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Mahsulot qidirish..." className="input pl-11" />
          </form>
          <nav className="hidden items-center gap-1 md:flex">
            {nav.filter((n) => n.label !== 'Bosh').map((n) => (
              <Link key={n.label} href={n.href} className="btn-ghost relative !px-3"><n.icon className="h-4 w-4" />{n.label}{badge(n.n || 0)}</Link>
            ))}
            {profile?.role === 'admin' && <Link href="/admin" className="btn-primary"><Shield className="h-4 w-4" />Admin</Link>}
            {!user && <Link href="/login" className="btn-primary">Kirish</Link>}
          </nav>
        </div>
      </header>
      <nav className="glass fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 rounded-t-2xl px-2 pb-[env(safe-area-inset-bottom)] md:hidden">
        {nav.map((n) => (
          <Link key={n.label} href={n.href} className={`relative flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-medium ${path === n.href ? 'text-brand' : 'text-black/50'}`}>
            <span className="relative"><n.icon className="h-5 w-5" />{badge(n.n || 0)}</span>{n.label}
          </Link>
        ))}
      </nav>
    </>
  )
}
