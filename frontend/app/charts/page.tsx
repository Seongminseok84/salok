'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts'
import api from '@/lib/api'
import { getUser } from '@/lib/auth'
import BottomNav from '@/app/_components/BottomNav'

interface DailyLog {
  logDate: string
  currentWeight: number | null
  muscleMass: number | null
  bodyFatPct: number | null
}

type Metric = 'currentWeight' | 'muscleMass' | 'bodyFatPct'
type Shortcut = 7 | 30 | 90

const METRICS: { value: Metric; label: string; unit: string; color: string }[] = [
  { value: 'currentWeight', label: '체중',    unit: 'kg', color: '#22c55e' },
  { value: 'muscleMass',    label: '골격근량', unit: 'kg', color: '#8b5cf6' },
  { value: 'bodyFatPct',    label: '체지방량', unit: 'kg', color: '#f97316' },
]

const SHORTCUTS: { value: Shortcut; label: string }[] = [
  { value: 7,  label: '1주' },
  { value: 30, label: '1개월' },
  { value: 90, label: '3개월' },
]

function localToday() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function addDays(dateStr: string, n: number) {
  const d = new Date(dateStr + 'T00:00:00')
  d.setDate(d.getDate() + n)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function daysBetween(from: string, to: string) {
  return Math.round((new Date(to + 'T00:00:00').getTime() - new Date(from + 'T00:00:00').getTime()) / 86400000)
}

function formatDateLabel(dateStr: string, totalDays: number) {
  const d = new Date(dateStr + 'T00:00:00')
  if (totalDays <= 7) {
    return `${d.getMonth() + 1}/${d.getDate()}(${['일','월','화','수','목','금','토'][d.getDay()]})`
  }
  return `${d.getMonth() + 1}/${d.getDate()}`
}

function formatKorDate(dateStr: string) {
  const d = new Date(dateStr + 'T00:00:00')
  const dow = ['일','월','화','수','목','금','토'][d.getDay()]
  return `${d.getMonth() + 1}월 ${d.getDate()}일(${dow})`
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function CustomDot(props: any) {
  const { cx, cy, value, stroke } = props
  if (value == null) return null
  return <circle cx={cx} cy={cy} r={3} fill={stroke} stroke="white" strokeWidth={1.5} />
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function CustomTooltip({ active, payload, label, unit }: any) {
  if (!active || !payload?.length || payload[0].value == null) return null
  return (
    <div className="rounded-xl border border-gray-100 bg-white px-3 py-2 shadow-lg text-xs">
      <p className="mb-1 font-semibold text-gray-500">{label}</p>
      <p className="font-bold text-gray-900">{payload[0].value} {unit}</p>
    </div>
  )
}

export default function ChartsPage() {
  const router = useRouter()
  const user = getUser()
  const today = useMemo(() => localToday(), [])

  const [metric, setMetric] = useState<Metric>('currentWeight')
  const [fromDate, setFromDate] = useState(() => addDays(today, -29))
  const [logs, setLogs] = useState<DailyLog[]>([])
  const [loading, setLoading] = useState(true)
  const fromInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!user) { router.push('/'); return }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!user) return
    if (fromDate > today) return
    setLoading(true)
    api.get(`/api/users/${user.userId}/daily-logs?from=${fromDate}&to=${today}`)
      .then((r) => setLogs(r.data))
      .catch(() => setLogs([]))
      .finally(() => setLoading(false))
  }, [fromDate]) // eslint-disable-line react-hooks/exhaustive-deps

  const activeShortcut: Shortcut | null = useMemo(() => {
    for (const s of SHORTCUTS) {
      if (fromDate === addDays(today, -(s.value - 1))) return s.value
    }
    return null
  }, [fromDate, today])

  const totalDays = daysBetween(fromDate, today) + 1

  const currentMeta = METRICS.find((m) => m.value === metric)!

  const chartData = useMemo(() => {
    return logs
      .filter((l) => l[metric] != null)
      .sort((a, b) => a.logDate.localeCompare(b.logDate))
      .map((l) => ({
        date: l.logDate,
        label: formatDateLabel(l.logDate, totalDays),
        value: l[metric] as number,
      }))
  }, [logs, metric, totalDays])

  const values = chartData.map((d) => d.value).filter((v): v is number => v != null)

  const stats = useMemo(() => {
    if (values.length === 0) return null
    const min = Math.min(...values)
    const max = Math.max(...values)
    const avg = values.reduce((a, b) => a + b, 0) / values.length
    const sortedByDate = logs
      .filter((l) => l[metric] != null)
      .sort((a, b) => a.logDate.localeCompare(b.logDate))
    const first = sortedByDate[0]?.[metric] as number
    const last  = sortedByDate[sortedByDate.length - 1]?.[metric] as number
    const change = last - first
    return { min, max, avg, change, count: values.length }
  }, [values, logs, metric])

  const yMin = values.length ? Math.floor(Math.min(...values) * 10 - 5) / 10 : undefined
  const yMax = values.length ? Math.ceil(Math.max(...values) * 10 + 5) / 10 : undefined

  const xInterval = totalDays <= 7 ? 0 : totalDays <= 30 ? 4 : totalDays <= 90 ? 9 : Math.floor(totalDays / 10)

  return (
    <div className="mx-auto min-h-screen max-w-lg bg-gray-50 pb-24">
      <header className="bg-white px-5 py-4 shadow-sm">
        <h1 className="text-lg font-bold text-gray-900">차트</h1>
        <div className="mt-3 flex gap-2">
          {METRICS.map((m) => (
            <button
              key={m.value}
              onClick={() => setMetric(m.value)}
              className={`flex-1 rounded-full py-1.5 text-sm font-medium transition ${
                metric === m.value ? 'text-white shadow-sm' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
              style={metric === m.value ? { backgroundColor: m.color } : undefined}
            >
              {m.label}
            </button>
          ))}
        </div>
      </header>

      <div className="space-y-4 p-5">
        {/* 날짜 범위 */}
        <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-gray-100">
          <div className="flex items-center gap-2">
            <div className="flex flex-1 flex-col">
              <span className="mb-1 text-xs text-gray-400">시작일</span>
              <button
                type="button"
                onClick={() => fromInputRef.current?.showPicker()}
                className="rounded-xl bg-gray-50 px-3 py-2 text-left text-sm font-medium text-gray-800 ring-1 ring-gray-200 hover:ring-green-300 transition"
              >
                {formatKorDate(fromDate)}
              </button>
              <input
                ref={fromInputRef}
                type="date"
                value={fromDate}
                max={today}
                onChange={(e) => { if (e.target.value) setFromDate(e.target.value) }}
                className="sr-only"
              />
            </div>
            <div className="mt-4 text-gray-300">—</div>
            <div className="flex flex-1 flex-col">
              <span className="mb-1 text-xs text-gray-400">종료일</span>
              <div className="rounded-xl bg-gray-50 px-3 py-2 text-sm font-medium text-gray-800 ring-1 ring-gray-200">
                {formatKorDate(today)}
                <span className="ml-1 text-xs text-green-500 font-semibold">오늘</span>
              </div>
            </div>
          </div>

          <div className="mt-3 flex gap-1.5">
            <span className="self-center text-xs text-gray-400 mr-1">빠른 선택</span>
            {SHORTCUTS.map((s) => (
              <button
                key={s.value}
                onClick={() => setFromDate(addDays(today, -(s.value - 1)))}
                className={`rounded-lg px-3 py-1 text-xs font-medium transition ${
                  activeShortcut === s.value
                    ? 'bg-gray-800 text-white'
                    : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* 차트 */}
        <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-gray-100">
          {loading ? (
            <div className="flex h-48 items-center justify-center">
              <span className="text-sm text-gray-400">불러오는 중...</span>
            </div>
          ) : values.length === 0 ? (
            <div className="flex h-48 flex-col items-center justify-center gap-2">
              <p className="text-2xl">📉</p>
              <p className="text-sm text-gray-400">이 기간에 {currentMeta.label} 기록이 없어요</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 10, fill: '#9ca3af' }}
                  tickLine={false}
                  axisLine={false}
                  interval={xInterval}
                />
                <YAxis
                  domain={[yMin!, yMax!]}
                  tick={{ fontSize: 10, fill: '#9ca3af' }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip content={<CustomTooltip unit={currentMeta.unit} />} />
                {stats && (
                  <ReferenceLine
                    y={parseFloat(stats.avg.toFixed(1))}
                    stroke={currentMeta.color}
                    strokeDasharray="4 4"
                    strokeOpacity={0.4}
                  />
                )}
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke={currentMeta.color}
                  strokeWidth={2}
                  dot={<CustomDot />}
                  activeDot={{ r: 5, strokeWidth: 2, stroke: 'white' }}
                  connectNulls={false}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* 요약 통계 */}
        {stats && (
          <>
            <div className="grid grid-cols-4 gap-2">
              {[
                { label: '최저', value: stats.min.toFixed(1), highlight: undefined },
                { label: '최고', value: stats.max.toFixed(1), highlight: undefined },
                { label: '평균', value: stats.avg.toFixed(1), highlight: undefined },
                { label: '변화', value: (stats.change >= 0 ? '+' : '') + stats.change.toFixed(1), highlight: stats.change },
              ].map(({ label, value, highlight }) => (
                <div key={label} className="rounded-xl bg-white p-3 text-center shadow-sm ring-1 ring-gray-100">
                  <p className="text-xs text-gray-400">{label}</p>
                  <p
                    className={`mt-1 text-sm font-bold ${
                      highlight !== undefined
                        ? highlight < 0 ? 'text-blue-500' : highlight > 0 ? 'text-orange-500' : 'text-gray-700'
                        : 'text-gray-800'
                    }`}
                  >
                    {value}
                    <span className="text-xs font-normal text-gray-400"> {currentMeta.unit}</span>
                  </p>
                </div>
              ))}
            </div>
            <p className="text-center text-xs text-gray-400">{stats.count}개의 기록</p>
          </>
        )}
      </div>

      <BottomNav />
    </div>
  )
}
