import { supabase } from './supabase'
export const money = (n: number) => new Intl.NumberFormat('uz-UZ').format(Number(n)) + " so'm"
export const sellerName = (p?: { username: string; first_name: string | null; last_name: string | null }) =>
  p ? ([p.first_name, p.last_name].filter(Boolean).join(' ') || p.username) : ''
export async function uploadFiles(bucket: string, uid: string, files: File[]) {
  const urls: string[] = []
  for (const f of files) {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(f.type)) throw new Error('Faqat JPG, PNG yoki WEBP rasm yuklang')
    if (f.size > 5 * 1024 * 1024) throw new Error('Har bir rasm 5 MB dan oshmasligi kerak')
    const path = `${uid}/${crypto.randomUUID()}.${f.name.split('.').pop()}`
    const { error } = await supabase.storage.from(bucket).upload(path, f, { cacheControl: '3600' })
    if (error) throw error
    urls.push(supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl)
  }
  return urls
}
