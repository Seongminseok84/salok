'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import api from '@/lib/api'
import { getUser } from '@/lib/auth'
import BottomNav from '@/app/_components/BottomNav'

interface GoalAchievement {
  goalType: 'LOSS' | 'GAIN' | 'MUSCLE' | 'FAT_LOSS'
  weeklyTarget: number
  weeklyActual: number | null
  achievementRate: number
  result: 'SUCCESS' | 'FAIL' | 'NO_RECORD'
}

interface RankingEntry {
  userId: number
  nickname: string
  goals: GoalAchievement[]
  overallAchievementRate: number
  overallResult: 'SUCCESS' | 'FAIL'
  weekStart: string
  weekEnd: string
  weekNumber: number
  rank: number
}

const GOAL_LABEL: Record<string, string> = { LOSS: '감량', GAIN: '증량', MUSCLE: '득근', FAT_LOSS: '체지방감량' }
const GOAL_COLOR: Record<string, string> = {
  LOSS:     'bg-blue-100 text-blue-700',
  GAIN:     'bg-orange-100 text-orange-700',
  MUSCLE:   'bg-purple-100 text-purple-700',
  FAT_LOSS: 'bg-red-100 text-red-700',
}

const RANK_MEDAL = ['🥇', '🥈', '🥉']

const DAYS = ['일', '월', '화', '수', '목', '금', '토']

function korWeekRange(start: string, end: string) {
  const s = new Date(start + 'T00:00:00')
  const e = new Date(end   + 'T00:00:00')
  return `${s.getMonth() + 1}월 ${s.getDate()}일(${DAYS[s.getDay()]}) ~ ${e.getMonth() + 1}월 ${e.getDate()}일(${DAYS[e.getDay()]})`
}

