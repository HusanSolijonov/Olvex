'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Heart, Pencil, Phone, ShoppingBag, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { supabase } from '@/lib/supabase'
import { Product, SEL } from '@/lib/types'
import { money, sellerName } from '@/lib/utils'
import { useApp } from '@/components/Providers'

export default function ProductPage({ params }: { params: { id: string } }) {
  const { user, favs, toggleFav, addToCart } = useApp(); const router = useRouter()
  const [p, setP] = useState<Product | null | undefined>(undefined); const [img, setImg] = useState(0)
  useEffect(() => { supabase.from('products').select(SEL).eq('id', params.id).maybeSingle().then(({ data }) => setP((data as any) || null)) }, [params.id])
  if (p === undefined) return <div className="skeleton h-96 rounded-3xl" />
  if (!p) return <p className="glass rounded-2xl p-10 text-center">E'lon topilmadi</p>
  const mine = user?.id === p.seller_id
  const del = async () => {
    if (!confirm("E'lonni o'chirishni tasdiqlaysizmi?")) return
    const { error } = await supabase.from('products').delete().eq('id', p.id)
    if (error) return toast.error(error.message)
    toast.success("E'lon o'chirildi"); router.push('/profile')
  }
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="space-y-3">
        <div className="glass aspect-square overflow-hidden rounded-3xl">{p.images[img] ? <img src={p.images[img]} alt={p.title} className="h-full w-full object-cover" /> : null}</div>
        <div className="flex gap-2 overflow-x-auto">{p.images.map((u, i) => <button key={u} onClick={() => setImg(i)} className={`h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 ${i === img ? 'border-brand' : 'border-transparent'}`}><img src={u} alt="" className="h-full w-full object-cover" /></button>)}</div>
      </div>
      <div className="glass space-y-4 rounded-3xl p-6">
        <p className="text-sm text-black/50">{p.categories?.name} · {p.condition === 'new' ? 'Yangi' : 'Ishlatilgan'}</p>
        <h1 className="text-2xl font-black">{p.title}</h1>
        <p className="text-3xl font-black text-brand">{money(p.price)}</p>
        <p className="whitespace-pre-wrap text-black/70">{p.description}</p>
        <Link href={`/seller/${p.profiles?.username}`} className="btn-ghost w-full justify-start">Sotuvchi: {sellerName(p.profiles)}</Link>
        {p.contact_phone && <a href={`tel:${p.contact_phone}`} className="btn-ghost w-full"><Phone className="h-4 w-4" />{p.contact_phone}</a>}
        <div className="flex gap-2">
          <button onClick={() => addToCart(p.id)} className="btn-primary flex-1"><ShoppingBag className="h-4 w-4" />Savatga</button>
          <button onClick={() => toggleFav(p.id)} className="btn-ghost" aria-label="Sevimli"><Heart className={`h-5 w-5 ${favs.has(p.id) ? 'fill-red-500 text-red-500' : ''}`} /></button>
        </div>
        {(mine || false) && <div className="flex gap-2"><Link href={`/sell?id=${p.id}`} className="btn-ghost flex-1"><Pencil className="h-4 w-4" />Tahrirlash</Link><button onClick={del} className="btn-danger flex-1"><Trash2 className="h-4 w-4" />O'chirish</button></div>}
      </div>
    </div>
  )
}
