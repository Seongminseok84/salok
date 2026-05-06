'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import api from '@/lib/api'
import { getUser } from '@/lib/auth'
import BottomNav from '@/app/_components/BottomNav'

interface BodyPhoto {
  photoId: number
  photoDate: string
  imageUrl: string
  createdAt: string
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080'

export default function GalleryPage() {
  const router = useRouter()
  const user = getUser()

  const [year, setYear] = useState(() => new Date().getFullYear())
  const [month, setMonth] = useState(() => new Date().getMonth() + 1)
  const [photos, setPhotos] = useState<BodyPhoto[]>([])
  const [preview, setPreview] = useState<BodyPhoto | null>(null)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  const today = new Date().toISOString().slice(0, 10)

  // 인증 체크
  useEffect(() => {
    if (!user) { router.push('/'); return }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // 월 변경 시 사진 재조회
  useEffect(() => {
    if (!user) return
    api.get(`/api/users/${user.userId}/body-photos?year=${year}&month=${month}`)
      .then((r) => setPhotos(r.data))
      .catch(() => {})
  }, [year, month]) // eslint-disable-line react-hooks/exhaustive-deps

  const fetchPhotos = () => {
    if (!user) return
    api.get(`/api/users/${user.userId}/body-photos?year=${year}&month=${month}`)
      .then((r) => setPhotos(r.data))
      .catch(() => {})
  }

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !user) return
    setUploading(true)
    setUploadError('')
    try {
      const formData = new FormData()
      formData.append('file', file)
      await api.post(`/api/users/${user.userId}/body-photos?photoDate=${today}`, formData)
      fetchPhotos()
    } catch {
      setUploadError('업로드에 실패했습니다.')
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const handleDelete = async (photoId: number) => {
    if (!user) return
    await api.delete(`/api/users/${user.userId}/body-photos/${photoId}`)
    setPhotos((prev) => prev.filter((p) => p.photoId !== photoId))
    if (preview?.photoId === photoId) setPreview(null)
  }

  const prevMonth = () => {
    if (month === 1) { setYear(y => y - 1); setMonth(12) }
    else setMonth(m => m - 1)
  }
  const nextMonth = () => {
    if (month === 12) { setYear(y => y + 1); setMonth(1) }
    else setMonth(m => m + 1)
  }

  const byDate = photos.reduce<Record<string, BodyPhoto[]>>((acc, p) => {
    if (!acc[p.photoDate]) acc[p.photoDate] = []
    acc[p.photoDate].push(p)
    return acc
  }, {})
  const dates = Object.keys(byDate).sort((a, b) => b.localeCompare(a))

  return (
    <div className="mx-auto min-h-screen max-w-lg bg-gray-50 pb-24">
      <header className="bg-white px-5 py-4 shadow-sm">
        <h1 className="text-lg font-bold text-gray-900">눈바디 사진첩</h1>
        <div className="mt-2 flex items-center gap-3">
          <button onClick={prevMonth} className="px-1 text-lg text-gray-400 hover:text-gray-600">‹</button>
          <span className="text-sm font-semibold text-gray-700">{year}년 {month}월</span>
          <button onClick={nextMonth} className="px-1 text-lg text-gray-400 hover:text-gray-600">›</button>
        </div>
      </header>

      <div className="space-y-4 p-5">
        <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-gray-100">
          <p className="mb-3 text-sm font-semibold text-gray-700">오늘 눈바디 추가</p>
          {uploadError && (
            <div className="mb-2 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">{uploadError}</div>
          )}
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleUpload} />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-200 py-3 text-sm font-medium text-gray-500 transition hover:border-green-300 hover:text-green-600 disabled:opacity-60"
          >
            {uploading
              ? <><span className="animate-spin">⏳</span> 업로드 중...</>
              : <><span>📸</span> 사진 선택</>
            }
          </button>
        </div>

        {dates.length === 0 ? (
          <div className="rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-gray-100">
            <p className="mb-2 text-3xl">📷</p>
            <p className="text-sm text-gray-400">이 달에 등록된 눈바디 사진이 없어요</p>
          </div>
        ) : (
          dates.map((date) => (
            <div key={date} className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-gray-100">
              <p className="mb-3 text-xs font-semibold text-gray-500">{date}</p>
              <div className="grid grid-cols-3 gap-2">
                {byDate[date].map((photo) => (
                  <div key={photo.photoId} className="group relative aspect-square">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`${API_BASE}${photo.imageUrl}`}
                      alt={`눈바디 ${photo.photoDate}`}
                      className="h-full w-full cursor-pointer rounded-xl object-cover"
                      onClick={() => setPreview(photo)}
                    />
                    <button
                      onClick={() => handleDelete(photo.photoId)}
                      className="absolute right-1 top-1 hidden h-6 w-6 items-center justify-center rounded-full bg-black/50 text-xs text-white transition hover:bg-red-500 group-hover:flex"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>

      {preview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setPreview(null)}
        >
          <div className="relative" onClick={(e) => e.stopPropagation()}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`${API_BASE}${preview.imageUrl}`}
              alt="눈바디"
              className="max-h-[80vh] max-w-full rounded-2xl object-contain"
            />
            <p className="mt-2 text-center text-sm text-white/70">{preview.photoDate}</p>
            <div className="mt-3 flex gap-3">
              <button
                onClick={() => setPreview(null)}
                className="flex-1 rounded-xl bg-white/20 py-2.5 text-sm font-semibold text-white hover:bg-white/30"
              >
                닫기
              </button>
              <button
                onClick={() => handleDelete(preview.photoId)}
                className="flex-1 rounded-xl bg-red-500/80 py-2.5 text-sm font-semibold text-white hover:bg-red-600"
              >
                삭제
              </button>
            </div>
          </div>
        </div>
      )}

      <BottomNav />
    </div>
  )
}
