'use client'

import { useEffect, useState } from 'react'
import api from '@/lib/api'

interface Profile {
  email: string
  nickname: string
  height: number | null
  gender: string | null
  age: number | null
}

interface Props {
  userId: number
  onClose: () => void
}

type Tab = 'profile' | 'password'

export default function UserSettingsModal({ userId, onClose }: Props) {
  const [tab, setTab] = useState<Tab>('profile')
  const [profile, setProfile] = useState<Profile | null>(null)
  const [form, setForm] = useState({ nickname: '', height: '', gender: '', age: '' })
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirm: '' })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    api.get(`/api/users/${userId}/profile`).then((r) => {
      const p: Profile = r.data
      setProfile(p)
      setForm({
        nickname: p.nickname ?? '',
        height: p.height != null ? String(p.height) : '',
        gender: p.gender ?? '',
        age: p.age != null ? String(p.age) : '',
      })
    }).catch(() => {})
  }, [userId])

  const flash = (msg: string, isError = false) => {
    if (isError) { setError(msg); setSuccess('') }
    else { setSuccess(msg); setError('') }
    setTimeout(() => { setError(''); setSuccess('') }, 3000)
  }

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      await api.put(`/api/users/${userId}/profile`, {
        nickname: form.nickname,
        height: form.height ? Number(form.height) : null,
        gender: form.gender || null,
        age: form.age ? Number(form.age) : null,
      })
      flash('저장됐어요 ✓')
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } }).response?.data?.message
      flash(msg || '저장에 실패했습니다.', true)
    } finally {
      setSaving(false)
    }
  }

  const handlePasswordSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (pwForm.newPassword !== pwForm.confirm) {
      flash('새 비밀번호가 일치하지 않습니다.', true)
      return
    }
    setSaving(true)
    try {
      await api.put(`/api/users/${userId}/password`, {
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      })
      flash('비밀번호가 변경됐어요 ✓')
      setPwForm({ currentPassword: '', newPassword: '', confirm: '' })
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } }).response?.data?.message
      flash(msg || '비밀번호 변경에 실패했습니다.', true)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center"
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="w-full max-w-lg rounded-t-3xl bg-white pb-safe sm:rounded-2xl" onClick={(e) => e.stopPropagation()}>
        {/* 헤더 */}
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <h2 className="text-base font-bold text-gray-900">계정 설정</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-lg">✕</button>
        </div>

        {/* 탭 */}
        <div className="flex border-b border-gray-100">
          {([['profile', '프로필'], ['password', '비밀번호']] as [Tab, string][]).map(([t, label]) => (
            <button key={t} onClick={() => { setTab(t); setError(''); setSuccess('') }}
              className={`flex-1 py-3 text-sm font-medium transition ${tab === t ? 'border-b-2 border-green-500 text-green-600' : 'text-gray-400'}`}>
              {label}
            </button>
          ))}
        </div>

        <div className="px-5 py-5 space-y-4 max-h-[70vh] overflow-y-auto">
          {error   && <div className="rounded-lg bg-red-50 px-4 py-2.5 text-sm text-red-600">{error}</div>}
          {success && <div className="rounded-lg bg-green-50 px-4 py-2.5 text-sm text-green-600">{success}</div>}

          {tab === 'profile' && (
            <form onSubmit={handleProfileSave} className="space-y-4">
              {/* 아이디 (수정불가) */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-gray-500">아이디 (이메일)</label>
                <div className="w-full rounded-xl border border-gray-100 bg-gray-50 px-4 py-2.5 text-sm text-gray-400">
                  {profile?.email ?? '—'}
                </div>
              </div>
              {/* 닉네임 */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-gray-600">닉네임</label>
                <input type="text" required value={form.nickname}
                  onChange={(e) => setForm({ ...form, nickname: e.target.value })}
                  className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-green-400 focus:ring-2 focus:ring-green-100" />
              </div>
              {/* 성별 */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-gray-600">성별</label>
                <div className="flex gap-2">
                  {[['M', '남자'], ['F', '여자']].map(([val, label]) => (
                    <button key={val} type="button"
                      onClick={() => setForm({ ...form, gender: val })}
                      className={`flex-1 rounded-xl border-2 py-2.5 text-sm font-medium transition ${
                        form.gender === val ? 'border-green-400 bg-green-50 text-green-700' : 'border-gray-100 bg-gray-50 text-gray-500'
                      }`}>
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              {/* 키 / 나이 */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-gray-600">키 (cm)</label>
                  <input type="number" min="100" max="250" value={form.height}
                    onChange={(e) => setForm({ ...form, height: e.target.value })}
                    placeholder="예: 175"
                    className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-green-400 focus:ring-2 focus:ring-green-100" />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-gray-600">나이</label>
                  <input type="number" min="1" max="120" value={form.age}
                    onChange={(e) => setForm({ ...form, age: e.target.value })}
                    placeholder="예: 30"
                    className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-green-400 focus:ring-2 focus:ring-green-100" />
                </div>
              </div>
              <button type="submit" disabled={saving}
                className="w-full rounded-xl bg-green-500 py-3 text-sm font-semibold text-white hover:bg-green-600 disabled:opacity-60">
                {saving ? '저장 중...' : '저장하기'}
              </button>
            </form>
          )}

          {tab === 'password' && (
            <form onSubmit={handlePasswordSave} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-gray-600">현재 비밀번호</label>
                <input type="password" required value={pwForm.currentPassword}
                  onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                  className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-green-400 focus:ring-2 focus:ring-green-100" />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-gray-600">새 비밀번호 (6자 이상)</label>
                <input type="password" required minLength={6} value={pwForm.newPassword}
                  onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                  className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-green-400 focus:ring-2 focus:ring-green-100" />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-gray-600">새 비밀번호 확인</label>
                <input type="password" required minLength={6} value={pwForm.confirm}
                  onChange={(e) => setPwForm({ ...pwForm, confirm: e.target.value })}
                  className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-green-400 focus:ring-2 focus:ring-green-100" />
              </div>
              <button type="submit" disabled={saving}
                className="w-full rounded-xl bg-green-500 py-3 text-sm font-semibold text-white hover:bg-green-600 disabled:opacity-60">
                {saving ? '변경 중...' : '비밀번호 변경'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
