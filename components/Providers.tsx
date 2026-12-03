'use client'
import { createContext, useCallback, useContext, useEffect, useState, ReactNode } from 'react'
import { Toaster, toast } from 'sonner'
import type { User } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'
import type { Profile } from '@/lib/types'

type Ctx = {
  user: User | null; profile: Profile | null; loading: boolean; favs: Set<string>; cartCount: number
  refresh: () => Promise<void>; toggleFav: (id: string) => Promise<void>; addToCart: (id: string) => Promise<void>; refreshCart: () => Promise<void>
}
const C = createContext<Ctx>(null as any)
export const useApp = () => useContext(C)

export default function Providers({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [favs, setFavs] = useState<Set<string>>(new Set())
  const [cartCount, setCartCount] = useState(0)

  const load = useCallback(async (u: User | null) => {
    setUser(u)
    if (!u) { setProfile(null); setFavs(new Set()); setCartCount(0); setLoading(false); return }
    const [p, f, c] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', u.id).single(),
      supabase.from('favorites').select('product_id'),
      supabase.from('cart_items').select('quantity'),
    ])
    setProfile(p.data as Profile | null)
    setFavs(new Set((f.data || []).map((x: any) => x.product_id)))
    setCartCount((c.data || []).reduce((s: number, x: any) => s + x.quantity, 0))
    setLoading(false)
  }, [])

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => load(data.session?.user ?? null))
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => { load(s?.user ?? null) })
    return () => sub.subscription.unsubscribe()
  }, [load])

  const refresh = async () => load(user)
  const refreshCart = async () => {
    const { data } = await supabase.from('cart_items').select('quantity')
    setCartCount((data || []).reduce((s: number, x: any) => s + x.quantity, 0))
  }
  const toggleFav = async (id: string) => {
    if (!user) return void toast.error("Sevimlilarga qo'shish uchun tizimga kiring")
    const has = favs.has(id)
    const next = new Set(favs); has ? next.delete(id) : next.add(id); setFavs(next)
    const { error } = has
      ? await supabase.from('favorites').delete().eq('product_id', id).eq('user_id', user.id)
      : await supabase.from('favorites').insert({ product_id: id, user_id: user.id })
    if (error) { setFavs(favs); toast.error(error.message) }
  }
  const addToCart = async (id: string) => {
    if (!user) return void toast.error('Savatga qo\'shish uchun tizimga kiring')
    const { data: ex } = await supabase.from('cart_items').select('quantity').eq('product_id', id).maybeSingle()
    const { error } = ex
      ? await supabase.from('cart_items').update({ quantity: ex.quantity + 1 }).eq('product_id', id).eq('user_id', user.id)
      : await supabase.from('cart_items').insert({ product_id: id, user_id: user.id, quantity: 1 })
    if (error) return void toast.error(error.message)
    toast.success("Savatga qo'shildi"); refreshCart()
  }

  return (
    <C.Provider value={{ user, profile, loading, favs, cartCount, refresh, toggleFav, addToCart, refreshCart }}>
      {children}
      <Toaster position="top-center" richColors />
    </C.Provider>
  )
}
