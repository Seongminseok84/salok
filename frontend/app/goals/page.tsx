'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import api from '@/lib/api'
import { getUser } from '@/lib/auth'
import BottomNav from '@/app/_components/BottomNav'

type GoalType = 'LOSS' | 'GAIN' | 'MUSCLE'

const GOAL_OPTIONS: { type: GoalType; icon: string; label: string; desc: string }[] = [
  { type: 'LOSS',   icon: '📉', label: '감량',  desc: '체중을 줄여요' },
  { type: 'MUSCLE', icon: '💪', label: '득근',  desc: '근육을 늘려요' },
  { type: 'GAIN',   icon: '📈', label: '증량',  desc: '체중을 늘려요' },
]

export default function GoalsPage() {
  const router = useRouter()
  const user = getUser()

  const [active, setActive] = useState<{ goalId: number; goalType: GoalType; startDate: string; endDate: string; startWeight: number; targetWeight: number; weeklyTargetDelta: number; status: string } | null>(null)
  const [goalType, setGoalType] = useState<GoalType>('LOSS')
  const [form, setForm] = useState({ startDate: '', endDate: '', startWeight: '', targetWeight: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!user) { router.push('/'); return }
    api.get(`/api/users/${user.userId}/goals/active`)
      .then((r) => setActive(r.data))
      .catch(() => setActive(null))
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await api.post(`/api/users/${user!.userId}/goals`, {
        goalType,
        startDate: form.startDate,
        endDate: form.endDate,
        startWeight: Number(form.startWeight),
        targetWeight: Number(form.targetWeight),
      })
      router.push('/dashboard')
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } }).response?.data?.message
      setError(msg || '목표 설정에 실패했습니다.')
    } finally {
      setLoading(false)
    }
  }

  const handleFinish = async (action: 'complete' | 'fail') => {
    if (!active) return
    await api.patch(`/api/users/${user!.userId}/goals/${active.goalId}/${action}`)
    setActive(null)
  }

  const LABEL: Record<GoalType, string> = { LOSS: '감량', GAIN: '증량', MUSCLE: '득근' }

  return (
    <div className="mx-auto min-h-screen max-w-lg bg-gray-50 pb-24">
      <header className="bg-white px-5 py-4 shadow-sm">
        <h1 className="text-lg font-bold text-gray-900">목표 설정</h1>
      </header>

      <div className="space-y-4 p-5">
        {active ? (
          <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
            <p className="text-xs font-semibold text-green-600">진행 중인 목표</p>
            <p className="mt-1 text-xl font-bold text-gray-900">{LABEL[active.goalType]}</p>
            <p className="text-sm text-gray-500">
              {active.startDate} ~ {active.endDate}
            </p>
            <div className="mt-3 flex gap-2 text-sm text-gray-600">
              <span>{active.startWeight} kg →</span>
              <span className="font-semibold">{active.targetWeight} kg</span>
              <span className="text-gray-400">(주당 {active.weeklyTargetDelta} kg)</span>
            </div>
            <div className="mt-4 flex gap-2">
              <button
                onClick={() => handleFinish('complete')}
                className="flex-1 rounded-xl bg-green-500 py-2.5 text-sm font-semibold text-white hover:bg-green-600"
              >
                목표 달성! 🎉
              </button>
              <button
                onClick={() => handleFinish('fail')}
                className="flex-1 rounded-xl bg-gray-100 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-200"
              >
                포기하기
              </button>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
            <h2 className="mb-4 font-semibold text-gray-800">새 목표 만들기</h2>

            {error && (
              <div className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>
            )}

            {/* 목표 유형 */}
            <div className="mb-5 grid grid-cols-3 gap-2">
              {GOAL_OPTIONS.map(({ type, icon, label, desc }) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setGoalType(type)}
                  className={`rounded-xl border-2 p-3 text-center transition ${
                    goalType === type
                      ? 'border-green-400 bg-green-50'
                      : 'border-gray-100 bg-gray-50 hover:border-gray-200'
                  }`}
                >
                  <span className="text-2xl">{icon}</span>
                  <p className="mt-1 text-xs font-semibold text-gray-700">{label}</p>
                  <p className="text-[10px] text-gray-400">{desc}</p>
                </button>
              ))}
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-gray-600">시작일</label>
                  <input
                    type="date"
                    required
                    value={form.startDate}
                    onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                    className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-green-400 focus:ring-2 focus:ring-green-100"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-gray-600">종료일</label>
                  <input
                    type="date"
                    required
                    value={form.endDate}
                    onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                    className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-green-400 focus:ring-2 focus:ring-green-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-gray-600">
                    현재 {goalType === 'MUSCLE' ? '골격근량' : '체중'} (kg)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="1"
                    required
                    value={form.startWeight}
                    onChange={(e) => setForm({ ...form, startWeight: e.target.value })}
                    placeholder="0.0"
                    className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-green-400 focus:ring-2 focus:ring-green-100"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-gray-600">
                    목표 {goalType === 'MUSCLE' ? '골격근량' : '체중'} (kg)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="1"
                    required
                    value={form.targetWeight}
                    onChange={(e) => setForm({ ...form, targetWeight: e.target.value })}
                    placeholder="0.0"
                    className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-green-400 focus:ring-2 focus:ring-green-100"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-green-500 py-3 text-sm font-semibold text-white hover:bg-green-600 disabled:opacity-60"
              >
                {loading ? '저장 중...' : '목표 시작하기 🚀'}
              </button>
            </form>
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  )
}
