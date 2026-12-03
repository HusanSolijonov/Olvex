'use client'
import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { Category, Product, SEL } from '@/lib/types'
import { Grid } from './ProductCard'

export default function Catalog() {
  const sp = useSearchParams(); const router = useRouter()
  const q = sp.get('q') || '', cat = sp.get('cat') || '', sort = sp.get('sort') || 'new', min = sp.get('min') || '', max = sp.get('max') || ''
  const [cats, setCats] = useState<Category[]>([]); const [items, setItems] = useState<Product[] | null>(null)
  useEffect(() => { supabase.from('categories').select('*').order('id').then(({ data }) => setCats(data || [])) }, [])
  useEffect(() => {
    let cancelled = false; setItems(null)
    let qb = supabase.from('products').select(SEL).eq('is_active', true)
    const c = cats.find((x) => x.slug === cat)
    if (cat && !c) { if (cats.length) setItems([]); return }
    if (c) qb = qb.eq('category_id', c.id)
    if (q) qb = qb.ilike('title', `%${q.replace(/[%,_]/g, ' ')}%`)
    if (min) qb = qb.gte('price', Number(min)); if (max) qb = qb.lte('price', Number(max))
    qb = sort === 'cheap' ? qb.order('price', { ascending: true }) : sort === 'expensive' ? qb.order('price', { ascending: false }) : qb.order('created_at', { ascending: false })
    qb.limit(60).then(({ data }) => { if (!cancelled) setItems((data as any) || []) })
    return () => { cancelled = true }
  }, [q, cat, sort, min, max, cats])
  const set = (k: string, v: string) => { const n = new URLSearchParams(sp.toString()); v ? n.set(k, v) : n.delete(k); router.replace(`/?${n.toString()}#katalog`, { scroll: false }) }
  return (
    <section id="katalog" className="space-y-4">
      <div className="glass flex flex-wrap items-center gap-2 rounded-2xl p-3">
        <select className="input !w-auto" value={cat} onChange={(e) => set('cat', e.target.value)}><option value="">Barcha kategoriyalar</option>{cats.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}</select>
        <select className="input !w-auto" value={sort} onChange={(e) => set('sort', e.target.value)}><option value="new">Eng yangi</option><option value="cheap">Eng arzon</option><option value="expensive">Eng qimmat</option></select>
        <input className="input !w-32" type="number" min={0} placeholder="Narx dan" defaultValue={min} onBlur={(e) => set('min', e.target.value)} />
        <input className="input !w-32" type="number" min={0} placeholder="Narx gacha" defaultValue={max} onBlur={(e) => set('max', e.target.value)} />
        {q && <span className="text-sm text-black/60">Qidiruv: <b>{q}</b></span>}
      </div>
      <Grid items={items} />
    </section>
  )
}
