'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import api from '@/lib/api'
import { getUser } from '@/lib/auth'
import BottomNav from '@/app/_components/BottomNav'

type GoalType = 'LOSS' | 'GAIN' | 'MUSCLE' | 'FAT_LOSS'

interface ActiveGoal {
  goalId: number
  goalType: GoalType
  startDate: string
  endDate: string
  startWeight: number
  targetWeight: number
  weeklyTargetDelta: number
  status: string
}

const GOAL_OPTIONS: { type: GoalType; icon: string; label: string; desc: string }[] = [
  { type: 'LOSS',     icon: '📉', label: '감량',     desc: '체중을 줄여요' },
  { type: 'MUSCLE',   icon: '💪', label: '득근',     desc: '근육을 늘려요' },
  { type: 'GAIN',     icon: '📈', label: '증량',     desc: '체중을 늘려요' },
  { type: 'FAT_LOSS', icon: '🔥', label: '체지방감량', desc: '체지방을 줄여요' },
]
const LABEL: Record<GoalType, string> = { LOSS: '감량', GAIN: '증량', MUSCLE: '득근', FAT_LOSS: '체지방감량' }
const GOAL_COLORS: Record<GoalType, { badge: string; ring: string }> = {
  LOSS:     { badge: 'bg-blue-100 text-blue-700',   ring: 'ring-blue-200' },
  GAIN:     { badge: 'bg-orange-100 text-orange-700', ring: 'ring-orange-200' },
  MUSCLE:   { badge: 'bg-purple-100 text-purple-700', ring: 'ring-purple-200' },
  FAT_LOSS: { badge: 'bg-red-100 text-red-700',     ring: 'ring-red-200' },
}

