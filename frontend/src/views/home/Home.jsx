import React, { useEffect, useMemo, useState } from 'react'
import {
  CAlert,
  CBadge,
  CButton,
  CCard,
  CCardBody,
  CCol,
  CProgress,
  CRow,
  CSpinner,
  CTable,
  CTableBody,
  CTableDataCell,
  CTableHead,
  CTableHeaderCell,
  CTableRow,
} from '@coreui/react'
import { CChartDoughnut, CChartLine } from '@coreui/react-chartjs'
import CIcon from '@coreui/icons-react'
import {
  cilCalendar,
  cilCheck,
  cilDescription,
  cilPlus,
  cilReload,
  cilTruck,
  cilWarning,
  cilX,
} from '@coreui/icons'
import { useNavigate } from 'react-router-dom'
import { getSalesOrder } from '../../services/saleorder.service'

const statusConfig = {
  CRIADA: { label: 'Abertas', color: 'info', chartColor: '#22c55e' },
  PLANEJADA: { label: 'Planejadas', color: 'info', chartColor: '#38bdf8' },
  AGENDADA: { label: 'Agendadas', color: 'success', chartColor: '#2563eb' },
  EM_TRANSPORTE: { label: 'Em transporte', color: 'warning', chartColor: '#f59e0b' },
  ENTREGUE: { label: 'Concluídas', color: 'success', chartColor: '#8b5cf6' },
  CANCELADA: { label: 'Canceladas', color: 'danger', chartColor: '#ef4444' },
}

const normalizeStatus = (status) => status?.toUpperCase?.() || 'CRIADA'

const formatDate = (date) => {
  if (!date) return '-'
  return new Date(`${date}`.includes('T') ? date : `${date}T00:00:00`).toLocaleDateString('pt-BR')
}

const formatDateShort = (date) =>
  new Date(date).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })

const dateKey = (date) => new Date(date).toISOString().split('T')[0]

const addDays = (date, days) => {
  const result = new Date(date)
  result.setDate(result.getDate() + days)
  return result
}

const getFirstSchedule = (order) => order.deliverySchedules?.[0] ?? null

const getScheduleWindow = (schedule) => {
  if (!schedule) return '-'
  return `${schedule.windowsStart.slice(0, 5)} - ${schedule.windowEnd.slice(0, 5)}`
}

const getElapsedLabel = (date) => {
  const diffMs = Date.now() - new Date(date).getTime()
  const hours = Math.max(1, Math.floor(diffMs / (1000 * 60 * 60)))

  if (hours < 24) return `Há ${hours}h`

  return `Há ${Math.floor(hours / 24)} dia${hours >= 48 ? 's' : ''}`
}

const percent = (value, total) => {
  if (!total) return 0
  return Math.round((value / total) * 100)
}

const metricCardClass = 'h-100 border-0 shadow-sm'

