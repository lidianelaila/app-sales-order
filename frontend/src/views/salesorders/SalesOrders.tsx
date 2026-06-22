import React, { useEffect, useMemo, useState } from 'react'
import {
  CButton,
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CModal,
  CModalBody,
  CModalFooter,
  CModalHeader,
  CRow,
  CTable,
  CTableBody,
  CTableDataCell,
  CTableHead,
  CTableHeaderCell,
  CTableRow,
  CForm,
  CFormInput,
  CFormSelect,
  CAlert,
  CBadge,
  CProgress,
  CCardTitle,
  CCardSubtitle,
  CCardText,
  CCardLink,
  CFormLabel,
  CInputGroup,
  CInputGroupText,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilPencil, cilPlus } from '@coreui/icons'
import type { SaleOrder } from '../../types/saleorder'
import {
  createSaleOrder,
  getSalesOrder,
  updateSaleOrder,
  type CreateSaleOrderDTO,
} from '../../services/saleorder.service'
import { cilCalendar, cilFilter, cilMagnifyingGlass } from '@coreui/icons'
import classNames from 'classnames'
import { useNavigate } from 'react-router-dom'
// const MOCK_SALESORDER = [
//   {
//     id: '1',
//     orderNumber: 'OV-001',
//     name: 'Marcos Rodrigues',
//     transportType: 'Moto',
//     status: 'CRIADA',
//     createdAt: '2024-01-15T10:30:00',
//     items: [
//       {
//         id: '1',
//         sku: 'CEL-SAM-128',
//         description: 'Papel Celulose Suzano 128g',
//         quantity: 2,
//       },
//       {
//         id: '1',
//         sku: 'CEL-SAM-240',
//         description: 'Papel Celulose Suzano 240g',
//         quantity: 1,
//       },
//     ],
//   },
//   {
//     id: '2',
//     orderNumber: 'OV-002',
//     name: 'Rosana Mendes',
//     transportType: 'Caminhão',
//     status: 'ENTREGUE',
//     createdAt: '2024-01-15T10:30:00',
//     items: [
//       {
//         id: '1',
//         sku: 'CEL-SAM-128',
//         description: 'Papel Celulose Suzano 128g',
//         quantity: 200,
//       },
//       {
//         id: '1',
//         sku: 'CEL-SAM-240',
//         description: 'Papel Celulose Suzano 240g',
//         quantity: 100,
//       },
//     ],
//   },
// ]

interface SaleOrderFormData {
  code: string
  clientId: number
  transportTypeId: number
  status: string
}

interface SaleOrderFormProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: SaleOrderFormData) => void
  initialData?: SaleOrder | null
}

