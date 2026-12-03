'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Minus, Plus, Trash2, Phone } from 'lucide-react'
import { toast } from 'sonner'
import { supabase } from '@/lib/supabase'
import { Product, SEL } from '@/lib/types'
import { money } from '@/lib/utils'
import { useApp } from '@/components/Providers'

type Item = { quantity: number; products: Product }
export default function Cart() {
  const { user, loading, refreshCart } = useApp(); const router = useRouter(); const [items, setItems] = useState<Item[] | null>(null)
  useEffect(() => { if (!loading && !user) router.replace('/login') }, [loading, user, router])
  const load = () => supabase.from('cart_items').select(`quantity, products(${SEL})`).then(({ data }) => setItems(((data || []) as any[]).filter((x) => x.products)))
  useEffect(() => { if (user) load() }, [user])
  const setQty = async (id: string, q: number) => {
    if (!user) return
    const { error } = q < 1 ? await supabase.from('cart_items').delete().eq('product_id', id).eq('user_id', user.id) : await supabase.from('cart_items').update({ quantity: q }).eq('product_id', id).eq('user_id', user.id)
    if (error) return toast.error(error.message)
    await load(); refreshCart()
  }
  if (!items) return <div className="skeleton h-40 rounded-3xl" />
  const total = items.reduce((s, i) => s + Number(i.products.price) * i.quantity, 0)
  if (!items.length) return <p className="glass rounded-2xl p-10 text-center text-black/50">Savat bo'sh. <Link href="/" className="text-brand">Xarid qilish</Link></p>
  return (
    <div className="mx-auto max-w-3xl space-y-3">
      <h1 className="text-2xl font-black">Savat</h1>
      {items.map(({ quantity, products: p }) => (
        <div key={p.id} className="glass flex items-center gap-3 rounded-2xl p-3">
          <div className="h-16 w-16 overflow-hidden rounded-xl bg-white">{p.images[0] && <img src={p.images[0]} alt="" className="h-full w-full object-cover" />}</div>
          <Link href={`/products/${p.id}`} className="min-w-0 flex-1"><p className="truncate font-semibold">{p.title}</p><p className="text-sm font-bold text-brand">{money(p.price)}</p>{p.contact_phone && <a href={`tel:${p.contact_phone}`} onClick={(e) => e.stopPropagation()} className="inline-flex items-center gap-1 text-xs text-black/50"><Phone className="h-3 w-3" />{p.contact_phone}</a>}</Link>
          <div className="flex items-center gap-1"><button className="btn-ghost !px-2" onClick={() => setQty(p.id, quantity - 1)}><Minus className="h-4 w-4" /></button><span className="w-6 text-center">{quantity}</span><button className="btn-ghost !px-2" onClick={() => setQty(p.id, quantity + 1)}><Plus className="h-4 w-4" /></button></div>
          <button className="btn-danger !px-2" onClick={() => setQty(p.id, 0)} aria-label="O'chirish"><Trash2 className="h-4 w-4" /></button>
        </div>
      ))}
      <div className="glass flex items-center justify-between rounded-2xl p-4 text-lg font-black"><span>Jami</span><span className="text-brand">{money(total)}</span></div>
      <p className="text-center text-sm text-black/50">To'lov sotuvchi bilan kelishiladi — telefon orqali bog'laning.</p>
    </div>
  )
}
