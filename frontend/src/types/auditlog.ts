export interface AuditLog {
  id: number
  entityName: string
  entityId: number
  action: string
  actorName: string
  oldValue: Record<string, unknown> | null
  newValue: Record<string, unknown> | null
  createdAt: string
}
