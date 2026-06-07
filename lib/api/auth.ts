import { apiFetch, clearAuthStorage, storeTokens, storeUser } from './client'

export type ApiUser = {
  id: string     // UUID from ERP backend
  name: string
  email: string
}

export async function apiSignUp(name: string, email: string, password: string): Promise<ApiUser> {
  const data = await apiFetch('/mobile/auth/register', {
    method: 'POST',
    body:   JSON.stringify({ name, email, password }),
  })
  await storeTokens(data.token, data.refreshToken)
  await storeUser(data.customer)
  return data.customer as ApiUser
}

export async function apiSignIn(email: string, password: string): Promise<ApiUser> {
  const data = await apiFetch('/mobile/auth/login', {
    method: 'POST',
    body:   JSON.stringify({ email, password }),
  })
  await storeTokens(data.token, data.refreshToken)
  await storeUser(data.customer)
  return data.customer as ApiUser
}

export async function apiSignOut(): Promise<void> {
  await clearAuthStorage()
}
