'use client'

import { useEffect, useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import api from '@/lib/api'
import { getUser } from '@/lib/auth'
import BottomNav from '@/app/_components/BottomNav'
import DateNav from '@/app/_components/DateNav'
import { localToday } from '@/lib/date'

type Category = 'DIET' | 'EXERCISE'

const DIET_SUBS = ['breakfast', 'lunch', 'dinner', 'snack']
const EXERCISE_SUBS = ['weight', 'cardio', 'stretching', 'etc']
const SUB_LABELS: Record<string, string> = {
  breakfast: '아침', lunch: '점심', dinner: '저녁', snack: '간식',
  weight: '웨이트', cardio: '유산소', stretching: '스트레칭', etc: '기타',
}

interface ActivityLog {
  activityId: number
  logDate: string
  category: Category
  subCategory: string
  content: Record<string, unknown>
  totalKcal: number | null
  imageUrl: string | null
}

function ActivityPageInner() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const user = getUser()
  const initCategory = (searchParams.get('category') as Category) || 'DIET'
  const [date, setDate] = useState(() => searchParams.get('date') ?? localToday())
  const [category, setCategory] = useState<Category>(initCategory)
  const [subCategory, setSubCategory] = useState(initCategory === 'DIET' ? 'breakfast' : 'weight')
  const [contentText, setContentText] = useState('')
  const [logs, setLogs] = useState<ActivityLog[]>([])
  const [loading, setLoading] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editText, setEditText] = useState('')

  const fetchLogs = (d: string) => {
    if (!user) return
    api.get(`/api/users/${user.userId}/activity-logs?date=${d}`)
      .then((r) => setLogs(r.data))
      .catch(() => {})
  }

  useEffect(() => {
    if (!user) { router.push('/'); return }
    fetchLogs(date)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!user) return
    fetchLogs(date)
  }, [date]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleCategoryChange = (cat: Category) => {
    setCategory(cat)
    setSubCategory(cat === 'DIET' ? 'breakfast' : 'weight')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await api.post(`/api/users/${user!.userId}/activity-logs`, {
        logDate: date,
        category,
        subCategory,
        content: { memo: contentText },
      })
      setContentText('')
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
      fetchLogs(date)
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } }).response?.data?.message
      setError(msg || '저장에 실패했습니다.')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (activityId: number) => {
    await api.delete(`/api/users/${user!.userId}/activity-logs/${activityId}`)
    fetchLogs(date)
  }

  const handleEditStart = (log: ActivityLog) => {
    setEditingId(log.activityId)
    setEditText(typeof log.content?.memo === 'string' ? log.content.memo : '')
  }

  const handleEditSave = async (log: ActivityLog) => {
    setLoading(true)
    try {
      await api.patch(`/api/users/${user!.userId}/activity-logs/${log.activityId}`, {
        subCategory: log.subCategory,
        memo: editText,
      })
      setEditingId(null)
      fetchLogs(date)
    } catch {
      setError('수정에 실패했습니다.')
    } finally {
      setLoading(false)
    }
  }

  const subs = category === 'DIET' ? DIET_SUBS : EXERCISE_SUBS

  return (
    <div className="mx-auto min-h-screen max-w-lg bg-gray-50 pb-24">
      <header className="bg-white px-5 py-4 shadow-sm">
        <h1 className="text-lg font-bold text-gray-900">활동 기록</h1>
        <div className="mt-1">
          <DateNav date={date} onChange={setDate} />
        </div>
      </header>

      <div className="space-y-4 p-5">
        {/* 탭 */}
        <div className="flex rounded-xl bg-white p-1 shadow-sm ring-1 ring-gray-100">
          {(['DIET', 'EXERCISE'] as Category[]).map((cat) => (
            <button
              key={cat}
              onClick={() => handleCategoryChange(cat)}
              className={`flex-1 rounded-lg py-2 text-sm font-semibold transition ${
                category === cat ? 'bg-green-500 text-white shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {cat === 'DIET' ? '🥗 식단' : '💪 운동'}
            </button>
          ))}
        </div>

        {/* 입력 폼 */}
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
          {error && <div className="mb-3 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600">{error}</div>}
          {saved && <div className="mb-3 rounded-lg bg-green-50 px-4 py-2 text-sm text-green-600 font-medium">저장됐어요! ✓</div>}

          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {subs.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSubCategory(s)}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                    subCategory === s ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {SUB_LABELS[s]}
                </button>
              ))}
            </div>

            <textarea
              rows={3}
              required
              value={contentText}
              onChange={(e) => setContentText(e.target.value)}
              placeholder={
                category === 'DIET'
                  ? '예: 닭가슴살 100g, 현미밥 150g, 총 385kcal'
                  : '예: 벤치프레스 80kg x 10회 x 3세트, 런닝 30분'
              }
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-green-400 focus:ring-2 focus:ring-green-100 resize-none"
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-green-500 py-3 text-sm font-semibold text-white hover:bg-green-600 disabled:opacity-60"
            >
              {loading ? 'AI 칼로리 계산 중...' : '기록 추가'}
            </button>
          </form>
        </div>

        {/* 기록 목록 */}
        {logs.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h3 className="text-sm font-semibold text-gray-600">이 날의 기록</h3>
              <div className="flex gap-2 flex-wrap">
                {(() => {
                  const total = logs.filter((l) => l.category === 'DIET' && l.totalKcal != null)
                                    .reduce((sum, l) => sum + (l.totalKcal ?? 0), 0)
                  return total > 0 ? (
                    <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-600">
                      섭취 {total.toLocaleString()} kcal
                    </span>
                  ) : null
                })()}
                {(() => {
                  const total = logs.filter((l) => l.category === 'EXERCISE' && l.totalKcal != null)
                                    .reduce((sum, l) => sum + (l.totalKcal ?? 0), 0)
                  return total > 0 ? (
                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-600">
                      소모 {total.toLocaleString()} kcal
                    </span>
                  ) : null
                })()}
              </div>
            </div>
            {logs.map((log) => (
              <div
                key={log.activityId}
                className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-gray-100"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <span className="mt-0.5 text-lg shrink-0">{log.category === 'DIET' ? '🥗' : '💪'}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-xs font-semibold text-gray-500">{SUB_LABELS[log.subCategory] || log.subCategory}</p>
                        {log.totalKcal != null && (
                          <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                            log.category === 'DIET'
                              ? 'bg-orange-100 text-orange-600'
                              : 'bg-blue-100 text-blue-600'
                          }`}>
                            {log.category === 'DIET' ? '섭취' : '소모'} {log.totalKcal.toLocaleString()} kcal
                          </span>
                        )}
                        {log.totalKcal == null && (
                          <span className="text-xs text-gray-300">칼로리 계산 중...</span>
                        )}
                      </div>
                      {editingId === log.activityId ? (
                        <div className="mt-2 space-y-2">
                          <textarea
                            rows={3}
                            value={editText}
                            onChange={(e) => setEditText(e.target.value)}
                            className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:border-green-400 focus:ring-2 focus:ring-green-100 resize-none"
                          />
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleEditSave(log)}
                              disabled={loading}
                              className="rounded-lg bg-green-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-green-600 disabled:opacity-60"
                            >
                              {loading ? 'AI 계산 중...' : '저장'}
                            </button>
                            <button
                              onClick={() => setEditingId(null)}
                              className="rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-semibold text-gray-600 hover:bg-gray-200"
                            >
                              취소
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p className="mt-0.5 text-sm text-gray-700 break-words">
                          {typeof log.content?.memo === 'string' ? log.content.memo : JSON.stringify(log.content)}
                        </p>
                      )}
                    </div>
                  </div>
                  {editingId !== log.activityId && (
                    <div className="ml-2 flex shrink-0 gap-2">
                      <button onClick={() => handleEditStart(log)} className="text-gray-300 hover:text-blue-400 transition text-sm">
                        ✏️
                      </button>
                      <button onClick={() => handleDelete(log.activityId)} className="text-gray-300 hover:text-red-400 transition">
                        ✕
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  )
}

export default function ActivityPage() {
  return (
    <Suspense>
      <ActivityPageInner />
    </Suspense>
  )
}