const SalesOrders = () => {
  const [salesOrders, setSalesOrders] = useState<SaleOrder[]>([])
  const [success, setSuccess] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [selectedSaleOrder, setSelectedSaleOrder] = useState<SaleOrder | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [clientFilter, setClientFilter] = useState('')
  const [transportFilter, setTransportFilter] = useState('')
  const [dateFilter, setDateFilter] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    async function loadClients() {
      try {
        const data = await getSalesOrder()
        setSalesOrders(data)
      } catch (err: any) {
        setError(err.message || 'Erro ao carregar ordens de venda')
      } finally {
        setLoading(false)
      }
    }

    loadClients()
  }, [])

  const handleAddClick = () => {
    navigate('/sales-orders/create')
    // setSelectedSaleOrder(null)
    // setIsModalOpen(true)
    // setError(null)
  }

  const handleEditClick = (saleOrder: SaleOrder) => {
    navigate(`/sales-orders/${saleOrder.id}`)
  }

  const formatDate = (dateString: string) => {
    if (!dateString) return '-'
    return new Date(dateString).toLocaleDateString('pt-BR')
  }

  const formatDateInput = (dateString: string) => {
    if (!dateString) return ''
    return dateString.slice(0, 10)
  }

  const uniqueClients = useMemo(() => {
    const clients = new Map<number, string>()

    salesOrders.forEach((saleOrder) => {
      if (saleOrder.client?.id && saleOrder.client?.name) {
        clients.set(saleOrder.client.id, saleOrder.client.name)
      }
    })

    return Array.from(clients.entries()).sort(([, firstName], [, secondName]) =>
      firstName.localeCompare(secondName),
    )
  }, [salesOrders])

  const uniqueTransportTypes = useMemo(() => {
    const transportTypes = new Map<number, string>()

    salesOrders.forEach((saleOrder) => {
      if (saleOrder.transportType?.id && saleOrder.transportType?.description) {
        transportTypes.set(saleOrder.transportType.id, saleOrder.transportType.description)
      }
    })

    return Array.from(transportTypes.entries()).sort(([, firstDescription], [, secondDescription]) =>
      firstDescription.localeCompare(secondDescription),
    )
  }, [salesOrders])

  const filteredSalesOrders = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase()

    return salesOrders.filter((saleOrder) => {
      const matchesSearch =
        !normalizedSearch ||
        [
          saleOrder.code,
          saleOrder.status,
          saleOrder.client?.name,
          saleOrder.client?.document,
          saleOrder.transportType?.description,
          saleOrder.observation,
        ]
          .filter(Boolean)
          .some((field) => String(field).toLowerCase().includes(normalizedSearch))

      const matchesStatus =
        !statusFilter || saleOrder.status.toUpperCase() === statusFilter.toUpperCase()
      const matchesClient = !clientFilter || String(saleOrder.clientId) === clientFilter
      const matchesTransport =
        !transportFilter || String(saleOrder.transportTypeId) === transportFilter
      const matchesDate = !dateFilter || formatDateInput(saleOrder.createdAt) === dateFilter

      return matchesSearch && matchesStatus && matchesClient && matchesTransport && matchesDate
    })
  }, [salesOrders, searchTerm, statusFilter, clientFilter, transportFilter, dateFilter])

  const clearFilters = () => {
    setSearchTerm('')
    setStatusFilter('')
    setClientFilter('')
    setTransportFilter('')
    setDateFilter('')
  }

  const getScheduleInfo = (saleOrder: SaleOrder) => {
    const schedule = saleOrder.deliverySchedules?.[0]

    if (!schedule) {
      return {
        color: 'secondary',
        label: 'Sem agendamento',
        detail: '-',
      }
    }

    return {
      color: schedule.confirmed ? 'success' : 'warning',
      label: schedule.confirmed ? 'Confirmado' : 'Pendente',
      detail: `${formatDate(schedule.deliveryDate)} ${schedule.windowsStart.slice(
        0,
        5,
      )} - ${schedule.windowEnd.slice(0, 5)}`,
    }
  }

  return (
    <>
      <CRow className="mb-4">
        <CCol>
          <h2>Ordens de Venda</h2>
          <p className="text-medium-emphasis">Acompanhe e gerencie todas as Ordens de Venda</p>
        </CCol>
        <CCol className="text-end">
          <CButton color="primary" onClick={handleAddClick}>
            <CIcon icon={cilPlus} className="me-2" />
            Nova Ordem de Venda
          </CButton>
        </CCol>
      </CRow>
      <CRow className="mb-4">
        <CCol md={2} className="d-flex">
          <CCard className="flex-fill">
            <CCardBody>
              <small className="text-center ">Total de OVs</small>
              <h3 className="mt-4">{salesOrders.length}</h3>
            </CCardBody>
          </CCard>
        </CCol>

        <CCol md={2}>
          <CCard>
            <CCardBody>
              <small>Criadas</small>
              <h3>{salesOrders.filter((so) => so.status.toUpperCase() === 'CRIADA').length}</h3>
              <div className="fw-semibold text-truncate">
                {(
                  (salesOrders.filter((so) => so.status.toUpperCase() === 'CRIADA').length /
                    salesOrders.length) *
                  100
                ).toFixed(2)}
                % do total
              </div>
              <CProgress
                thin
                className="mt-2"
                color="secondary"
                value={
                  (salesOrders.filter((so) => so.status.toUpperCase() === 'CRIADA').length /
                    salesOrders.length) *
                  100
                }
              />
            </CCardBody>
          </CCard>
        </CCol>

        <CCol md={2}>
          <CCard>
            <CCardBody>
              <small>Planejadas</small>
              <h3>{salesOrders.filter((so) => so.status.toUpperCase() === 'PLANEJADA').length}</h3>
              <div className="fw-semibold text-truncate">
                {(
                  (salesOrders.filter((so) => so.status.toUpperCase() === 'PLANEJADA').length /
                    salesOrders.length) *
                  100
                ).toFixed(2)}
                % do total
              </div>
              <CProgress
                thin
                className="mt-2"
                color="info"
                value={
                  (salesOrders.filter((so) => so.status.toUpperCase() === 'PLANEJADA').length /
                    salesOrders.length) *
                  100
                }
              />
            </CCardBody>
          </CCard>
        </CCol>

        <CCol md={2}>
          <CCard>
            <CCardBody>
              <small>Agendadas</small>
              <h3>{salesOrders.filter((so) => so.status.toUpperCase() === 'AGENDADA').length}</h3>
              <div className="fw-semibold text-truncate">
                {(
                  (salesOrders.filter((so) => so.status.toUpperCase() === 'AGENDADA').length /
                    salesOrders.length) *
                  100
                ).toFixed(2)}
                % do total
              </div>
              <CProgress
                thin
                className="mt-2"
                color="danger"
                value={
                  (salesOrders.filter((so) => so.status.toUpperCase() === 'AGENDADA').length /
                    salesOrders.length) *
                  100
                }
              />
            </CCardBody>
          </CCard>
        </CCol>

        <CCol md={2}>
          <CCard>
            <CCardBody>
              <small>Em Transporte</small>
              <h3>
                {salesOrders.filter((so) => so.status.toUpperCase() === 'EM_TRANSPORTE').length}
              </h3>
              <div className="fw-semibold text-truncate">
                {(
                  (salesOrders.filter((so) => so.status.toUpperCase() === 'EM_TRANSPORTE').length /
                    salesOrders.length) *
                  100
                ).toFixed(2)}
                % do total
              </div>
              <CProgress
                thin
                className="mt-2"
                color="warning"
                value={
                  (salesOrders.filter((so) => so.status.toUpperCase() === 'EM_TRANSPORTE').length /
                    salesOrders.length) *
                  100
                }
              />
            </CCardBody>
          </CCard>
        </CCol>

        <CCol md={2}>
          <CCard>
            <CCardBody>
              <small>Entregues</small>
              <h3>{salesOrders.filter((so) => so.status.toUpperCase() === 'ENTREGUE').length}</h3>
              <div className="fw-semibold text-truncate">
                {(
                  (salesOrders.filter((so) => so.status.toUpperCase() === 'ENTREGUE').length /
                    salesOrders.length) *
                  100
                ).toFixed(2)}
                % do total
              </div>
              <CProgress
                thin
                className="mt-2"
                color="success"
                value={
                  (salesOrders.filter((so) => so.status.toUpperCase() === 'ENTREGUE').length /
                    salesOrders.length) *
                  100
                }
              />
            </CCardBody>
          </CCard>
        </CCol>
      </CRow>
      <CCard className="mb-4">
        <CCardBody>
          <CRow className="g-3 align-items-end">
            <CCol md={3}>
              <label className="form-label fw-semibold">Busca</label>

              <CInputGroup>
                <CFormInput
                  value={searchTerm}
                  placeholder="Buscar por número da OV, cliente..."
                  onChange={(event) => setSearchTerm(event.target.value)}
                />
                <CInputGroupText>
                  <CIcon icon={cilMagnifyingGlass} />
                </CInputGroupText>
              </CInputGroup>
            </CCol>

            <CCol md={2}>
              <label className="form-label fw-semibold">Status</label>

              <CFormSelect
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
              >
                <option value="">Todos os status</option>
                <option value="CRIADA">Criada</option>
                <option value="PLANEJADA">Planejada</option>
                <option value="AGENDADA">Agendada</option>
                <option value="EM_TRANSPORTE">Em Transporte</option>
                <option value="ENTREGUE">Entregue</option>
              </CFormSelect>
            </CCol>

            <CCol md={2}>
              <label className="form-label fw-semibold">Cliente</label>

              <CFormSelect
                value={clientFilter}
                onChange={(event) => setClientFilter(event.target.value)}
              >
                <option value="">Todos os clientes</option>
                {uniqueClients.map(([clientId, clientName]) => (
                  <option key={clientId} value={clientId}>
                    {clientName}
                  </option>
                ))}
              </CFormSelect>
            </CCol>

            <CCol md={2}>
              <label className="form-label fw-semibold">Tipo de Transporte</label>

              <CFormSelect
                value={transportFilter}
                onChange={(event) => setTransportFilter(event.target.value)}
              >
                <option value="">Todos os tipos</option>
                {uniqueTransportTypes.map(([transportTypeId, transportTypeDescription]) => (
                  <option key={transportTypeId} value={transportTypeId}>
                    {transportTypeDescription}
                  </option>
                ))}
              </CFormSelect>
            </CCol>

            <CCol md={2}>
              <label className="form-label fw-semibold">Período</label>

              <CInputGroup>
                <CInputGroupText>
                  <CIcon icon={cilCalendar} />
                </CInputGroupText>

                <CFormInput
                  type="date"
                  value={dateFilter}
                  placeholder="Selecione o período"
                  onChange={(event) => setDateFilter(event.target.value)}
                />
              </CInputGroup>
            </CCol>

            <CCol md={1} className="d-grid">
              <CButton
                color="secondary"
                variant="outline"
                className="me-2"
                onClick={clearFilters}
              >
                <text>Limpar</text>
              </CButton>
            </CCol>
          </CRow>
        </CCardBody>
      </CCard>
      <CCard>
        <CCardBody>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <strong>Ordens encontradas</strong>
            <span className="text-body-secondary">
              Exibindo {filteredSalesOrders.length} de {salesOrders.length}
            </span>
          </div>
          <CTable responsive hover>
            <CTableHead>
              <CTableRow>
                <CTableHeaderCell>Código</CTableHeaderCell>
                <CTableHeaderCell>Data do Pedido</CTableHeaderCell>
                <CTableHeaderCell>Status</CTableHeaderCell>
                <CTableHeaderCell>Agendamento</CTableHeaderCell>
                <CTableHeaderCell>Cliente</CTableHeaderCell>
                <CTableHeaderCell>Transporte</CTableHeaderCell>
                <CTableHeaderCell className="text-center">Ações</CTableHeaderCell>
              </CTableRow>
            </CTableHead>
            <CTableBody>
              {filteredSalesOrders.map((saleOrder) => {
                const scheduleInfo = getScheduleInfo(saleOrder)

                return (
                  <CTableRow key={saleOrder.id}>
                    <CTableDataCell className="fw-bold">{saleOrder.code}</CTableDataCell>
                    <CTableDataCell>{formatDate(saleOrder.createdAt)}</CTableDataCell>
                    <CTableDataCell>
                      <CBadge
                        color={
                          saleOrder.status.toLocaleUpperCase() === 'ENTREGUE'
                            ? 'success'
                            : saleOrder.status.toLocaleUpperCase() === 'CRIADA'
                              ? 'secondary'
                              : saleOrder.status.toLocaleUpperCase() === 'PLANEJADA'
                                ? 'info'
                                : saleOrder.status.toLocaleUpperCase() === 'AGENDADA'
                                  ? 'danger'
                                  : saleOrder.status.toLocaleUpperCase() === 'EM_TRANSPORTE'
                                    ? 'warning'
                                    : 'primary'
                        }
                      >
                        {saleOrder.status}
                      </CBadge>
                    </CTableDataCell>
                    <CTableDataCell>
                      <div className="d-flex flex-column gap-1">
                        <CBadge color={scheduleInfo.color}>{scheduleInfo.label}</CBadge>
                        <small className="text-body-secondary">{scheduleInfo.detail}</small>
                      </div>
                    </CTableDataCell>
                    <CTableDataCell>{saleOrder.client.name}</CTableDataCell>
                    <CTableDataCell>{saleOrder.transportType.description}</CTableDataCell>
                    <CTableDataCell className="text-center">
                      <CButton
                        color="primary"
                        variant="outline"
                        size="sm"
                        className="me-2"
                        onClick={() => handleEditClick(saleOrder)}
                      >
                        <text>Detalhes</text>
                      </CButton>
                      <CButton
                        color="primary"
                        variant="outline"
                        size="sm"
                        className="me-2"
                        onClick={() => navigate(`/sales-orders/update/${saleOrder.id}`)}
                      >
                        <text>Atualizar Status</text>
                      </CButton>
                    </CTableDataCell>
                  </CTableRow>
                )
              })}

              {!loading && filteredSalesOrders.length === 0 && (
                <CTableRow>
                  <CTableDataCell colSpan={8} className="text-center text-body-secondary py-4">
                    Nenhuma ordem de venda encontrada com os filtros selecionados.
                  </CTableDataCell>
                </CTableRow>
              )}
            </CTableBody>
          </CTable>
        </CCardBody>
      </CCard>

      {/* <SaleOrderForm
        isOpen={isModalOpen}
        onClose={handleModalClose}
        onSubmit={handleFormSubmit}
        initialData={selectedSaleOrder}
      /> */}
    </>
  )
}

export default SalesOrders
