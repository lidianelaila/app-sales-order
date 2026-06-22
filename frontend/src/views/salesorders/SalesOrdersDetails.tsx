import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  CAlert,
  CBadge,
  CButton,
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CRow,
  CSpinner,
  CTable,
  CTableBody,
  CTableDataCell,
  CTableFoot,
  CTableHead,
  CTableHeaderCell,
  CTableRow,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import {
  cilArrowLeft,
  cilCalendar,
  cilCheck,
  cilCloudUpload,
  cilDescription,
  cilHistory,
  cilOptions,
  cilPaperclip,
  cilPencil,
  cilTruck,
  cilX,
} from '@coreui/icons'
import type { SaleOrder } from '../../types/saleorder'
import { getSalesOrderAuditLogs, getSalesOrderById } from '../../services/saleorder.service'
import './SalesOrdersDetails.scss'
import {
  getDeliverySchedulesBySalesOrder,
} from '../../services/deliveryschedule.service'
import type { DeliverySchedule } from '../../types/deliveryschedule'
import type { AuditLog } from '../../types/auditlog'

type SalesOrderStatus = 'CRIADA' | 'PLANEJADA' | 'AGENDADA' | 'EM_TRANSPORTE' | 'ENTREGUE'

type HistoryItem = {
  date: string
  title: string
  description: string
  user: string
}

const statusSteps: { key: SalesOrderStatus; label: string; fallbackDate: string }[] = [
  { key: 'CRIADA', label: 'Criada', fallbackDate: '18/06/2025 09:15' },
  { key: 'PLANEJADA', label: 'Planejada', fallbackDate: '18/06/2025 14:30' },
  { key: 'AGENDADA', label: 'Agendada', fallbackDate: '19/06/2025 10:20' },
  { key: 'EM_TRANSPORTE', label: 'Em transporte', fallbackDate: '-' },
  { key: 'ENTREGUE', label: 'Entregue', fallbackDate: '-' },
]

const statusLabels: Record<SalesOrderStatus, string> = {
  CRIADA: 'Criada',
  PLANEJADA: 'Planejada',
  AGENDADA: 'Agendada',
  EM_TRANSPORTE: 'Em Transporte',
  ENTREGUE: 'Entregue',
}

const normalizeStatus = (status?: string): SalesOrderStatus => {
  const normalized = status?.toUpperCase() as SalesOrderStatus | undefined

  return normalized && statusLabels[normalized] ? normalized : 'CRIADA'
}

const formatDate = (dateString?: string) => {
  if (!dateString) return '-'

  return new Date(dateString).toLocaleDateString('pt-BR')
}

