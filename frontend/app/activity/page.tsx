'use client'

import { useEffect, useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import api from '@/lib/api'
import { getUser } from '@/lib/auth'
import BottomNav from '@/app/_components/BottomNav'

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
  imageUrl: string | null
}

function ActivityPageInner() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const user = getUser()
  const today = new Date().toISOString().slice(0, 10)

  const initCategory = (searchParams.get('category') as Category) || 'DIET'
  const [category, setCategory] = useState<Category>(initCategory)
  const [subCategory, setSubCategory] = useState(initCategory === 'DIET' ? 'breakfast' : 'weight')
  const [contentText, setContentText] = useState('')
  const [logs, setLogs] = useState<ActivityLog[]>([])
  const [loading, setLoading] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  const fetchLogs = () => {
    if (!user) return
    api.get(`/api/users/${user.userId}/activity-logs?date=${today}`)
      .then((r) => setLogs(r.data))
      .catch(() => {})
  }

  useEffect(() => {
    if (!user) { router.push('/'); return }
    fetchLogs()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const handleCategoryChange = (cat: Category) => {
    setCategory(cat)
    setSubCategory(cat === 'DIET' ? 'breakfast' : 'weight')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const content = category === 'DIET'
        ? { memo: contentText }
        : { memo: contentText }
      await api.post(`/api/users/${user!.userId}/activity-logs`, {
        logDate: today,
        category,
        subCategory,
        content,
      })
      setContentText('')
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
      fetchLogs()
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } }).response?.data?.message
      setError(msg || '저장에 실패했습니다.')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (activityId: number) => {
    await api.delete(`/api/users/${user!.userId}/activity-logs/${activityId}`)
    fetchLogs()
  }

  const subs = category === 'DIET' ? DIET_SUBS : EXERCISE_SUBS

  return (
    <div className="mx-auto min-h-screen max-w-lg bg-gray-50 pb-24">
      <header className="bg-white px-5 py-4 shadow-sm">
        <h1 className="text-lg font-bold text-gray-900">활동 기록</h1>
        <p className="text-sm text-gray-400">{today}</p>
      </header>

      <div className="space-y-4 p-5">
        {/* 탭 */}
        <div className="flex rounded-xl bg-white p-1 shadow-sm ring-1 ring-gray-100">
          {(['DIET', 'EXERCISE'] as Category[]).map((cat) => (
            <button
              key={cat}
              onClick={() => handleCategoryChange(cat)}
              className={`flex-1 rounded-lg py-2 text-sm font-semibold transition ${
                category === cat
                  ? 'bg-green-500 text-white shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {cat === 'DIET' ? '🥗 식단' : '💪 운동'}
            </button>
          ))}
        </div>

        {/* 입력 폼 */}
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
          {error && (
            <div className="mb-3 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600">{error}</div>
          )}
          {saved && (
            <div className="mb-3 rounded-lg bg-green-50 px-4 py-2 text-sm text-green-600 font-medium">
              저장됐어요! ✓
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3">
            {/* 세부 분류 */}
            <div className="flex flex-wrap gap-2">
              {subs.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSubCategory(s)}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                    subCategory === s
                      ? 'bg-green-500 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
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
              {loading ? '저장 중...' : '기록 추가'}
            </button>
          </form>
        </div>

        {/* 오늘 기록 목록 */}
        {logs.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-gray-600">오늘의 기록</h3>
            {logs.map((log) => (
              <div
                key={log.activityId}
                className="flex items-start justify-between rounded-xl bg-white p-4 shadow-sm ring-1 ring-gray-100"
              >
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 text-lg">{log.category === 'DIET' ? '🥗' : '💪'}</span>
                  <div>
                    <p className="text-xs font-semibold text-gray-500">
                      {SUB_LABELS[log.subCategory] || log.subCategory}
                    </p>
                    <p className="mt-0.5 text-sm text-gray-700">
                      {typeof log.content?.memo === 'string' ? log.content.memo : JSON.stringify(log.content)}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => handleDelete(log.activityId)}
                  className="ml-2 shrink-0 text-gray-300 hover:text-red-400 transition"
                >
                  ✕
                </button>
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