function GoalForm({
  initialType,
  initialForm,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  initialType: GoalType
  initialForm: { startDate: string; endDate: string; startWeight: string; targetWeight: string }
  submitLabel: string
  onSubmit: (goalType: GoalType, form: typeof initialForm) => Promise<void>
  onCancel?: () => void
}) {
  const [goalType, setGoalType] = useState<GoalType>(initialType)
  const [form, setForm] = useState(initialForm)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await onSubmit(goalType, form)
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } }).response?.data?.message
      setError(msg || '저장에 실패했습니다.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>
      )}
      <div className="grid grid-cols-2 gap-2">
        {GOAL_OPTIONS.map(({ type, icon, label, desc }) => (
          <button
            key={type}
            type="button"
            onClick={() => setGoalType(type)}
            className={`rounded-xl border-2 p-3 text-center transition ${
              goalType === type ? 'border-green-400 bg-green-50' : 'border-gray-100 bg-gray-50 hover:border-gray-200'
            }`}
          >
            <span className="text-2xl">{icon}</span>
            <p className="mt-1 text-xs font-semibold text-gray-700">{label}</p>
            <p className="text-[10px] text-gray-400">{desc}</p>
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-gray-600">시작일</label>
          <input type="date" required value={form.startDate}
            onChange={(e) => setForm({ ...form, startDate: e.target.value })}
            className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-green-400 focus:ring-2 focus:ring-green-100" />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-gray-600">종료일</label>
          <input type="date" required value={form.endDate}
            onChange={(e) => setForm({ ...form, endDate: e.target.value })}
            className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-green-400 focus:ring-2 focus:ring-green-100" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-gray-600">
            기준 {goalType === 'MUSCLE' ? '골격근량' : goalType === 'FAT_LOSS' ? '체지방량' : '체중'} (kg)
          </label>
          <input type="number" step="0.1" min="1" required value={form.startWeight}
            onChange={(e) => setForm({ ...form, startWeight: e.target.value })}
            placeholder="0.0"
            className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-green-400 focus:ring-2 focus:ring-green-100" />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-gray-600">
            목표 {goalType === 'MUSCLE' ? '골격근량' : goalType === 'FAT_LOSS' ? '체지방량' : '체중'} (kg)
          </label>
          <input type="number" step="0.1" min="1" required value={form.targetWeight}
            onChange={(e) => setForm({ ...form, targetWeight: e.target.value })}
            placeholder="0.0"
            className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-green-400 focus:ring-2 focus:ring-green-100" />
        </div>
      </div>
      <div className="flex gap-2">
        {onCancel && (
          <button type="button" onClick={onCancel}
            className="flex-1 rounded-xl bg-gray-100 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-200">
            취소
          </button>
        )}
        <button type="submit" disabled={loading}
          className="flex-1 rounded-xl bg-green-500 py-3 text-sm font-semibold text-white hover:bg-green-600 disabled:opacity-60">
          {loading ? '저장 중...' : submitLabel}
        </button>
      </div>
    </form>
  )
}

export default function GoalsPage() {
  const router = useRouter()
  const user = getUser()

  const [actives, setActives] = useState<ActiveGoal[]>([])
  const [editingId, setEditingId] = useState<number | null>(null)
  const [showCreate, setShowCreate] = useState(false)

  useEffect(() => {
    if (!user) { router.push('/'); return }
    api.get(`/api/users/${user.userId}/goals/active`)
      .then((r) => setActives(r.data))
      .catch(() => setActives([]))
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const handleCreate = async (goalType: GoalType, form: { startDate: string; endDate: string; startWeight: string; targetWeight: string }) => {
    const res = await api.post(`/api/users/${user!.userId}/goals`, {
      goalType,
      startDate: form.startDate,
      endDate: form.endDate,
      startWeight: Number(form.startWeight),
      targetWeight: Number(form.targetWeight),
    })
    setActives((prev) => [...prev, res.data])
    setShowCreate(false)
  }

  const handleUpdate = async (goalId: number, goalType: GoalType, form: { startDate: string; endDate: string; startWeight: string; targetWeight: string }) => {
    const res = await api.put(`/api/users/${user!.userId}/goals/${goalId}`, {
      goalType,
      startDate: form.startDate,
      endDate: form.endDate,
      startWeight: Number(form.startWeight),
      targetWeight: Number(form.targetWeight),
    })
    setActives((prev) => prev.map((g) => g.goalId === goalId ? res.data : g))
    setEditingId(null)
  }

  const handleFinish = async (goalId: number, action: 'complete' | 'fail') => {
    await api.patch(`/api/users/${user!.userId}/goals/${goalId}/${action}`)
    setActives((prev) => prev.filter((g) => g.goalId !== goalId))
    if (editingId === goalId) setEditingId(null)
  }

  return (
    <div className="mx-auto min-h-screen max-w-lg bg-gray-50 pb-24">
      <header className="bg-white px-5 py-4 shadow-sm">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-bold text-gray-900">목표 설정</h1>
          <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-500">
            {actives.length} / 3
          </span>
        </div>
      </header>

      <div className="space-y-4 p-5">
        {/* 진행 중인 목표 카드들 */}
        {actives.map((goal) => {
          const colors = GOAL_COLORS[goal.goalType]
          const isEditing = editingId === goal.goalId
          return (
            <div key={goal.goalId} className={`rounded-2xl bg-white p-5 shadow-sm ring-1 ${isEditing ? 'ring-green-300' : 'ring-gray-100'}`}>
              {/* 카드 헤더 */}
              <div className="flex items-start justify-between">
                <div>
                  <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${colors.badge}`}>
                    {LABEL[goal.goalType]}
                  </span>
                  <p className="mt-1.5 text-sm text-gray-500">{goal.startDate} ~ {goal.endDate}</p>
                  <div className="mt-1 flex items-center gap-1.5 text-sm text-gray-700">
                    <span>{goal.startWeight} kg</span>
                    <span className="text-gray-300">→</span>
                    <span className="font-semibold">{goal.targetWeight} kg</span>
                    <span className="text-xs text-gray-400">(주당 {goal.weeklyTargetDelta} kg)</span>
                  </div>
                </div>
                {!isEditing && (
                  <button
                    onClick={() => { setEditingId(goal.goalId); setShowCreate(false) }}
                    className="rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-200 transition"
                  >
                    수정
                  </button>
                )}
              </div>

              {/* 수정 폼 */}
              {isEditing && (
                <div className="mt-4 border-t border-gray-100 pt-4">
                  <GoalForm
                    initialType={goal.goalType}
                    initialForm={{
                      startDate: goal.startDate,
                      endDate: goal.endDate,
                      startWeight: String(goal.startWeight),
                      targetWeight: String(goal.targetWeight),
                    }}
                    submitLabel="저장하기"
                    onSubmit={(type, form) => handleUpdate(goal.goalId, type, form)}
                    onCancel={() => setEditingId(null)}
                  />
                </div>
              )}

              {/* 완료/포기 버튼 */}
              {!isEditing && (
                <div className="mt-4 flex gap-2">
                  <button
                    onClick={() => handleFinish(goal.goalId, 'complete')}
                    className="flex-1 rounded-xl bg-green-500 py-2.5 text-sm font-semibold text-white hover:bg-green-600"
                  >
                    목표 달성! 🎉
                  </button>
                  <button
                    onClick={() => handleFinish(goal.goalId, 'fail')}
                    className="flex-1 rounded-xl bg-gray-100 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-200"
                  >
                    포기하기
                  </button>
                </div>
              )}
            </div>
          )
        })}

        {/* 새 목표 추가 */}
        {actives.length < 3 && (
          showCreate ? (
            <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-green-200">
              <h2 className="mb-4 font-semibold text-gray-800">새 목표 만들기</h2>
              <GoalForm
                initialType="LOSS"
                initialForm={{ startDate: '', endDate: '', startWeight: '', targetWeight: '' }}
                submitLabel="목표 시작하기 🚀"
                onSubmit={handleCreate}
                onCancel={() => setShowCreate(false)}
              />
            </div>
          ) : (
            <button
              onClick={() => { setShowCreate(true); setEditingId(null) }}
              className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-gray-200 bg-white py-5 text-sm font-medium text-gray-400 transition hover:border-green-300 hover:text-green-600"
            >
              <span className="text-lg">+</span>
              새 목표 추가 ({actives.length}/3)
            </button>
          )
        )}

        {actives.length === 0 && !showCreate && (
          <p className="text-center text-xs text-gray-400">위 버튼을 눌러 첫 번째 목표를 만들어보세요</p>
        )}
      </div>

      <BottomNav />
    </div>
  )
}