export default function RankingPage() {
  const router = useRouter()
  const user = getUser()
  const [weekOffset, setWeekOffset] = useState(0)
  const [entries, setEntries] = useState<RankingEntry[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) { router.push('/'); return }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!user) return
    setLoading(true)
    api.get(`/api/ranking/weekly?weekOffset=${weekOffset}`)
      .then((r) => setEntries(r.data))
      .catch(() => setEntries([]))
      .finally(() => setLoading(false))
  }, [weekOffset]) // eslint-disable-line react-hooks/exhaustive-deps

  const currentEntry = entries[0]
  const weekLabel = currentEntry
    ? `${currentEntry.weekNumber}주차 · ${korWeekRange(currentEntry.weekStart, currentEntry.weekEnd)}`
    : '—'

  const loser  = entries[entries.length - 1]
  const winner = entries[0]

  return (
    <div className="mx-auto min-h-screen max-w-lg bg-gray-50 pb-24">
      <header className="bg-white px-5 py-4 shadow-sm">
        <h1 className="text-lg font-bold text-gray-900">주간 내기 🏆</h1>

        {/* 주 네비게이터 */}
        <div className="mt-2 flex items-center justify-between">
          <button
            onClick={() => setWeekOffset((w) => w - 1)}
            disabled={currentEntry?.weekNumber === 1}
            className="rounded-lg px-3 py-1.5 text-sm text-gray-400 hover:bg-gray-100 disabled:text-gray-200"
          >
            ←
          </button>
          <span className="text-xs font-medium text-gray-600">{weekLabel}</span>
          <button
            onClick={() => setWeekOffset((w) => w + 1)}
            disabled={weekOffset >= 0}
            className="rounded-lg px-3 py-1.5 text-sm text-gray-400 hover:bg-gray-100 disabled:text-gray-200"
          >
            →
          </button>
        </div>
      </header>

      <div className="space-y-4 p-5">
        {loading ? (
          <div className="py-16 text-center text-sm text-gray-400">불러오는 중...</div>
        ) : entries.length === 0 ? (
          <div className="rounded-2xl bg-white py-16 text-center shadow-sm ring-1 ring-gray-100">
            <p className="text-3xl">🏃</p>
            <p className="mt-2 text-sm text-gray-400">진행 중인 목표가 있는 멤버가 없어요</p>
          </div>
        ) : (
          <>
            {/* 결과 배너 */}
            {entries.length >= 2 && (
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-yellow-50 p-4 text-center ring-1 ring-yellow-100">
                  <p className="text-2xl">🥇</p>
                  <p className="mt-1 text-xs text-gray-500">{currentEntry?.weekNumber}주차 1등</p>
                  <p className="font-bold text-gray-900">{winner.nickname}</p>
                  <p className="text-sm font-semibold text-yellow-600">{winner.overallAchievementRate}%</p>
                </div>
                <div className="rounded-2xl bg-red-50 p-4 text-center ring-1 ring-red-100">
                  <p className="text-2xl">💸</p>
                  <p className="mt-1 text-xs text-gray-500">{currentEntry?.weekNumber}주차 꼴찌</p>
                  <p className="font-bold text-gray-900">{loser.nickname}</p>
                  <p className="text-sm font-semibold text-red-500">{loser.overallAchievementRate}%</p>
                </div>
              </div>
            )}

            {/* 기준 안내 */}
            <div className="rounded-xl bg-gray-100 px-4 py-2.5 text-xs text-gray-500">
              📌 달성률 = 실제 변화량 ÷ 주간 목표량 × 100 &nbsp;|&nbsp; 기록 없는 주는 0%로 처리
            </div>

            {/* 랭킹 카드 */}
            {entries.map((entry) => {
              const isMe = entry.userId === user?.userId
              const isLoser = entry.rank === entries.length && entries.length > 1
              return (
                <div key={entry.userId}
                  className={`rounded-2xl bg-white p-4 shadow-sm ring-1 transition ${
                    isMe     ? 'ring-green-300' :
                    isLoser  ? 'ring-red-200'   : 'ring-gray-100'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {/* 순위 */}
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-100 text-lg font-bold">
                      {entry.rank <= 3 ? RANK_MEDAL[entry.rank - 1] : entry.rank}
                    </div>

                    {/* 이름 + 목표 태그 */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-semibold text-gray-900">{entry.nickname}</span>
                        {isMe && <span className="rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-bold text-green-700">나</span>}
                        {isLoser && <span className="rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-600">꼴찌</span>}
                      </div>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {entry.goals.map((g, i) => (
                          <span key={i} className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${GOAL_COLOR[g.goalType]}`}>
                            {GOAL_LABEL[g.goalType]}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* 달성률 */}
                    <div className="text-right">
                      <p className={`text-xl font-bold ${
                        entry.overallResult === 'SUCCESS' ? 'text-green-600' : 'text-red-500'
                      }`}>
                        {entry.overallAchievementRate}%
                      </p>
                      <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        entry.overallResult === 'SUCCESS'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-red-100 text-red-600'
                      }`}>
                        {entry.overallResult === 'SUCCESS' ? '성공' : '실패'}
                      </span>
                    </div>
                  </div>

                  {/* 목표별 상세 */}
                  <div className="mt-3 space-y-2 border-t border-gray-50 pt-3">
                    {entry.goals.map((g, i) => (
                      <div key={i} className="flex items-center justify-between text-xs">
                        <span className="text-gray-500">
                          {GOAL_LABEL[g.goalType]} — 목표 {g.weeklyTarget}kg/주
                        </span>
                        <div className="flex items-center gap-2">
                          {g.result === 'NO_RECORD' ? (
                            <span className="text-gray-400">기록 없음</span>
                          ) : (
                            <span className={g.weeklyActual != null && g.weeklyActual >= 0 ? 'text-green-600' : 'text-red-500'}>
                              {g.weeklyActual != null && g.weeklyActual >= 0 ? '+' : ''}{g.weeklyActual?.toFixed(1)}kg
                            </span>
                          )}
                          <span className={`font-bold ${
                            g.result === 'SUCCESS' ? 'text-green-600' :
                            g.result === 'NO_RECORD' ? 'text-gray-400' : 'text-red-500'
                          }`}>
                            {g.achievementRate}%
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* 달성률 바 */}
                  <div className="mt-2 h-1.5 rounded-full bg-gray-100">
                    <div
                      className={`h-1.5 rounded-full transition-all ${
                        entry.overallResult === 'SUCCESS' ? 'bg-green-400' : 'bg-red-300'
                      }`}
                      style={{ width: `${Math.min(entry.overallAchievementRate, 100)}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </>
        )}
      </div>

      <BottomNav />
    </div>
  )
}
