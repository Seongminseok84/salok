import Cookies from 'js-cookie'

export interface AuthUser {
  userId: number
  nickname: string
}

export function saveAuth(token: string, userId: number, nickname: string) {
  Cookies.set('token', token, { expires: 1 })
  Cookies.set('userId', String(userId), { expires: 1 })
  Cookies.set('nickname', nickname, { expires: 1 })
}

export function getUser(): AuthUser | null {
  const userId = Cookies.get('userId')
  const nickname = Cookies.get('nickname')
  if (!userId || !nickname) return null
  return { userId: Number(userId), nickname }
}

export function logout() {
  Cookies.remove('token')
  Cookies.remove('userId')
  Cookies.remove('nickname')
}
