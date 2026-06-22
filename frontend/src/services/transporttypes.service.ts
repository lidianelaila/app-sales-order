import { API_URL } from '../config/api'
import type { TransportType } from '../types/transporttype'
export interface CreateTransportTypeDTO {
  description: string
  status: string
}

export async function getTransportTypes(): Promise<TransportType[]> {
  const response = await fetch(`${API_URL}/transport-types`)
  return response.json()
}

export async function getTransportTypesByClient(clientId: number): Promise<TransportType[]> {
  const response = await fetch(`${API_URL}/transport-types/client/${clientId}`)

  if (!response.ok) {
    throw new Error('Erro ao carregar tipos de transporte do cliente')
  }

  return response.json()
}

export async function createTransportType(data: CreateTransportTypeDTO): Promise<TransportType> {
  const response = await fetch(`${API_URL}/transport-types`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  })

  if (!response.ok) {
    throw new Error('Erro ao criar transporttypee')
  }

  return response.json()
}

export async function updateTransportType(id: number, data: CreateTransportTypeDTO): Promise<TransportType> {
  const response = await fetch(`${API_URL}/transport-types/${id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  })

  if (!response.ok) {
    throw new Error('Erro ao atualizar transporttypee')
  }

  return response.json()
}
