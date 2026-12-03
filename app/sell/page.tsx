'use client'
import { Suspense, useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { ImagePlus, X } from 'lucide-react'
import { toast } from 'sonner'
import { supabase } from '@/lib/supabase'
import { Category } from '@/lib/types'
import { uploadFiles } from '@/lib/utils'
import { useApp } from '@/components/Providers'

function Form() {
  const { user, loading } = useApp(); const router = useRouter(); const id = useSearchParams().get('id')
  const [cats, setCats] = useState<Category[]>([]); const [busy, setBusy] = useState(false)
  const [f, setF] = useState({ title: '', category_id: '', price: '', condition: 'new', description: '', contact_phone: '' })
  const [old, setOld] = useState<string[]>([]); const [files, setFiles] = useState<File[]>([])
  const previews = files.map((x) => URL.createObjectURL(x))
  useEffect(() => { if (!loading && !user) router.replace('/login') }, [loading, user, router])
  useEffect(() => { supabase.from('categories').select('*').order('id').then(({ data }) => setCats(data || [])) }, [])
  useEffect(() => {
    if (!id || !user) return
    supabase.from('products').select('*').eq('id', id).maybeSingle().then(({ data }) => {
      if (!data || data.seller_id !== user.id) { toast.error("Bu e'lonni tahrirlay olmaysiz"); return router.replace('/profile') }
      setF({ title: data.title, category_id: String(data.category_id), price: String(data.price), condition: data.condition, description: data.description || '', contact_phone: data.contact_phone || '' }); setOld(data.images)
    })
  }, [id, user, router])
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); if (!user) return
    if (f.title.trim().length < 3) return toast.error("Nom kamida 3 belgi bo'lsin")
    if (!f.category_id) return toast.error('Kategoriyani tanlang')
    if (!(Number(f.price) >= 0) || f.price === '') return toast.error("Narxni to'g'ri kiriting")
    if (old.length + files.length === 0) return toast.error('Kamida bitta rasm yuklang')
    setBusy(true)
    try {
      const urls = [...old, ...(await uploadFiles('product-images', user.id, files))]
      const row = { title: f.title.trim(), category_id: Number(f.category_id), price: Number(f.price), condition: f.condition, description: f.description.trim() || null, contact_phone: f.contact_phone.trim() || null, images: urls }
      const r = id ? await supabase.from('products').update(row).eq('id', id).select('id').single() : await supabase.from('products').insert({ ...row, seller_id: user.id }).select('id').single()
      if (r.error) throw r.error
      toast.success(id ? "E'lon yangilandi" : "E'lon joylandi"); router.push(`/products/${r.data.id}`)
    } catch (err: any) { toast.error(err.message || 'Xatolik') } finally { setBusy(false) }
  }
  const up = (k: string) => (e: any) => setF({ ...f, [k]: e.target.value })
  return (
    <form onSubmit={submit} className="glass mx-auto max-w-2xl space-y-4 rounded-3xl p-6">
      <h1 className="text-2xl font-black">{id ? "E'lonni tahrirlash" : "E'lon joylash"}</h1>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {old.map((u) => <div key={u} className="relative aspect-square overflow-hidden rounded-xl"><img src={u} alt="" className="h-full w-full object-cover" /><button type="button" onClick={() => setOld(old.filter((x) => x !== u))} className="absolute right-1 top-1 rounded-full bg-black/60 p-1 text-white"><X className="h-3 w-3" /></button></div>)}
        {previews.map((u, i) => <div key={u} className="relative aspect-square overflow-hidden rounded-xl"><img src={u} alt="" className="h-full w-full object-cover" /><button type="button" onClick={() => setFiles(files.filter((_, j) => j !== i))} className="absolute right-1 top-1 rounded-full bg-black/60 p-1 text-white"><X className="h-3 w-3" /></button></div>)}
        {old.length + files.length < 8 && <label className="grid aspect-square cursor-pointer place-items-center rounded-xl border-2 border-dashed border-brand/40 text-brand hover:bg-brand/5"><ImagePlus /><input type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => { setFiles([...files, ...Array.from(e.target.files || [])].slice(0, 8 - old.length)); e.target.value = '' }} /></label>}
      </div>
      <input className="input" placeholder="Mahsulot nomi" value={f.title} onChange={up('title')} maxLength={120} />
      <div className="grid gap-3 sm:grid-cols-2">
        <select className="input" value={f.category_id} onChange={up('category_id')}><option value="">Kategoriya</option>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <select className="input" value={f.condition} onChange={up('condition')}><option value="new">Yangi</option><option value="used">Ishlatilgan</option></select>
        <input className="input" type="number" min={0} placeholder="Narxi (so'm)" value={f.price} onChange={up('price')} />
        <input className="input" placeholder="Aloqa telefoni" value={f.contact_phone} onChange={up('contact_phone')} />
      </div>
      <textarea className="input min-h-32" placeholder="Tavsif" value={f.description} onChange={up('description')} maxLength={3000} />
      <button disabled={busy} className="btn-primary w-full">{busy ? 'Saqlanmoqda...' : 'Saqlash'}</button>
    </form>
  )
}
export default function Sell() { return <Suspense fallback={<div className="skeleton h-96 rounded-3xl" />}><Form /></Suspense> }
