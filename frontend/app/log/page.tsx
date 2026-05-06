'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import api from '@/lib/api'
import { getUser } from '@/lib/auth'
import BottomNav from '@/app/_components/BottomNav'

export default function LogPage() {
  const router = useRouter()
  const user = getUser()
  const today = new Date().toISOString().slice(0, 10)
  const fileRef = useRef<HTMLInputElement>(null)

  const [form, setForm] = useState({
    logDate: today,
    currentWeight: '',
    muscleMass: '',
    bodyFatPct: '',
    bmr: '',
    memo: '',
  })
  const [saved, setSaved] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [ocrLoading, setOcrLoading] = useState(false)
  const [ocrError, setOcrError] = useState('')
  const [ocrSuccess, setOcrSuccess] = useState(false)

  useEffect(() => {
    if (!user) { router.push('/'); return }
    api.get(`/api/users/${user.userId}/daily-logs/${today}`)
      .then((r) => {
        const d = r.data
        setForm({
          logDate: d.logDate,
          currentWeight: d.currentWeight ?? '',
          muscleMass: d.muscleMass ?? '',
          bodyFatPct: d.bodyFatPct ?? '',
          bmr: d.bmr ?? '',
          memo: d.memo ?? '',
        })
      })
      .catch(() => {})
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const handleOcrUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setOcrLoading(true)
    setOcrError('')
    setOcrSuccess(false)
    try {
      const formData = new FormData()
      formData.append('file', file)
      const res = await api.post(`/api/users/${user!.userId}/inbody/analyze`, formData)
      const d = res.data
      setForm((prev) => ({
        ...prev,
        currentWeight: d.weight != null ? String(d.weight) : prev.currentWeight,
        muscleMass: d.muscleMass != null ? String(d.muscleMass) : prev.muscleMass,
        bodyFatPct: d.bodyFatPct != null ? String(d.bodyFatPct) : prev.bodyFatPct,
        bmr: d.bmr != null ? String(d.bmr) : prev.bmr,
      }))
      setOcrSuccess(true)
      setTimeout(() => setOcrSuccess(false), 3000)
    } catch {
      setOcrError('인바디 분석에 실패했습니다. 사진을 다시 확인해주세요.')
    } finally {
      setOcrLoading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await api.put(`/api/users/${user!.userId}/daily-logs`, {
        logDate: form.logDate,
        currentWeight: form.currentWeight ? Number(form.currentWeight) : null,
        muscleMass: form.muscleMass ? Number(form.muscleMass) : null,
        bodyFatPct: form.bodyFatPct ? Number(form.bodyFatPct) : null,
        bmr: form.bmr ? Number(form.bmr) : null,
        memo: form.memo || null,
      })
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } }).response?.data?.message
      setError(msg || '저장에 실패했습니다.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto min-h-screen max-w-lg bg-gray-50 pb-24">
      <header className="bg-white px-5 py-4 shadow-sm">
        <h1 className="text-lg font-bold text-gray-900">체중 기록</h1>
        <p className="text-sm text-gray-400">{today}</p>
      </header>

      <div className="space-y-4 p-5">
        {/* InBody OCR 업로드 */}
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
          <p className="mb-1 text-sm font-semibold text-gray-700">📊 인바디 결과지 자동 입력</p>
          <p className="mb-3 text-xs text-gray-400">결과지 사진을 업로드하면 수치를 자동으로 채워드려요</p>

          {ocrError && (
            <div className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">{ocrError}</div>
          )}
          {ocrSuccess && (
            <div className="mb-3 rounded-lg bg-green-50 px-3 py-2 text-xs text-green-600 font-medium">
              분석 완료! 수치를 확인하고 저장해주세요 ✓
            </div>
          )}

          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleOcrUpload}
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={ocrLoading}
            className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-200 py-3 text-sm font-medium text-gray-500 hover:border-green-300 hover:text-green-600 transition disabled:opacity-60"
          >
            {ocrLoading ? (
              <>
                <span className="animate-spin text-base">⏳</span>
                AI 분석 중...
              </>
            ) : (
              <>
                <span className="text-base">📷</span>
                인바디 사진 업로드
              </>
            )}
          </button>
        </div>

        {/* 수기 입력 폼 */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>
          )}
          {saved && (
            <div className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-600 font-medium">
              저장됐어요! ✓
            </div>
          )}

          <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-100 space-y-4">
            <Field
              label="⚖️ 체중 (kg)"
              value={form.currentWeight}
              onChange={(v) => setForm({ ...form, currentWeight: v })}
              placeholder="예: 75.3"
            />
            <Field
              label="💪 골격근량 (kg)"
              value={form.muscleMass}
              onChange={(v) => setForm({ ...form, muscleMass: v })}
              placeholder="예: 33.5"
            />
            <Field
              label="🔥 체지방률 (%)"
              value={form.bodyFatPct}
              onChange={(v) => setForm({ ...form, bodyFatPct: v })}
              placeholder="예: 18.2"
            />
            <Field
              label="⚡ 기초대사량 (kcal)"
              value={form.bmr}
              onChange={(v) => setForm({ ...form, bmr: v })}
              placeholder="예: 1680"
              step="1"
            />
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">📝 메모</label>
              <textarea
                rows={3}
                value={form.memo}
                onChange={(e) => setForm({ ...form, memo: e.target.value })}
                placeholder="오늘 컨디션이나 특이사항을 적어보세요"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-green-400 focus:ring-2 focus:ring-green-100 resize-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-green-500 py-3 text-sm font-semibold text-white hover:bg-green-600 disabled:opacity-60"
          >
            {loading ? '저장 중...' : '저장하기'}
          </button>
        </form>
      </div>

      <BottomNav />
    </div>
  )
}

function Field({
  label, value, onChange, placeholder, step = '0.1',
}: {
  label: string; value: string; onChange: (v: string) => void; placeholder: string; step?: string
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-gray-700">{label}</label>
      <input
        type="number"
        step={step}
        min="0"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-green-400 focus:ring-2 focus:ring-green-100"
      />
    </div>
  )
}
