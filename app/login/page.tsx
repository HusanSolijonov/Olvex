'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { supabase } from '@/lib/supabase'

export default function Login() {
  const router = useRouter()
  const [mode, setMode] = useState<'in' | 'up'>('in'); const [busy, setBusy] = useState(false)
  const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [username, setUsername] = useState('')
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true)
    try {
      if (mode === 'up') {
        if (!/^[a-zA-Z0-9_]{3,30}$/.test(username)) throw new Error("Username 3-30 ta harf, raqam yoki _ bo'lishi kerak")
        if (password.length < 8) throw new Error("Parol kamida 8 belgi bo'lsin")
        const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { username } } })
        if (error) throw error
        if (!data.session) { toast.success("Emailingizni tasdiqlang, so'ng kiring"); setMode('in'); return }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
      }
      toast.success('Xush kelibsiz!'); router.push('/')
    } catch (err: any) { toast.error(err.message || 'Xatolik') } finally { setBusy(false) }
  }
  return (
    <form onSubmit={submit} className="glass mx-auto mt-8 max-w-md space-y-4 rounded-3xl p-8">
      <div className="grid grid-cols-2 rounded-xl bg-black/5 p-1 text-sm font-semibold">
        {(['in', 'up'] as const).map((m) => <button type="button" key={m} onClick={() => setMode(m)} className={`rounded-lg py-2 transition ${mode === m ? 'bg-white shadow' : 'text-black/50'}`}>{m === 'in' ? 'Kirish' : "Ro'yxatdan o'tish"}</button>)}
      </div>
      {mode === 'up' && <input className="input" placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} required />}
      <input className="input" type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      <input className="input" type="password" placeholder="Parol" value={password} onChange={(e) => setPassword(e.target.value)} required />
      <button disabled={busy} className="btn-primary w-full">{busy ? 'Kuting...' : mode === 'in' ? 'Kirish' : "Ro'yxatdan o'tish"}</button>
    </form>
  )
}
