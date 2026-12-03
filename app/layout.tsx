import './globals.css'
import type { Metadata } from 'next'
import Providers from '@/components/Providers'
import Navbar from '@/components/Navbar'

export const metadata: Metadata = { title: 'OLVEX — Premium marketplace', description: "Sotib oling va soting — OLVEX marketplace" }
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uz"><body>
      <Providers>
        <Navbar />
        <main className="mx-auto min-h-[70vh] max-w-7xl px-4 pb-24 pt-4 md:pb-10">{children}</main>
        <footer className="hidden border-t border-black/5 py-8 text-center text-sm text-black/50 md:block">© {new Date().getFullYear()} OLVEX marketplace</footer>
      </Providers>
    </body></html>
  )
}
