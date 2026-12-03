'use client'
import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { toast } from 'sonner'
import { supabase } from '@/lib/supabase'
import { Category, Product, Profile, SEL } from '@/lib/types'
import { money } from '@/lib/utils'
import { useApp } from '@/components/Providers'

const count = async (t: string) => (await supabase.from(t).select('*', { count: 'exact', head: true })).count ?? 0
export default function Admin() {
  const { profile, loading } = useApp()
  const [tab, setTab] = useState<'stats' | 'users' | 'products' | 'cats'>('stats')
  const [stats, setStats] = useState<Record<string, number>>({}); const [users, setUsers] = useState<Profile[]>([])
  const [products, setProducts] = useState<Product[]>([]); const [cats, setCats] = useState<Category[]>([]); const [nc, setNc] = useState({ name: '', slug: '' })
  const load = useCallback(async () => {
    const [u, p, f, c] = await Promise.all([count('profiles'), count('products'), count('favorites'), count('cart_items')])
    setStats({ "Foydalanuvchilar": u, "E'lonlar": p, 'Sevimlilar': f, 'Savatdagi mahsulotlar': c })
    setUsers(((await supabase.from('profiles').select('*').order('created_at', { ascending: false })).data as any) || [])
    setProducts(((await supabase.from('products').select(SEL).order('created_at', { ascending: false }).limit(200)).data as any) || [])
    setCats(((await supabase.from('categories').select('*').order('id')).data as any) || [])
  }, [])
  useEffect(() => { if (profile?.role === 'admin') load() }, [profile, load])
  if (loading) return <div className="skeleton h-40 rounded-3xl" />
  if (profile?.role !== 'admin') return <p className="glass rounded-2xl p-10 text-center">Bu sahifa faqat adminlar uchun</p>
  const run = async (p: PromiseLike<{ error: any }>, ok: string) => { const { error } = await p; if (error) return toast.error(error.message); toast.success(ok); load() }
  return (
    <div className="space-y-4">
      <div className="glass flex gap-1 rounded-2xl p-1 text-sm font-semibold">{([['stats', 'Statistika'], ['users', 'Foydalanuvchilar'], ['products', "E'lonlar"], ['cats', 'Kategoriyalar']] as const).map(([k, l]) => <button key={k} onClick={() => setTab(k)} className={`flex-1 rounded-xl py-2 ${tab === k ? 'bg-brand text-white' : ''}`}>{l}</button>)}</div>
      {tab === 'stats' && <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{Object.entries(stats).map(([k, v]) => <div key={k} className="glass rounded-2xl p-5"><p className="text-sm text-black/50">{k}</p><p className="text-3xl font-black text-brand">{v}</p></div>)}</div>}
      {tab === 'users' && <div className="glass divide-y divide-black/5 rounded-2xl">{users.map((u) => <div key={u.id} className="flex items-center gap-3 p-3"><Link href={`/seller/${u.username}`} className="flex-1 font-semibold">@{u.username}</Link><span className="text-xs text-black/50">{new Date(u.created_at).toLocaleDateString()}</span><button disabled={u.id === profile.id} onClick={() => run(supabase.from('profiles').update({ role: u.role === 'admin' ? 'user' : 'admin' }).eq('id', u.id), 'Rol yangilandi')} className="btn-ghost !py-1.5">{u.role === 'admin' ? 'Admin ✓' : 'Admin qilish'}</button></div>)}</div>}
      {tab === 'products' && <div className="glass divide-y divide-black/5 rounded-2xl">{products.map((p) => <div key={p.id} className="flex items-center gap-3 p-3"><Link href={`/products/${p.id}`} className="min-w-0 flex-1"><p className="truncate font-semibold">{p.title}</p><p className="text-xs text-black/50">@{p.profiles?.username} · {money(p.price)}</p></Link><button onClick={() => run(supabase.from('products').update({ is_active: !p.is_active }).eq('id', p.id), 'Yangilandi')} className="btn-ghost !py-1.5">{p.is_active ? 'Yashirish' : 'Faollashtirish'}</button><button onClick={() => confirm("O'chirilsinmi?") && run(supabase.from('products').delete().eq('id', p.id), "E'lon o'chirildi")} className="btn-danger !py-1.5">O'chirish</button></div>)}</div>}
      {tab === 'cats' && <div className="space-y-3"><form className="glass flex flex-wrap gap-2 rounded-2xl p-3" onSubmit={(e) => { e.preventDefault(); if (!nc.name || !/^[a-z0-9-]+$/.test(nc.slug)) return toast.error("Nom va slug (kichik harf, raqam, -) kiriting"); run(supabase.from('categories').insert(nc), "Kategoriya qo'shildi").then(() => setNc({ name: '', slug: '' })) }}><input className="input !w-auto flex-1" placeholder="Nomi" value={nc.name} onChange={(e) => setNc({ ...nc, name: e.target.value })} /><input className="input !w-auto flex-1" placeholder="slug" value={nc.slug} onChange={(e) => setNc({ ...nc, slug: e.target.value })} /><button className="btn-primary">Qo'shish</button></form><div className="glass divide-y divide-black/5 rounded-2xl">{cats.map((c) => <div key={c.id} className="flex items-center gap-3 p-3"><span className="flex-1 font-semibold">{c.name}</span><span className="text-xs text-black/50">{c.slug}</span><button onClick={() => confirm("O'chirilsinmi?") && run(supabase.from('categories').delete().eq('id', c.id), "O'chirildi")} className="btn-danger !py-1.5">O'chirish</button></div>)}</div></div>}
    </div>
  )
}
