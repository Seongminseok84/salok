'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const NAV = [
  { href: '/dashboard', icon: '🏠', label: '홈' },
  { href: '/log',       icon: '⚖️',  label: '인바디' },
  { href: '/activity',  icon: '🥗',  label: '기록' },
  { href: '/charts',    icon: '📊',  label: '차트' },
  { href: '/gallery',   icon: '📸',  label: '사진첩' },
  { href: '/goals',     icon: '🎯',  label: '목표' },
  { href: '/ranking',   icon: '🏆',  label: '내기' },
]

export default function BottomNav() {
  const pathname = usePathname()

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-10 border-t border-gray-100 bg-white">
      <div className="mx-auto flex max-w-lg">
        {NAV.map(({ href, icon, label }) => {
          const active = pathname === href
          return (
            <Link
              key={href}
              href={href}
              className={`flex flex-1 flex-col items-center py-3 text-xs transition ${
                active ? 'text-green-600' : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              <span className="text-xl">{icon}</span>
              <span className={`mt-0.5 font-medium ${active ? 'text-green-600' : ''}`}>
                {label}
              </span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
