export type Profile = { id: string; username: string; first_name: string | null; last_name: string | null; bio: string | null; location: string | null; avatar_url: string | null; role: 'user' | 'admin'; created_at: string }
export type Category = { id: number; slug: string; name: string }
export type Product = {
  id: string; seller_id: string; category_id: number; title: string; description: string | null; price: number
  condition: 'new' | 'used'; images: string[]; contact_phone: string | null; is_active: boolean; created_at: string
  profiles?: Pick<Profile, 'username' | 'first_name' | 'last_name' | 'avatar_url'>
  categories?: { name: string; slug: string }
}
export const SEL = '*, profiles(username,first_name,last_name,avatar_url), categories(name,slug)'
