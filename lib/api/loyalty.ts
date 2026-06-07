import { apiFetch } from './client'

export type ApiLoyaltyState = {
  points:      number
  tier:        string
  totalOrders: number
  totalSpent:  number
}

export async function apiGetLoyalty(): Promise<ApiLoyaltyState> {
  const data = await apiFetch('/loyalty/my-balance')
  return {
    points:      data.points      ?? 0,
    tier:        data.tier        ?? 'Bronze',
    totalOrders: data.totalOrders ?? 0,
    totalSpent:  data.totalSpent  ?? 0,
  }
}
