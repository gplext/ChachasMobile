/**
 * API client — thin fetch wrapper with JWT token attachment and auto-refresh.
 * Uses AsyncStorage (already installed) since expo-secure-store is not in this project.
 */
import AsyncStorage from '@react-native-async-storage/async-storage'

export const API_BASE =
  (process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3001') + '/api'

const TOKEN_KEY   = 'chacha.auth.token'
const REFRESH_KEY = 'chacha.auth.refreshToken'
const USER_KEY    = 'chacha.auth.user'

// ── Token helpers ─────────────────────────────────────────────────────────────

export async function getStoredToken(): Promise<string | null> {
  return AsyncStorage.getItem(TOKEN_KEY)
}

export async function storeTokens(token: string, refreshToken: string): Promise<void> {
  await AsyncStorage.multiSet([[TOKEN_KEY, token], [REFRESH_KEY, refreshToken]])
}

export async function storeUser(user: object): Promise<void> {
  await AsyncStorage.setItem(USER_KEY, JSON.stringify(user))
}

export async function getStoredUser<T>(): Promise<T | null> {
  const raw = await AsyncStorage.getItem(USER_KEY)
  return raw ? (JSON.parse(raw) as T) : null
}

export async function clearAuthStorage(): Promise<void> {
  await AsyncStorage.multiRemove([TOKEN_KEY, REFRESH_KEY, USER_KEY])
}

// ── Token refresh ─────────────────────────────────────────────────────────────

async function attemptTokenRefresh(): Promise<string | null> {
  const refreshToken = await AsyncStorage.getItem(REFRESH_KEY)
  if (!refreshToken) return null
  try {
    const res = await fetch(`${API_BASE}/mobile/auth/refresh`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ refreshToken }),
    })
    if (!res.ok) return null
    const data = await res.json()
    await storeTokens(data.token, data.refreshToken)
    return data.token as string
  } catch {
    return null
  }
}

// ── Core fetch wrapper ────────────────────────────────────────────────────────

export async function apiFetch(path: string, init: RequestInit = {}): Promise<any> {
  const token = await getStoredToken()

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(init.headers as Record<string, string> | undefined ?? {}),
  }
  if (token) headers['Authorization'] = `Bearer ${token}`

  let res = await fetch(`${API_BASE}${path}`, { ...init, headers })

  // On 401 try to refresh once and retry
  if (res.status === 401) {
    const newToken = await attemptTokenRefresh()
    if (newToken) {
      headers['Authorization'] = `Bearer ${newToken}`
      res = await fetch(`${API_BASE}${path}`, { ...init, headers })
    }
  }

  let json: any
  try {
    json = await res.json()
  } catch {
    json = {}
  }

  if (!res.ok) {
    throw new Error(json?.error ?? `Request failed (${res.status})`)
  }
  return json
}
