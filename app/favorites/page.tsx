'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { Product, SEL } from '@/lib/types'
import { Grid } from '@/components/ProductCard'
import { useApp } from '@/components/Providers'

export default function Favorites() {
  const { user, loading, favs } = useApp(); const router = useRouter(); const [items, setItems] = useState<Product[] | null>(null)
  useEffect(() => { if (!loading && !user) router.replace('/login') }, [loading, user, router])
  useEffect(() => { if (!user) return; supabase.from('favorites').select(`products(${SEL})`).then(({ data }) => setItems(((data || []) as any[]).map((x) => x.products).filter(Boolean))) }, [user])
  return <div className="space-y-4"><h1 className="text-2xl font-black">Sevimlilar</h1><Grid items={items && items.filter((p) => favs.has(p.id))} /></div>
}
