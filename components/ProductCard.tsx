'use client'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Heart } from 'lucide-react'
import { useApp } from './Providers'
import { money, sellerName } from '@/lib/utils'
import type { Product } from '@/lib/types'

export default function ProductCard({ p }: { p: Product }) {
  const { favs, toggleFav } = useApp(); const fav = favs.has(p.id)
  return (
    <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} whileHover={{ y: -6 }} transition={{ duration: 0.35 }} className="glass group overflow-hidden rounded-2xl">
      <div className="relative aspect-square overflow-hidden bg-white">
        {p.images[0] ? <img src={p.images[0]} alt={p.title} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /> : <div className="grid h-full place-items-center text-black/30">Rasm yo'q</div>}
        <motion.button whileTap={{ scale: 0.8 }} onClick={() => toggleFav(p.id)} aria-label="Sevimli" className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white/90 shadow">
          <motion.span key={String(fav)} initial={{ scale: 0.5 }} animate={{ scale: 1 }}><Heart className={`h-5 w-5 ${fav ? 'fill-red-500 text-red-500' : 'text-black/50'}`} /></motion.span>
        </motion.button>
      </div>
      <div className="space-y-1.5 p-4">
        <h3 className="line-clamp-1 font-semibold">{p.title}</h3>
        <p className="text-lg font-extrabold text-brand">{money(p.price)}</p>
        <Link href={`/seller/${p.profiles?.username}`} className="block text-xs text-black/50 hover:text-brand">{sellerName(p.profiles)}</Link>
        <Link href={`/products/${p.id}`} className="btn-primary mt-2 w-full">Batafsil ko'rish</Link>
      </div>
    </motion.div>
  )
}

export function Grid({ items }: { items: Product[] | null }) {
  if (!items) return <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">{Array.from({ length: 8 }).map((_, i) => <div key={i} className="skeleton h-72 rounded-2xl" />)}</div>
  if (!items.length) return <p className="glass rounded-2xl p-10 text-center text-black/50">Hozircha mahsulot topilmadi</p>
  return <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">{items.map((p) => <ProductCard key={p.id} p={p} />)}</div>
}
