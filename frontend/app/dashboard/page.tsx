'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import api from '@/lib/api'
import { getUser, logout } from '@/lib/auth'
import BottomNav from '@/app/_components/BottomNav'
import DateNav from '@/app/_components/DateNav'
import UserSettingsModal from '@/app/_components/UserSettingsModal'
import { localToday } from '@/lib/date'

interface DailyLog {
  logId: number
  logDate: string
  currentWeight: number | null
  muscleMass: number | null
  bodyFatPct: number | null
  memo: string | null
}

interface Goal {
  goalId: number
  goalType: 'LOSS' | 'GAIN' | 'MUSCLE' | 'FAT_LOSS'
  startDate: string
  endDate: string
  startWeight: number
  targetWeight: number
  weeklyTargetDelta: number
  status: string
}

interface GoalWithValue extends Goal {
  latestValue: number | null
}

const GOAL_LABELS = { LOSS: '감량', GAIN: '증량', MUSCLE: '득근', FAT_LOSS: '체지방감량' }
const GOAL_COLORS = {
  LOSS:     { bg: 'bg-blue-50',   text: 'text-blue-600',   bar: 'bg-blue-400' },
  GAIN:     { bg: 'bg-orange-50', text: 'text-orange-600', bar: 'bg-orange-400' },
  MUSCLE:   { bg: 'bg-purple-50', text: 'text-purple-600', bar: 'bg-purple-400' },
  FAT_LOSS: { bg: 'bg-red-50',    text: 'text-red-600',    bar: 'bg-red-400' },
}

function calcProgress(goalType: Goal['goalType'], start: number, target: number, current: number): number {
  const raw = (goalType === 'LOSS' || goalType === 'FAT_LOSS')
    ? (start - current) / (start - target)
    : (current - start) / (target - start)
  return Math.min(Math.max(Math.round(raw * 100), 0), 100)
}

