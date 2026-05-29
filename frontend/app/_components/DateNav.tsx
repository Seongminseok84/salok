'use client'

import { useRef } from 'react'
import { localToday } from '@/lib/date'

interface Props {
  date: string
  onChange: (date: string) => void
  maxDate?: string
}

const DAYS = ['일', '월', '화', '수', '목', '금', '토']

function fmt(dateStr: string) {
  const d = new Date(dateStr + 'T00:00:00')
  return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 (${DAYS[d.getDay()]})`
}

function shift(dateStr: string, n: number) {
  const d = new Date(dateStr + 'T00:00:00')
  d.setDate(d.getDate() + n)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export default function DateNav({ date, onChange, maxDate }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const max = maxDate ?? localToday()
  const canNext = date < max

  return (
    <div className="flex items-center gap-1">
      <button
        onClick={() => onChange(shift(date, -1))}
        className="px-1 text-lg text-gray-400 hover:text-gray-600"
      >
        ‹
      </button>
      <button
        onClick={() => inputRef.current?.showPicker?.()}
        className="text-sm font-semibold text-gray-700 hover:text-green-600 transition"
      >
        {fmt(date)}
      </button>
      <input
        ref={inputRef}
        type="date"
        max={max}
        value={date}
        onChange={(e) => e.target.value && onChange(e.target.value)}
        className="sr-only"
      />
      <button
        onClick={() => canNext && onChange(shift(date, 1))}
        disabled={!canNext}
        className={`px-1 text-lg transition ${canNext ? 'text-gray-400 hover:text-gray-600' : 'text-gray-200'}`}
      >
        ›
      </button>
    </div>
  )
}
