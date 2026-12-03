'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Pencil, Trash2, LogOut } from 'lucide-react'
import { toast } from 'sonner'
import { supabase } from '@/lib/supabase'
import { Product, SEL } from '@/lib/types'
import { money, uploadFiles } from '@/lib/utils'
import { useApp } from '@/components/Providers'

export default function ProfilePage() {
  const { user, profile, loading, refresh } = useApp(); const router = useRouter()
  const [f, setF] = useState({ first_name: '', last_name: '', username: '', bio: '', location: '', phone: '' })
  const [items, setItems] = useState<Product[] | null>(null); const [busy, setBusy] = useState(false)
  useEffect(() => { if (!loading && !user) router.replace('/login') }, [loading, user, router])
  useEffect(() => {
    if (!profile || !user) return
    setF((o) => ({ ...o, first_name: profile.first_name || '', last_name: profile.last_name || '', username: profile.username, bio: profile.bio || '', location: profile.location || '' }))
    supabase.from('private_info').select('phone').eq('id', user.id).maybeSingle().then(({ data }) => setF((o) => ({ ...o, phone: data?.phone || '' })))
    supabase.from('products').select(SEL).eq('seller_id', user.id).order('created_at', { ascending: false }).then(({ data }) => setItems((data as any) || []))
  }, [profile, user])
  const save = async (e: React.FormEvent) => {
    e.preventDefault(); if (!user) return
    if (!/^[a-zA-Z0-9_]{3,30}$/.test(f.username)) return toast.error("Username noto'g'ri (3-30 ta harf, raqam, _)")
    setBusy(true)
    const a = await supabase.from('profiles').update({ first_name: f.first_name || null, last_name: f.last_name || null, username: f.username, bio: f.bio || null, location: f.location || null }).eq('id', user.id)
    const b = await supabase.from('private_info').upsert({ id: user.id, phone: f.phone || null })
    setBusy(false)
    if (a.error || b.error) return toast.error(a.error?.message.includes('unique') ? 'Bu username band' : (a.error || b.error)!.message)
    toast.success('Profil saqlandi'); refresh()
  }
  const avatar = async (file?: File) => {
    if (!file || !user) return
    try { const [url] = await uploadFiles('avatars', user.id, [file]); const { error } = await supabase.from('profiles').update({ avatar_url: url }).eq('id', user.id); if (error) throw error; toast.success('Rasm yangilandi'); refresh() } catch (e: any) { toast.error(e.message) }
  }
  const del = async (id: string) => {
    if (!confirm("O'chirishni tasdiqlaysizmi?")) return
    const { error } = await supabase.from('products').delete().eq('id', id)
    if (error) return toast.error(error.message)
    setItems((x) => x!.filter((p) => p.id !== id)); toast.success("E'lon o'chirildi")
  }
  if (!profile) return <div className="skeleton h-64 rounded-3xl" />
  const up = (k: string) => (e: any) => setF({ ...f, [k]: e.target.value })
  return (
    <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
      <form onSubmit={save} className="glass space-y-3 rounded-3xl p-6">
        <label className="mx-auto grid h-24 w-24 cursor-pointer place-items-center overflow-hidden rounded-full bg-brand/10 text-xs text-brand">
          {profile.avatar_url ? <img src={profile.avatar_url} alt="" className="h-full w-full object-cover" /> : 'Rasm'}
          <input type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => avatar(e.target.files?.[0])} />
        </label>
        <div className="grid grid-cols-2 gap-2"><input className="input" placeholder="Ism" value={f.first_name} onChange={up('first_name')} /><input className="input" placeholder="Familiya" value={f.last_name} onChange={up('last_name')} /></div>
        <input className="input" placeholder="Username" value={f.username} onChange={up('username')} />
        <input className="input" placeholder="Telefon raqami" value={f.phone} onChange={up('phone')} />
        <input className="input" placeholder="Joylashuv" value={f.location} onChange={up('location')} />
        <textarea className="input" placeholder="Bio" value={f.bio} onChange={up('bio')} maxLength={300} />
        <button disabled={busy} className="btn-primary w-full">Saqlash</button>
        <button type="button" onClick={async () => { await supabase.auth.signOut(); router.push('/') }} className="btn-ghost w-full"><LogOut className="h-4 w-4" />Chiqish</button>
      </form>
      <div className="space-y-3">
        <div className="flex items-center justify-between"><h2 className="text-xl font-bold">Mening e'lonlarim</h2><Link href="/sell" className="btn-primary">+ Yangi e'lon</Link></div>
        {items === null ? <div className="skeleton h-24 rounded-2xl" /> : items.length === 0 ? <p className="glass rounded-2xl p-8 text-center text-black/50">Hali e'lon yo'q</p> :
          items.map((p) => (
            <div key={p.id} className="glass flex items-center gap-3 rounded-2xl p-3">
              <div className="h-16 w-16 overflow-hidden rounded-xl bg-white">{p.images[0] && <img src={p.images[0]} alt="" className="h-full w-full object-cover" />}</div>
              <Link href={`/products/${p.id}`} className="min-w-0 flex-1"><p className="truncate font-semibold">{p.title}</p><p className="text-sm font-bold text-brand">{money(p.price)}</p></Link>
              <Link href={`/sell?id=${p.id}`} className="btn-ghost !px-3" aria-label="Tahrirlash"><Pencil className="h-4 w-4" /></Link>
              <button onClick={() => del(p.id)} className="btn-danger !px-3" aria-label="O'chirish"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
      </div>
    </div>
  )
}
