import { API_URL } from '../config/api'
import type { Item } from '../types/item'
export interface CreateItemDTO {
  sku: string
  description: string
  unit: string
  status: string
}

export async function getItems(): Promise<Item[]> {
  const response = await fetch(`${API_URL}/items`)
  return response.json()
}

export async function createItem(data: CreateItemDTO): Promise<Item> {
  const response = await fetch(`${API_URL}/items`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  })

  if (!response.ok) {
    throw new Error('Erro ao criar item')
  }

  return response.json()
}

export async function updateItem(id: number, data: CreateItemDTO): Promise<Item> {
  const { sku, ...payload } = data
  const response = await fetch(`${API_URL}/items/${id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })

  if (!response.ok) {
    throw new Error('Erro ao atualizar item')
  }

  return response.json()
}
