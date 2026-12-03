'use client'
import { Suspense } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { ShieldCheck, Sparkles, Zap } from 'lucide-react'
import Catalog from '@/components/Catalog'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Category } from '@/lib/types'

export default function Home() {
  const [cats, setCats] = useState<Category[]>([])
  useEffect(() => { supabase.from('categories').select('*').order('id').then(({ data }) => setCats(data || [])) }, [])
  return (
    <div className="space-y-10">
      <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-ink via-[#2a1f5c] to-brand-dark p-8 text-white md:p-14">
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-brand/50 blur-3xl" />
        <div className="relative max-w-xl space-y-4">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs backdrop-blur"><Sparkles className="h-3 w-3" />Yangi avlod marketplace</span>
          <h1 className="text-4xl font-black leading-tight md:text-5xl">Xohlagan narsangizni toping yoki soting</h1>
          <p className="text-white/70">Ro'yxatdan o'ting, e'lon joylang va minglab xaridorlarga yeting.</p>
          <div className="flex gap-3"><a href="#katalog" className="btn bg-white text-ink">Katalogga o'tish</a><Link href="/sell" className="btn border border-white/30 text-white hover:bg-white/10">E'lon joylash</Link></div>
        </div>
      </motion.section>
      <section className="grid gap-3 md:grid-cols-3">
        {[[Zap, 'Tez', "E'lon bir daqiqada joylanadi"], [ShieldCheck, 'Xavfsiz', "Ma'lumotlaringiz himoyalangan"], [Sparkles, 'Qulay', "Qidiruv va filtrlar bir joyda"]].map(([I, t, d]: any) => (
          <div key={t} className="glass flex items-center gap-3 rounded-2xl p-4"><I className="h-6 w-6 text-brand" /><div><b>{t}</b><p className="text-sm text-black/50">{d}</p></div></div>
        ))}
      </section>
      <section>
        <h2 className="mb-3 text-xl font-bold">Kategoriyalar</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {cats.map((c) => <Link key={c.id} href={`/?cat=${c.slug}#katalog`} className="glass rounded-2xl p-4 text-center text-sm font-semibold transition hover:-translate-y-1 hover:text-brand">{c.name}</Link>)}
        </div>
      </section>
      <Suspense fallback={<div className="skeleton h-64 rounded-2xl" />}><Catalog /></Suspense>
    </div>
  )
}