export default function DashboardPage() {
  const router = useRouter()
  const user = getUser()
  const [date, setDate] = useState(localToday)
  const [todayLog, setTodayLog] = useState<DailyLog | null>(null)
  const [goals, setGoals] = useState<GoalWithValue[]>([])
  const [showSettings, setShowSettings] = useState(false)

  useEffect(() => {
    if (!user) { router.push('/'); return }
    api.get(`/api/users/${user.userId}/goals/active`)
      .then(async (r) => {
        const list: Goal[] = r.data
        const withValues = await Promise.all(
          list.map(async (g) => {
            try {
              const vr = await api.get(`/api/users/${user.userId}/daily-logs/latest-value?goalType=${g.goalType}`)
              return { ...g, latestValue: vr.data.value ?? null }
            } catch {
              return { ...g, latestValue: null }
            }
          })
        )
        setGoals(withValues)
      })
      .catch(() => setGoals([]))
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!user) return
    api.get(`/api/users/${user.userId}/daily-logs/${date}`)
      .then((r) => setTodayLog(r.data))
      .catch(() => setTodayLog(null))
  }, [date]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleLogout = () => { logout(); router.push('/') }

  return (
    <div className="mx-auto min-h-screen max-w-lg bg-gray-50 pb-24">
      <header className="flex items-center justify-between bg-white px-5 py-4 shadow-sm">
        <div className="flex items-center gap-2">
          <span className="text-xl">🌿</span>
          <span className="text-lg font-bold text-gray-900">salok</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-500">{user?.nickname}</span>
          <button
            onClick={() => setShowSettings(true)}
            className="rounded-lg bg-gray-100 px-2.5 py-1.5 text-sm text-gray-500 hover:bg-gray-200"
            title="계정 설정"
          >
            ⚙️
          </button>
          <button
            onClick={handleLogout}
            className="rounded-lg bg-gray-100 px-3 py-1.5 text-xs text-gray-500 hover:bg-gray-200"
          >
            로그아웃
          </button>
        </div>
      </header>

      <div className="space-y-4 p-5">
        <DateNav date={date} onChange={setDate} />

        {/* 목표 진행률 */}
        {goals.length > 0 ? (
          <div className="space-y-3">
            {goals.map((goal) => {
              const colors = GOAL_COLORS[goal.goalType]
              const pct = goal.latestValue != null
                ? calcProgress(goal.goalType, goal.startWeight, goal.targetWeight, goal.latestValue)
                : null
              return (
                <div key={goal.goalId} className={`rounded-2xl p-5 ${colors.bg}`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <span className={`text-xs font-semibold ${colors.text}`}>
                        {GOAL_LABELS[goal.goalType]} 목표 진행 중
                      </span>
                      {pct != null ? (
                        <>
                          <p className="mt-1 text-2xl font-bold text-gray-900">{pct}%</p>
                          <p className="text-xs text-gray-500">현재 {goal.latestValue} kg</p>
                        </>
                      ) : (
                        <>
                          <p className="mt-1 text-2xl font-bold text-gray-900">—</p>
                          <p className="text-xs text-gray-500">아직 기록이 없어요</p>
                        </>
                      )}
                    </div>
                    <div className="text-right text-sm text-gray-600">
                      <p>{goal.startWeight} → {goal.targetWeight} kg</p>
                      <p className="text-xs text-gray-400">주당 {goal.weeklyTargetDelta} kg</p>
                    </div>
                  </div>
                  <div className="mt-4 h-2 rounded-full bg-white/60">
                    <div
                      className={`h-2 rounded-full transition-all ${colors.bar}`}
                      style={{ width: `${pct ?? 0}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <Link href="/goals" className="block rounded-2xl bg-white p-5 text-center shadow-sm ring-1 ring-gray-100 hover:shadow-md transition">
            <p className="text-2xl">🎯</p>
            <p className="mt-2 font-semibold text-gray-700">목표를 설정해보세요</p>
            <p className="text-sm text-gray-400">탭하면 설정 화면으로 이동합니다</p>
          </Link>
        )}

        {/* 지표 */}
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-gray-800">지표</h3>
            <Link href={`/log?date=${date}`} className="text-xs font-medium text-green-600 hover:underline">
              {todayLog ? '수정' : '+ 입력'}
            </Link>
          </div>
          {todayLog ? (
            <div className="mt-4 grid grid-cols-3 gap-3">
              <StatCard label="체중" value={todayLog.currentWeight} unit="kg" />
              <StatCard label="골격근량" value={todayLog.muscleMass} unit="kg" />
              <StatCard label="체지방량" value={todayLog.bodyFatPct} unit="kg" />
            </div>
          ) : (
            <p className="mt-3 text-center text-sm text-gray-400">이 날의 기록이 없어요</p>
          )}
        </div>

        {/* 빠른 이동 */}
        <div className="grid grid-cols-2 gap-3">
          <Link
            href={`/activity?category=DIET&date=${date}`}
            className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-gray-100 hover:shadow-md transition"
          >
            <span className="text-2xl">🥗</span>
            <div>
              <p className="text-sm font-semibold text-gray-700">식단 기록</p>
              <p className="text-xs text-gray-400">오늘 뭐 먹었나요?</p>
            </div>
          </Link>
          <Link
            href={`/activity?category=EXERCISE&date=${date}`}
            className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-gray-100 hover:shadow-md transition"
          >
            <span className="text-2xl">💪</span>
            <div>
              <p className="text-sm font-semibold text-gray-700">운동 기록</p>
              <p className="text-xs text-gray-400">오늘 운동했나요?</p>
            </div>
          </Link>
        </div>
      </div>

      <BottomNav />

      {showSettings && user && (
        <UserSettingsModal userId={user.userId} onClose={() => setShowSettings(false)} />
      )}
    </div>
  )
}

function StatCard({ label, value, unit }: { label: string; value: number | null; unit: string }) {
  return (
    <div className="rounded-xl bg-gray-50 p-3 text-center">
      <p className="text-xs text-gray-400">{label}</p>
      <p className="mt-1 text-lg font-bold text-gray-800">
        {value != null ? value : '—'}
        <span className="text-xs font-normal text-gray-400"> {value != null ? unit : ''}</span>
      </p>
    </div>
  )
}
