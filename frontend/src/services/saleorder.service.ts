import { API_URL } from '../config/api'
import type { AuditLog } from '../types/auditlog'
import type { SaleOrder } from '../types/saleorder'

const AUDIT_ACTOR = 'Ana Beatriz'

export interface CreateSaleOrderDTO {
  clientId: number
  transportTypeId: number
  status: string
  observation?: string
  items: {
    itemId: number
    quantity: number
  }[]
}

export async function getSalesOrder(): Promise<SaleOrder[]> {
  const response = await fetch(`${API_URL}/sales-orders`)
  return await parseJsonResponse<SaleOrder[]>(response, [])
}

export async function getSalesOrderById(id: number): Promise<SaleOrder> {
  const response = await fetch(`${API_URL}/sales-orders/${id}`)

  if (!response.ok) {
    throw new Error('Erro ao carregar ordem de venda')
  }

  return await parseJsonResponse<SaleOrder>(response)
}

export async function getSalesOrderAuditLogs(id: number): Promise<AuditLog[]> {
  const response = await fetch(`${API_URL}/sales-orders/${id}/audit-logs`)

  if (!response.ok) {
    throw new Error('Erro ao carregar auditoria da ordem de venda')
  }

  return await parseJsonResponse<AuditLog[]>(response, [])
}

export async function createSaleOrder(data: CreateSaleOrderDTO): Promise<SaleOrder> {
  const response = await fetch(`${API_URL}/sales-orders`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-actor': AUDIT_ACTOR,
    },
    body: JSON.stringify(data),
  })

  if (!response.ok) {
    throw new Error('Erro ao criar ordem de venda')
  }

  return await parseJsonResponse<SaleOrder>(response)
}

export async function updateSaleOrder(id: number, data: CreateSaleOrderDTO): Promise<SaleOrder> {
  const response = await fetch(`${API_URL}/sales-orders/${id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'x-actor': AUDIT_ACTOR,
    },
    body: JSON.stringify(data),
  })

  if (!response.ok) {
    throw new Error('Erro ao atualizar  ordem de venda')
  }

  return await parseJsonResponse<SaleOrder>(response)
}

export async function updateSaleOrderStatus(id: number, status: string): Promise<SaleOrder> {
  const response = await fetch(`${API_URL}/sales-orders/${id}/status`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'x-actor': AUDIT_ACTOR,
    },
    body: JSON.stringify({ status }),
  })

  if (!response.ok) {
    throw new Error('Erro ao atualizar status da ordem de venda')
  }

  return await parseJsonResponse<SaleOrder>(response)
}

async function parseJsonResponse<T>(response: Response, fallback?: T): Promise<T> {
  const text = await response.text()

  if (!text) {
    return fallback as T
  }

  return JSON.parse(text) as T
}
