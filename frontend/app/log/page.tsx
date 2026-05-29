'use client'

import { useEffect, useMemo, useRef, useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import api from '@/lib/api'
import { getUser } from '@/lib/auth'
import BottomNav from '@/app/_components/BottomNav'
import DateNav from '@/app/_components/DateNav'
import { localToday } from '@/lib/date'

interface UserProfile {
  height: number | null
  gender: string | null
}

// ── 계산 유틸 ─────────────────────────────────────────────
function calcBmi(weight: number, heightCm: number): number {
  const h = heightCm / 100
  return Math.round((weight / (h * h)) * 10) / 10
}

function bmiLabel(bmi: number): { label: string; color: string } {
  if (bmi < 18.5) return { label: '저체중', color: 'text-blue-500' }
  if (bmi < 23)   return { label: '정상',   color: 'text-green-500' }
  if (bmi < 25)   return { label: '과체중', color: 'text-yellow-500' }
  if (bmi < 30)   return { label: '비만',   color: 'text-orange-500' }
  return                  { label: '고도비만', color: 'text-red-500' }
}

function calcBodyFatRate(bodyFatKg: number, weight: number): number {
  return Math.round((bodyFatKg / weight) * 1000) / 10
}

function calcInbodyScore(
  weight: number,
  heightCm: number,
  gender: string,
  muscleMass: number,
  bodyFatKg: number
): number {
  const stdWeight = (heightCm / 100) ** 2 * 22
  const fatRatio    = gender === 'M' ? 0.15 : 0.25
  const muscleRatio = gender === 'M' ? 0.40 : 0.35
  const stdFat    = stdWeight * fatRatio
  const stdMuscle = stdWeight * muscleRatio
  const score = 80 + (stdFat - bodyFatKg) - (stdMuscle - muscleMass)
  return Math.round(score * 10) / 10
}

function inbodyScoreLabel(score: number): { label: string; color: string } {
  if (score >= 90) return { label: '매우 좋음', color: 'text-green-600' }
  if (score >= 80) return { label: '좋음',     color: 'text-green-500' }
  if (score >= 70) return { label: '보통',     color: 'text-yellow-500' }
  return                  { label: '개선 필요', color: 'text-orange-500' }
}

// ── 메인 컴포넌트 ─────────────────────────────────────────
function LogPageInner() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const user = getUser()
  const fileRef = useRef<HTMLInputElement>(null)

  const [date, setDate] = useState(() => searchParams.get('date') ?? localToday())
  const [profile, setProfile] = useState<UserProfile>({ height: null, gender: null })
  const [form, setForm] = useState({
    logDate: date,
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
    api.get(`/api/users/${user.userId}/profile`)
      .then((r) => setProfile({ height: r.data.height, gender: r.data.gender }))
      .catch(() => {})
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!user) return
    setForm({ logDate: date, currentWeight: '', muscleMass: '', bodyFatPct: '', bmr: '', memo: '' })
    api.get(`/api/users/${user.userId}/daily-logs/${date}`)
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
  }, [date]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── 자동 계산 ───────────────────────────────────────────
  const computed = useMemo(() => {
    const w  = parseFloat(form.currentWeight)
    const m  = parseFloat(form.muscleMass)
    const bf = parseFloat(form.bodyFatPct)
    const h  = profile.height
    const g  = profile.gender

    const bmi = h && w > 0 ? calcBmi(w, h) : null
    const bodyFatRate = bf > 0 && w > 0 ? calcBodyFatRate(bf, w) : null
    const inbodyScore = h && g && w > 0 && m > 0 && bf > 0
      ? calcInbodyScore(w, h, g, m, bf) : null

    return { bmi, bodyFatRate, inbodyScore }
  }, [form.currentWeight, form.muscleMass, form.bodyFatPct, profile])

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
        currentWeight: d.weight    != null ? String(d.weight)    : prev.currentWeight,
        muscleMass:    d.muscleMass != null ? String(d.muscleMass) : prev.muscleMass,
        bodyFatPct:   d.bodyFatPct != null ? String(d.bodyFatPct) : prev.bodyFatPct,
        bmr:          d.bmr        != null ? String(d.bmr)        : prev.bmr,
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
        logDate: date,
        currentWeight: form.currentWeight ? Number(form.currentWeight) : null,
        muscleMass:    form.muscleMass    ? Number(form.muscleMass)    : null,
        bodyFatPct:   form.bodyFatPct   ? Number(form.bodyFatPct)   : null,
        bmr:          form.bmr          ? Number(form.bmr)          : null,
        memo:         form.memo || null,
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

  const bmiInfo = computed.bmi ? bmiLabel(computed.bmi) : null
  const scoreInfo = computed.inbodyScore ? inbodyScoreLabel(computed.inbodyScore) : null
  const needsProfile = !profile.height || !profile.gender

  return (
    <div className="mx-auto min-h-screen max-w-lg bg-gray-50 pb-24">
      <header className="bg-white px-5 py-4 shadow-sm">
        <h1 className="text-lg font-bold text-gray-900">인바디 기록</h1>
        <div className="mt-1">
          <DateNav date={date} onChange={setDate} />
        </div>
      </header>

      <div className="space-y-4 p-5">
        {/* 측정 안내 */}
        <details className="rounded-2xl bg-amber-50 ring-1 ring-amber-100">
          <summary className="cursor-pointer px-4 py-3 text-sm font-semibold text-amber-700 flex items-center gap-2">
            <span>📋</span> 정확한 측정을 위한 안내
          </summary>
          <div className="px-4 pb-4 text-xs text-amber-800 space-y-1.5 leading-relaxed">
            <p>• 인바디는 체수분에 민감해 <strong>같은 조건</strong>에서 반복 측정하는 것이 중요합니다.</p>
            <p>• <strong>공복(가능하면 아침)</strong>에 측정하고, 운동 직후·샤워 직후·식사 직후·음주 후 24시간은 피하세요.</p>
            <p>• 같은 시간대, 같은 복장, <strong>금속 액세서리 제거</strong>가 정확도에 영향을 줍니다.</p>
            <p>• 겨드랑이·허벅지·팔이 서로 <strong>닿지 않게 하는 자세</strong>를 유지하세요.</p>
          </div>
        </details>

        {/* InBody OCR */}
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
          <p className="mb-1 text-sm font-semibold text-gray-700">📊 인바디 결과지 자동 입력</p>
          <p className="mb-3 text-xs text-gray-400">결과지 사진을 업로드하면 수치를 자동으로 채워드려요</p>
          {ocrError   && <div className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">{ocrError}</div>}
          {ocrSuccess && <div className="mb-3 rounded-lg bg-green-50 px-3 py-2 text-xs text-green-600 font-medium">분석 완료! 수치를 확인하고 저장해주세요 ✓</div>}
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleOcrUpload} />
          <button type="button" onClick={() => fileRef.current?.click()} disabled={ocrLoading}
            className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-200 py-3 text-sm font-medium text-gray-500 hover:border-green-300 hover:text-green-600 transition disabled:opacity-60">
            {ocrLoading
              ? <><span className="animate-spin text-base">⏳</span> AI 분석 중...</>
              : <><span className="text-base">📷</span> 인바디 사진 업로드</>}
          </button>
        </div>

        {/* 수기 입력 */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>}
          {saved && <div className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-600 font-medium">저장됐어요! ✓</div>}

          <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-100 space-y-4">
            <Field label="⚖️ 체중 (kg)"       value={form.currentWeight} onChange={(v) => setForm({ ...form, currentWeight: v })} placeholder="예: 75.3" />
            <Field label="💪 골격근량 (kg)"    value={form.muscleMass}    onChange={(v) => setForm({ ...form, muscleMass: v })}    placeholder="예: 33.5" />
            <Field label="🔥 체지방량 (kg)"    value={form.bodyFatPct}   onChange={(v) => setForm({ ...form, bodyFatPct: v })}   placeholder="예: 12.5" />
            <Field label="⚡ 기초대사량 (kcal)" value={form.bmr}          onChange={(v) => setForm({ ...form, bmr: v })}          placeholder="예: 1680" step="1" />
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">📝 메모</label>
              <textarea rows={3} value={form.memo}
                onChange={(e) => setForm({ ...form, memo: e.target.value })}
                placeholder="오늘 컨디션이나 특이사항을 적어보세요"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-green-400 focus:ring-2 focus:ring-green-100 resize-none" />
            </div>
          </div>

          {/* 자동 계산 결과 */}
          {(computed.bmi || computed.bodyFatRate || computed.inbodyScore) && (
            <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
              <p className="mb-3 text-sm font-semibold text-gray-700">🧮 자동 계산</p>
              <div className="grid grid-cols-3 gap-3">
                <CalcCard
                  label="BMI"
                  value={computed.bmi != null ? String(computed.bmi) : null}
                  sub={bmiInfo?.label}
                  subColor={bmiInfo?.color}
                />
                <CalcCard
                  label="체지방률"
                  value={computed.bodyFatRate != null ? `${computed.bodyFatRate}` : null}
                  unit="%"
                />
                <CalcCard
                  label="인바디 점수"
                  value={computed.inbodyScore != null ? String(computed.inbodyScore) : null}
                  sub={scoreInfo?.label}
                  subColor={scoreInfo?.color}
                />
              </div>
              {needsProfile && (
                <p className="mt-3 text-center text-xs text-gray-400">
                  ⚙️ 키와 성별을 프로필에 등록하면 인바디 점수·BMI를 계산해드려요
                </p>
              )}
            </div>
          )}

          <button type="submit" disabled={loading}
            className="w-full rounded-xl bg-green-500 py-3 text-sm font-semibold text-white hover:bg-green-600 disabled:opacity-60">
            {loading ? '저장 중...' : '저장하기'}
          </button>
        </form>
      </div>

      <BottomNav />
    </div>
  )
}

function Field({ label, value, onChange, placeholder, step = '0.1' }: {
  label: string; value: string; onChange: (v: string) => void; placeholder: string; step?: string
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-gray-700">{label}</label>
      <input type="number" step={step} min="0" value={value}
        onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
        className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-green-400 focus:ring-2 focus:ring-green-100" />
    </div>
  )
}

function CalcCard({ label, value, unit = '', sub, subColor }: {
  label: string; value: string | null; unit?: string; sub?: string; subColor?: string
}) {
  return (
    <div className="rounded-xl bg-gray-50 p-3 text-center">
      <p className="text-xs text-gray-400">{label}</p>
      <p className="mt-1 text-lg font-bold text-gray-800">
        {value ?? '—'}
        {value && unit && <span className="text-xs font-normal text-gray-400"> {unit}</span>}
      </p>
      {sub && <p className={`text-xs font-medium ${subColor ?? 'text-gray-500'}`}>{sub}</p>}
    </div>
  )
}

export default function LogPage() {
  return (
    <Suspense>
      <LogPageInner />
    </Suspense>
  )
}