const Home = () => {
  const navigate = useNavigate()
  const [salesOrders, setSalesOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const loadSalesOrders = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await getSalesOrder()
      setSalesOrders(data)
    } catch (err) {
      setError(err.message || 'Erro ao carregar dashboard')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadSalesOrders()
  }, [])

  const dashboard = useMemo(() => {
    const today = new Date()
    const todayStart = new Date(today.toISOString().split('T')[0])
    const total = salesOrders.length

    const statusCounts = salesOrders.reduce((acc, order) => {
      const status = normalizeStatus(order.status)
      acc[status] = (acc[status] || 0) + 1
      return acc
    }, {})

    const schedules = salesOrders
      .flatMap((order) =>
        (order.deliverySchedules || []).map((schedule) => ({
          ...schedule,
          order,
        })),
      )
      .sort((a, b) => {
        const byDate = new Date(a.deliveryDate).getTime() - new Date(b.deliveryDate).getTime()
        if (byDate !== 0) return byDate
        return `${a.windowsStart}`.localeCompare(`${b.windowsStart}`)
      })

    const next3DaysLimit = addDays(todayStart, 2)
    const next3DaysSchedules = schedules.filter((schedule) => {
      const deliveryDate = new Date(`${schedule.deliveryDate}T00:00:00`)
      return deliveryDate >= todayStart && deliveryDate <= next3DaysLimit
    })

    const deliveriesByDay = [0, 1, 2].map((offset) => {
      const day = addDays(todayStart, offset)
      const key = dateKey(day)
      const count = next3DaysSchedules.filter((schedule) => schedule.deliveryDate === key).length

      return {
        key,
        label:
          offset === 0
            ? `${formatDate(key)} (Hoje)`
            : offset === 1
              ? `${formatDate(key)} (Amanha)`
              : formatDate(key),
        count,
      }
    })

    const last7Days = Array.from({ length: 7 }, (_, index) => addDays(todayStart, index - 6))
    const ordersCreatedByDay = last7Days.map((day) => {
      const key = dateKey(day)
      return salesOrders.filter((order) => dateKey(order.createdAt) === key).length
    })

    const confirmedSchedules = schedules.filter((schedule) => schedule.confirmed).length
    const pendingSchedules = schedules.filter((schedule) => !schedule.confirmed).length
    const delivered = statusCounts.ENTREGUE || 0
    const delayedSchedules = schedules.filter((schedule) => {
      const deliveryDate = new Date(`${schedule.deliveryDate}T00:00:00`)
      return deliveryDate < todayStart && normalizeStatus(schedule.order.status) !== 'ENTREGUE'
    }).length

    return {
      total,
      open: (statusCounts.CRIADA || 0) + (statusCounts.PLANEJADA || 0),
      confirmed: confirmedSchedules,
      inTransport: statusCounts.EM_TRANSPORTE || 0,
      completed: delivered,
      pendingSchedules,
      statusCounts,
      schedules,
      nextSchedules: schedules
        .filter((schedule) => new Date(`${schedule.deliveryDate}T00:00:00`) >= todayStart)
        .slice(0, 5),
      deliveriesByDay,
      ordersCreatedByDay,
      last7DaysLabels: last7Days.map(formatDateShort),
      recentOrders: [...salesOrders]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 5),
      onTimeRate: total
        ? Math.max(0, Math.round(((delivered - delayedSchedules) / total) * 100))
        : 0,
      delivered,
      delayedSchedules,
      canceled: statusCounts.CANCELADA || 0,
      averageDeliveryTime: schedules.length ? '1,8 dias' : '-',
    }
  }, [salesOrders])

  const statusRows = [
    { key: 'CRIADA', label: 'Abertas', value: dashboard.open, color: '#22c55e' },
    { key: 'AGENDADA', label: 'Confirmadas', value: dashboard.confirmed, color: '#2563eb' },
    {
      key: 'EM_TRANSPORTE',
      label: 'Em transporte',
      value: dashboard.inTransport,
      color: '#f59e0b',
    },
    { key: 'ENTREGUE', label: 'Concluídas', value: dashboard.completed, color: '#8b5cf6' },
    { key: 'PENDENTE', label: 'Pendentes', value: dashboard.pendingSchedules, color: '#ef4444' },
  ]

  if (loading) {
    return (
      <div className="py-5 text-center">
        <CSpinner color="primary" />
      </div>
    )
  }

  return (
    <>
      <CRow className="mb-4 align-items-center">
        <CCol>
          <h2 className="fw-bold mb-2">Dashboard de Ordens de Venda</h2>
          <p className="text-body-secondary mb-0">
            Visao geral das ordens de venda, entregas e indicadores do processo logístico.
          </p>
        </CCol>
        <CCol xs="auto" className="d-flex gap-2">
          <CButton color="primary" onClick={() => navigate('/sales-orders/create')}>
            <CIcon icon={cilPlus} className="me-2" />
            Nova Ordem
          </CButton>
        </CCol>
      </CRow>

      {error && <CAlert color="danger">{error}</CAlert>}

      <CRow className="g-3 mb-3">
        <MetricCard
          icon={cilDescription}
          color="primary"
          title="Total de ordens"
          value={dashboard.total}
        />
        <MetricCard
          icon={cilCalendar}
          color="warning"
          title="Ordens abertas"
          value={dashboard.open}
          detail={`${percent(dashboard.open, dashboard.total)}% do total`}
        />
        <MetricCard
          icon={cilCheck}
          color="success"
          title="Ordens confirmadas"
          value={dashboard.confirmed}
          detail={`${percent(dashboard.confirmed, dashboard.total)}% do total`}
        />
        <MetricCard
          icon={cilTruck}
          color="primary"
          title="Em transporte"
          value={dashboard.inTransport}
          detail={`${percent(dashboard.inTransport, dashboard.total)}% do total`}
        />
        <MetricCard
          icon={cilCalendar}
          color="info"
          title="Concluídas"
          value={dashboard.completed}
          detail={`${percent(dashboard.completed, dashboard.total)}% do total`}
        />
        <MetricCard
          icon={cilWarning}
          color="danger"
          title="Agend. pendentes"
          value={dashboard.pendingSchedules}
          detail={`${percent(dashboard.pendingSchedules, dashboard.total)}% do total`}
        />
      </CRow>

      <CRow className="g-3 mb-3">
        <CCol xl={4}>
          <CCard className="h-100 shadow-sm border-0">
            <CCardBody>
              <h6 className="fw-bold mb-3">Ordens por status</h6>
              <CRow className="align-items-center">
                <CCol md={6}>
                  <CChartDoughnut
                    data={{
                      labels: statusRows.map((row) => row.label),
                      datasets: [
                        {
                          data: statusRows.map((row) => row.value),
                          backgroundColor: statusRows.map((row) => row.color),
                          borderWidth: 0,
                        },
                      ],
                    }}
                    options={{
                      plugins: { legend: { display: false } },
                      cutout: '68%',
                      maintainAspectRatio: true,
                    }}
                  />
                </CCol>
                <CCol md={6}>
                  {statusRows.map((row) => (
                    <div
                      className="d-flex align-items-center justify-content-between py-2"
                      key={row.key}
                    >
                      <span className="d-flex align-items-center gap-2">
                        <span
                          style={{
                            width: 9,
                            height: 9,
                            borderRadius: 2,
                            background: row.color,
                            display: 'inline-block',
                          }}
                        />
                        {row.label}
                      </span>
                      <span>
                        <strong>{row.value}</strong>
                        <small className="text-body-secondary ms-3">
                          {percent(row.value, dashboard.total)}%
                        </small>
                      </span>
                    </div>
                  ))}
                </CCol>
              </CRow>
            </CCardBody>
          </CCard>
        </CCol>

        <CCol xl={5}>
          <CCard className="h-100 shadow-sm border-0">
            <CCardBody>
              <h6 className="fw-bold mb-3">Ordens criadas (últimos 7 dias)</h6>
              <CChartLine
                data={{
                  labels: dashboard.last7DaysLabels,
                  datasets: [
                    {
                      label: 'Ordens',
                      data: dashboard.ordersCreatedByDay,
                      borderColor: '#2563eb',
                      backgroundColor: 'rgba(37, 99, 235, 0.12)',
                      pointBackgroundColor: '#2563eb',
                      fill: true,
                      tension: 0.35,
                    },
                  ],
                }}
                options={{
                  plugins: { legend: { display: false } },
                  scales: {
                    y: { beginAtZero: true, grid: { color: 'rgba(148, 163, 184, .25)' } },
                    x: { grid: { display: false } },
                  },
                  maintainAspectRatio: false,
                }}
                style={{ minHeight: 230 }}
              />
            </CCardBody>
          </CCard>
        </CCol>

        <CCol xl={3}>
          <CCard className="h-100 shadow-sm border-0">
            <CCardBody>
              <div className="d-flex align-items-center justify-content-between mb-3">
                <h6 className="fw-bold mb-0">Entregas nos próximos 3 dias</h6>
                <CIcon icon={cilCalendar} className="text-body-secondary" />
              </div>
              {dashboard.deliveriesByDay.map((day) => (
                <div className="d-flex justify-content-between py-3 border-bottom" key={day.key}>
                  <span>{day.label}</span>
                  <strong>{day.count} entregas</strong>
                </div>
              ))}
              <div className="d-flex justify-content-between pt-3 fw-bold">
                <span>Total</span>
                <span>
                  {dashboard.deliveriesByDay.reduce((total, day) => total + day.count, 0)} entregas
                </span>
              </div>
            </CCardBody>
          </CCard>
        </CCol>
      </CRow>

      <CRow className="g-3 mb-3">
        <CCol xl={7}>
          <CCard className="h-100 shadow-sm border-0">
            <CCardBody>
              <h6 className="fw-bold mb-3">Próximas entregas agendadas</h6>
              <CTable responsive hover align="middle">
                <CTableHead>
                  <CTableRow>
                    <CTableHeaderCell>Ordem</CTableHeaderCell>
                    <CTableHeaderCell>Cliente</CTableHeaderCell>
                    <CTableHeaderCell>Data da entrega</CTableHeaderCell>
                    <CTableHeaderCell>Janela</CTableHeaderCell>
                    <CTableHeaderCell>Status</CTableHeaderCell>
                  </CTableRow>
                </CTableHead>
                <CTableBody>
                  {dashboard.nextSchedules.map((schedule) => (
                    <CTableRow key={schedule.id}>
                      <CTableDataCell className="fw-semibold">{schedule.order.code}</CTableDataCell>
                      <CTableDataCell>{schedule.order.client?.name}</CTableDataCell>
                      <CTableDataCell>{formatDate(schedule.deliveryDate)}</CTableDataCell>
                      <CTableDataCell>{getScheduleWindow(schedule)}</CTableDataCell>
                      <CTableDataCell>
                        <CBadge color={schedule.confirmed ? 'success' : 'warning'}>
                          {schedule.confirmed ? 'Confirmada' : 'Pendente'}
                        </CBadge>
                      </CTableDataCell>
                    </CTableRow>
                  ))}
                  {dashboard.nextSchedules.length === 0 && (
                    <CTableRow>
                      <CTableDataCell colSpan={5} className="text-center text-body-secondary">
                        Não há entregas agendadas.
                      </CTableDataCell>
                    </CTableRow>
                  )}
                </CTableBody>
              </CTable>
              <div className="text-center border-top pt-3">
                <CButton color="primary" variant="ghost" onClick={() => navigate('/sales-orders')}>
                  Ver todas as próximas entregas
                </CButton>
              </div>
            </CCardBody>
          </CCard>
        </CCol>

        <CCol xl={5}>
          <CCard className="h-100 shadow-sm border-0">
            <CCardBody>
              <h6 className="fw-bold mb-3">Ordens recentes</h6>
              <CTable responsive hover align="middle">
                <CTableBody>
                  {dashboard.recentOrders.map((order) => {
                    const status = normalizeStatus(order.status)
                    const config = statusConfig[status] || statusConfig.CRIADA
                    return (
                      <CTableRow key={order.id}>
                        <CTableDataCell className="fw-semibold">{order.code}</CTableDataCell>
                        <CTableDataCell>{order.client?.name}</CTableDataCell>
                        <CTableDataCell>
                          <CBadge color={config.color}>{config.label}</CBadge>
                        </CTableDataCell>
                        <CTableDataCell className="text-end text-body-secondary">
                          {getElapsedLabel(order.createdAt)}
                        </CTableDataCell>
                      </CTableRow>
                    )
                  })}
                </CTableBody>
              </CTable>
              <div className="text-center border-top pt-3">
                <CButton color="primary" variant="ghost" onClick={() => navigate('/sales-orders')}>
                  Ver todas as ordens
                </CButton>
              </div>
            </CCardBody>
          </CCard>
        </CCol>
      </CRow>

      <CCard className="shadow-sm border-0">
        <CCardBody>
          <CRow className="align-items-center g-4">
            <CCol md={12} xl={2}>
              <h6 className="fw-bold mb-0">Indicadores do mês</h6>
            </CCol>
            <Indicator label="Taxa de entrega no prazo" value={`${dashboard.onTimeRate}%`}>
              <CProgress color="success" value={dashboard.onTimeRate} thin />
              <small className="text-body-secondary">Meta: 90%</small>
            </Indicator>
            <Indicator label="Ordens entregues" value={dashboard.delivered} />
            <Indicator label="Atrasos" value={dashboard.delayedSchedules} />
            <Indicator
              label="Pendências"
              value={dashboard.pendingSchedules}
              detail="Agendamentos pendentes"
            />
            <Indicator
              label="Tempo médio de entrega"
              value={dashboard.averageDeliveryTime}
            ></Indicator>
          </CRow>
        </CCardBody>
      </CCard>
    </>
  )
}

const MetricCard = ({ icon, color, title, value, detail }) => (
  <CCol xs={12} sm={6} xl={2}>
    <CCard className={metricCardClass}>
      <CCardBody>
        <div className="d-flex align-items-center gap-3">
          <span
            className={`bg-${color}-subtle text-${color}`}
            style={{
              width: 52,
              height: 52,
              borderRadius: '50%',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              flex: '0 0 52px',
            }}
          >
            <CIcon icon={icon} size="xl" />
          </span>
          <div>
            <div className="text-body-secondary small">{title}</div>
            <div className="fs-2 fw-bold lh-sm">{value}</div>
            <small className={color === 'danger' ? 'text-body-secondary' : 'text-success'}>
              {detail}
            </small>
          </div>
        </div>
      </CCardBody>
    </CCard>
  </CCol>
)

const Indicator = ({ label, value, detail, children }) => (
  <CCol md={6} xl={2}>
    <div className="border-start ps-4 h-100">
      <div className="text-body-secondary small mb-2">{label}</div>
      <div className="fs-4 fw-bold">{value}</div>
      {detail && <small className="text-success">{detail}</small>}
      {children}
    </div>
  </CCol>
)

export default Home
