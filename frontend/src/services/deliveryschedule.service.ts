import { API_URL } from '../config/api'
import type { DeliverySchedule } from '../types/deliveryschedule'

const AUDIT_ACTOR = 'Ana Beatriz'

export interface CreateDeliveryScheduleDTO {
  salesOrderId: string
  deliveryDate: string
  windowsStart: string
  windowEnd: string
  confirmed?: boolean
}

export interface UpdateDeliveryScheduleDTO {
  deliveryDate?: string
  windowsStart?: string
  windowEnd?: string
  confirmed?: boolean
}

export async function createDeliverySchedule(
  data: CreateDeliveryScheduleDTO,
): Promise<DeliverySchedule> {
  const response = await fetch(`${API_URL}/delivery-schedules`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-actor': AUDIT_ACTOR,
    },
    body: JSON.stringify(data),
  })

  if (!response.ok) {
    throw new Error('Erro ao criar agendamento')
  }

  return await parseJsonResponse<DeliverySchedule>(response)
}

export async function getDeliverySchedulesBySalesOrder(
  salesOrderId: number,
): Promise<DeliverySchedule[]> {
  const response = await fetch(`${API_URL}/delivery-schedules/sales-order/${salesOrderId}`)

  if (!response.ok) {
    throw new Error('Erro ao carregar agendamentos')
  }

  const data = await parseJsonResponse<DeliverySchedule[] | DeliverySchedule | null>(response, [])

  if (!data) {
    return []
  }

  return Array.isArray(data) ? data : [data]
}

export async function updateDeliverySchedule(
  id: number,
  data: UpdateDeliveryScheduleDTO,
): Promise<DeliverySchedule> {
  const response = await fetch(`${API_URL}/delivery-schedules/${id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'x-actor': AUDIT_ACTOR,
    },
    body: JSON.stringify(data),
  })

  if (!response.ok) {
    throw new Error('Erro ao reagendar entrega')
  }

  return await parseJsonResponse<DeliverySchedule>(response)
}

export async function deleteDeliverySchedule(id: number): Promise<void> {
  const response = await fetch(`${API_URL}/delivery-schedules/${id}`, {
    method: 'DELETE',
    headers: {
      'x-actor': AUDIT_ACTOR,
    },
  })

  if (!response.ok) {
    throw new Error('Erro ao cancelar agendamento')
  }
}

async function parseJsonResponse<T>(response: Response, fallback?: T): Promise<T> {
  const text = await response.text()

  if (!text) {
    return fallback as T
  }

  return JSON.parse(text) as T
}
