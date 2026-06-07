import { apiFetch } from './client'
import type { CartLine } from '@/lib/database'
import type { Modifiers } from '@/lib/modifiers'

export type ApiOrderHistoryItem = {
  itemId:    string
  itemName:  string
  quantity:  number
  unitPrice: number
  modifiers: Modifiers | null
}

export type ApiOrderHistory = {
  id:           string      // UUID from ERP
  orderNumber:  string
  createdAt:    number      // ms timestamp
  total:        number
  pointsEarned: number
  itemCount:    number
  preview:      string
  items:        ApiOrderHistoryItem[]
}

export type ApiPlaceOrderResult = {
  orderId:      string
  total:        number
  pointsEarned: number
}

export async function apiPlaceOrder(lines: CartLine[]): Promise<ApiPlaceOrderResult> {
  const total = lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0)
  const items = lines.map(l => ({
    itemId:    l.item.id,
    name:      l.item.name,
    quantity:  l.quantity,
    unitPrice: l.unitPrice,
  }))
  const data = await apiFetch('/mobile/orders', {
    method: 'POST',
    body:   JSON.stringify({ items, total }),
  })
  return {
    orderId:      String(data.orderId),
    total:        Number(data.total),
    pointsEarned: Number(data.pointsEarned),
  }
}

export async function apiGetOrderHistory(): Promise<ApiOrderHistory[]> {
  const data = await apiFetch('/mobile/orders')
  return (data.orders ?? []) as ApiOrderHistory[]
}
