import type { SaleOrder } from './saleorder'

export interface DeliverySchedule {
  id: number
  salesOrderId: number
  deliveryDate: string
  windowsStart: string
  windowEnd: string
  confirmed: boolean
  createdAt: string
  updatedAt: string
  salesOrder?: SaleOrder
}
