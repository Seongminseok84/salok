import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'salok — 살쪄도 괜찮아',
  description: '기록하면 달라지니까',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className="min-h-screen bg-gray-50 font-sans antialiased">
        {children}
      </body>
    </html>
  )
}
