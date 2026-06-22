import type { Client } from './client'
import type { DeliverySchedule } from './deliveryschedule'
import type { Item } from './item'
import type { TransportType } from './transporttype'

export interface SaleOrder {
  id: number
  code: string
  clientId: number
  client: Client
  transportTypeId: number
  transportType: TransportType
  observation?: string | null
  items: {
    id: number
    saleOrderId: number
    quantity: number
    item: Item
  }[]
  deliverySchedules?: DeliverySchedule[]
  status: string
  createdAt: string
  updatedAt: string
}
