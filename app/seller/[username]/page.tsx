'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Product, Profile, SEL } from '@/lib/types'
import { Grid } from '@/components/ProductCard'

export default function Seller({ params }: { params: { username: string } }) {
  const [s, setS] = useState<Profile | null | undefined>(undefined); const [items, setItems] = useState<Product[] | null>(null)
  useEffect(() => {
    supabase.from('profiles').select('*').eq('username', params.username).maybeSingle().then(async ({ data }) => {
      setS(data as Profile | null)
      if (data) { const r = await supabase.from('products').select(SEL).eq('seller_id', data.id).eq('is_active', true).order('created_at', { ascending: false }); setItems((r.data as any) || []) }
    })
  }, [params.username])
  if (s === undefined) return <div className="skeleton h-40 rounded-3xl" />
  if (!s) return <p className="glass rounded-2xl p-10 text-center">Sotuvchi topilmadi</p>
  return (
    <div className="space-y-6">
      <div className="glass flex items-center gap-4 rounded-3xl p-6">
        <div className="h-20 w-20 overflow-hidden rounded-full bg-brand/10">{s.avatar_url && <img src={s.avatar_url} alt="" className="h-full w-full object-cover" />}</div>
        <div><h1 className="text-xl font-black">{[s.first_name, s.last_name].filter(Boolean).join(' ') || s.username}</h1><p className="text-sm text-black/50">@{s.username}{s.location && ` · ${s.location}`}</p>{s.bio && <p className="mt-1 text-sm">{s.bio}</p>}</div>
      </div>
      <Grid items={items} />
    </div>
  )
}
