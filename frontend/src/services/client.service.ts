import { API_URL } from '../config/api'
import type { Client } from '../types/client'
export interface CreateClientDTO {
  name: string
  document: string
  status: string
}

export async function getClients(): Promise<Client[]> {
  const response = await fetch(`${API_URL}/clients`)
  return response.json()
}

export async function createClient(data: CreateClientDTO): Promise<Client> {
  const response = await fetch(`${API_URL}/clients`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  })

  if (!response.ok) {
    throw new Error('Erro ao criar cliente')
  }

  return response.json()
}

export async function updateClient(id: number, data: CreateClientDTO): Promise<Client> {
  const response = await fetch(`${API_URL}/clients/${id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  })

  if (!response.ok) {
    throw new Error('Erro ao atualizar cliente')
  }

  return response.json()
}