const formatDateTime = (dateString?: string) => {
  if (!dateString) return '-'

  return new Date(dateString).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const formatAuditDateTime = (dateString?: string) => {
  const formatted = formatDateTime(dateString)

  return formatted === '-' ? '-' : formatted.replace(',', ' as')
}

const getAuditValue = (value: Record<string, unknown> | null, field: string) => {
  const fieldValue = value?.[field]

  return fieldValue === undefined || fieldValue === null ? undefined : String(fieldValue)
}

const formatScheduleWindow = (value: Record<string, unknown> | null) => {
  const deliveryDate = getAuditValue(value, 'deliveryDate')
  const windowsStart = getAuditValue(value, 'windowsStart')
  const windowEnd = getAuditValue(value, 'windowEnd')

  if (!deliveryDate) return 'sem data definida'

  return `${formatDate(deliveryDate)} das ${windowsStart?.slice(0, 5) || '--:--'} as ${
    windowEnd?.slice(0, 5) || '--:--'
  }`
}

const buildHistoryItem = (auditLog: AuditLog): HistoryItem => {
  const oldStatus = getAuditValue(auditLog.oldValue, 'status')
  const newStatus = getAuditValue(auditLog.newValue, 'status')
  const oldTransportTypeId = getAuditValue(auditLog.oldValue, 'transportTypeId')
  const newTransportTypeId = getAuditValue(auditLog.newValue, 'transportTypeId')
  const newObservation = getAuditValue(auditLog.newValue, 'observation')
  const itemCount = Array.isArray(auditLog.newValue?.items) ? auditLog.newValue.items.length : 0

  const actionMap: Record<string, Omit<HistoryItem, 'date' | 'user'>> = {
    SALES_ORDER_CREATED: {
      title: 'Ordem de venda criada',
      description: itemCount
        ? `Ordem criada com ${itemCount} item${itemCount > 1 ? 's' : ''}.`
        : 'Ordem de venda registrada no sistema.',
    },
    STATUS_CHANGED: {
      title: `Status alterado para ${newStatus || '-'}`,
      description: oldStatus
        ? `Status alterado de ${oldStatus} para ${newStatus || '-'}.`
        : `Status definido como ${newStatus || '-'}.`,
    },
    TRANSPORT_CHANGED: {
      title: 'Transporte alterado',
      description: `Tipo de transporte alterado de ${oldTransportTypeId || '-'} para ${
        newTransportTypeId || '-'
      }.`,
    },
    OBSERVATION_CHANGED: {
      title: 'Observação alterada',
      description: newObservation
        ? `Observação atualizada para: ${newObservation}`
        : 'Observação removida da ordem de venda.',
    },
    SCHEDULE_CREATED: {
      title: 'Agendamento criado',
      description: `Agendamento realizado para ${formatScheduleWindow(auditLog.newValue)}.`,
    },
    SCHEDULE_UPDATED: {
      title: 'Agendamento alterado',
      description: `Agendamento alterado de ${formatScheduleWindow(
        auditLog.oldValue,
      )} para ${formatScheduleWindow(auditLog.newValue)}.`,
    },
    SCHEDULE_CONFIRMED: {
      title: 'Agendamento confirmado',
      description: `Agendamento confirmado para ${formatScheduleWindow(auditLog.newValue)}.`,
    },
    SCHEDULE_CANCELLED: {
      title: 'Agendamento cancelado',
      description: `Agendamento de ${formatScheduleWindow(auditLog.oldValue)} foi cancelado.`,
    },
  }

  const mappedAction = actionMap[auditLog.action] ?? {
    title: auditLog.action,
    description: 'Registro de auditoria da ordem de venda.',
  }

  return {
    date: formatAuditDateTime(auditLog.createdAt),
    user: auditLog.actorName || 'Sistema',
    ...mappedAction,
  }
}

const formatQuantity = (quantity: number) =>
  quantity.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })

const getBadgeColor = (status: SalesOrderStatus) => {
  const colors: Record<SalesOrderStatus, string> = {
    CRIADA: 'secondary',
    PLANEJADA: 'info',
    AGENDADA: 'success',
    EM_TRANSPORTE: 'warning',
    ENTREGUE: 'success',
  }

  return colors[status]
}

export default function SalesOrdersDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [salesOrder, setSalesOrder] = useState<SaleOrder>()
  const [scheduleSaleOrder, setScheduleSalesOrder] = useState<DeliverySchedule | null>(null)
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [auditError, setAuditError] = useState<string | null>(null)

  useEffect(() => {
    async function loadSalesOrder() {
      try {
        setLoading(true)
        setError(null)
        const data = await getSalesOrderById(Number(id))
        setSalesOrder(data)
      } catch (err: any) {
        setError(err.message || 'Erro ao carregar detalhes da ordem de venda')
      } finally {
        setLoading(false)
      }
    }
    async function loadSalesOrderSchedule() {
      try {
        const data = await getDeliverySchedulesBySalesOrder(Number(id))
        setScheduleSalesOrder(data[0] ?? null)
      } catch {
        setScheduleSalesOrder(null)
      }
    }
    async function loadSalesOrderAuditLogs() {
      try {
        setAuditError(null)
        const data = await getSalesOrderAuditLogs(Number(id))
        setAuditLogs(data)
      } catch (err: any) {
        setAuditLogs([])
        setAuditError(err.message || 'Erro ao carregar auditoria da ordem de venda')
      }
    }

    loadSalesOrder()
    loadSalesOrderSchedule()
    loadSalesOrderAuditLogs()
  }, [id])

    const currentStatus = normalizeStatus(salesOrder?.status)
  const activeStepIndex = statusSteps.findIndex((step) => step.key === currentStatus)
  const totalQuantity = useMemo(
    () => salesOrder?.items?.reduce((total, item) => total + Number(item.quantity || 0), 0) ?? 0,
    [salesOrder?.items],
  )
  const orderHistory = useMemo(() => auditLogs.map(buildHistoryItem), [auditLogs])

  if (loading) {
    return (
      <div className="py-5 text-center">
        <CSpinner color="primary" />
      </div>
    )
  }

  if (error) {
    return <CAlert color="danger">{error}</CAlert>
  }

  return (
    <div className="sales-order-details">
      <div className="details-topbar">
        <CButton color="secondary" variant="outline" onClick={() => navigate('/sales-orders')}>
          <CIcon icon={cilArrowLeft} className="me-2" />
          Voltar para a lista
        </CButton>
      </div>

      <CRow className="g-3 mb-3">
        <CCol xl={9}>
          <CCard className="details-card h-100">
            <CCardBody>
              <div className="details-title">
                <h2 className="mb-0 fw-bold">{salesOrder?.code}</h2>
                <CBadge color={getBadgeColor(currentStatus)} shape="rounded-pill">
                  {statusLabels[currentStatus].toUpperCase()}
                </CBadge>
              </div>
              <div className="status-flow">
                {statusSteps.map((step, index) => {
                  const isDone = index < activeStepIndex
                  const isActive = index === activeStepIndex

                  return (
                    <div
                      key={step.key}
                      className={`status-step ${isDone ? 'is-done' : ''} ${
                        isActive ? 'is-active' : ''
                      }`}
                    >
                      <span className="status-marker">
                        {isDone ? <CIcon icon={cilCheck} /> : index + 1}
                      </span>
                      <span>
                        <span className="status-name">{step.label}</span>
                        <span className="status-date">{step.fallbackDate}</span>
                      </span>
                    </div>
                  )
                })}
              </div>
            </CCardBody>
          </CCard>
        </CCol>

        <CCol xl={3}>
          <CCard className="details-card summary-card">
            <CCardBody>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <span className="text-body-secondary">Status atual</span>
                <CBadge color={getBadgeColor(currentStatus)} shape="rounded-pill">
                  {statusLabels[currentStatus].toUpperCase()}
                </CBadge>
              </div>
              <hr />
              <div className="d-flex justify-content-center align-items-center">
                <Link to={`/sales-orders/update/${salesOrder?.id}`} className="detail-link">
                  <CIcon icon={cilTruck} className="me-2" />
                  Avançar ação
                </Link>
              </div>
            </CCardBody>
          </CCard>
        </CCol>
      </CRow>

      <CRow className="g-3">
        <CCol xl={6}>
          <CCard className="details-card h-100">
            <CCardHeader className="bg-transparent border-0 pb-0">
              <strong>Informações Gerais</strong>
            </CCardHeader>
            <CCardBody>
              <div className="info-grid">
                <div>
                  <span className="muted-label">Cliente</span>
                    {salesOrder?.client?.name}
                </div>
                <div>
                  <span className="muted-label">Código do Cliente</span>
                  <span>{String(salesOrder?.client?.code)}</span>
                </div>
                <div>
                  <span className="muted-label">CNPJ</span>
                  <span>{salesOrder?.client?.document}</span>
                </div>
                <div>
                  <span className="muted-label">Tipo de Transporte</span>
                  <span>{salesOrder?.transportType?.description}</span>
                </div>
                <div className="info-grid-full">
                  <span className="muted-label">Observação</span>
                  <span>{salesOrder?.observation || '-'}</span>
                </div>
              </div>
            </CCardBody>
          </CCard>
        </CCol>

        <CCol xl={6}>
          <CCard className="details-card h-100">
            <CCardHeader className="bg-transparent border-0 pb-0">
              <CIcon icon={cilCalendar} className="me-2" />
              <strong>Agendamento</strong>
            </CCardHeader>
            <CCardBody>
              {scheduleSaleOrder && !scheduleSaleOrder?.confirmed && (
                <CAlert color="danger">
                  Esta ordem de venda está pendente de confirmação de agendamento!
                </CAlert>
              )}

              <CRow className="g-4">
                <CCol md={6}>
                  <span className="muted-label">Data da Entrega</span>
                  <Link to="#" className="detail-link">
                    {scheduleSaleOrder
                      ? formatDate(scheduleSaleOrder.deliveryDate)
                      : 'Sem agendamento'}
                  </Link>
                </CCol>
                <CCol md={6}>
                  <span className="muted-label">Janela de Atendimento</span>
                  <span className="detail-link">
                    {scheduleSaleOrder ? scheduleSaleOrder.windowsStart.slice(0, 5) : '-'}
                  </span>
                  <span className="mx-2 text-body-secondary">até</span>
                  <span className="detail-link">
                    {scheduleSaleOrder ? scheduleSaleOrder.windowEnd.slice(0, 5) : '-'}
                  </span>
                </CCol>
                <CCol md={6}>
                  <span className="muted-label">Status do Agendamento</span>
                  <CBadge color={!scheduleSaleOrder?.confirmed ? 'danger' : 'success'} shape="rounded-pill">
                    {scheduleSaleOrder
                      ? scheduleSaleOrder.confirmed
                        ? 'CONFIRMADO'
                        : 'PENDENTE'
                      : '-'}
                  </CBadge>
                </CCol>
                <CCol md={6}>
                  <span className="muted-label">Agendado por</span>
                  <span>{scheduleSaleOrder ? 'Ana Beatriz' : '-'}</span>
                </CCol>
                <CCol md={6} className="ms-auto">
                  <span className="muted-label">Ultima alteracao</span>
                  <span>{scheduleSaleOrder ? formatDate(scheduleSaleOrder.updatedAt) : '-'}</span>
                </CCol>
              </CRow>

              <div className="d-flex justify-content-end gap-2 mt-4">
                <CButton
                  color="primary"
                  disabled={!scheduleSaleOrder}
                  onClick={() => {
                    navigate(`/sales-orders/update/${salesOrder?.id}`)
                  }}
                >
                  <CIcon icon={cilCalendar} className="me-2" />
                  Alterar Agendamento
                </CButton>
              </div>
            </CCardBody>
          </CCard>
        </CCol>

        <CCol xl={6}>
          <CCard className="details-card">
            <CCardHeader className="bg-transparent">
              <CIcon icon={cilDescription} className="me-2" />
              <strong>Itens da Ordem</strong>
            </CCardHeader>
            <CTable responsive className="items-table">
              <CTableHead>
                <CTableRow>
                  <CTableHeaderCell>Item (SKU)</CTableHeaderCell>
                  <CTableHeaderCell>Descricao</CTableHeaderCell>
                  <CTableHeaderCell>Unidade</CTableHeaderCell>
                  <CTableHeaderCell className="text-end">Quantidade</CTableHeaderCell>
                </CTableRow>
              </CTableHead>
              <CTableBody>
                {salesOrder?.items.map((item) => (
                  <CTableRow key={item.item.sku}>
                    <CTableDataCell>{item.item.sku}</CTableDataCell>
                    <CTableDataCell>{item.item.description}</CTableDataCell>
                    <CTableDataCell>{item.quantity}</CTableDataCell>
                    <CTableDataCell className="text-end">
                      {formatQuantity(item.quantity)}
                    </CTableDataCell>
                  </CTableRow>
                ))}
              </CTableBody>
              <CTableFoot>
                <CTableRow>
                  <CTableDataCell colSpan={4} className="text-end text-body-secondary">
                    Total de itens: {salesOrder?.items.length}
                    <span className="ms-4">Quantidade total: {formatQuantity(totalQuantity)}</span>
                  </CTableDataCell>
                </CTableRow>
              </CTableFoot>
            </CTable>
          </CCard>
        </CCol>

        <CCol xl={6}>
          <CCard className="details-card h-100">
            <CCardHeader className="bg-transparent border-0 pb-0">
              <CIcon icon={cilHistory} className="me-2" />
              <strong>Historico da Ordem</strong>
            </CCardHeader>
            <CCardBody>
              {auditError && <CAlert color="warning">{auditError}</CAlert>}

              {!auditError && orderHistory.length === 0 && (
                <div className="text-body-secondary">Nenhum registro de auditoria encontrado.</div>
              )}

              {orderHistory.length > 0 && (
                <div className="timeline">
                  {orderHistory.map((history, index) => (
                    <div className="timeline-item" key={`${history.date}-${history.title}-${index}`}>
                      <span className="timeline-dot" />
                      <div className="text-body-secondary">{history.date}</div>
                      <div>
                        <strong>{history.title}</strong>
                        <div className="text-body-secondary mt-2">{history.description}</div>
                      </div>
                      <div>{history.user}</div>
                    </div>
                  ))}
                </div>
              )}
            </CCardBody>
          </CCard>
        </CCol>
      </CRow>
    </div>
  )
}
