import {
  CAlert,
  CBadge,
  CButton,
  CCard,
  CCardBody,
  CCol,
  CFormInput,
  CFormLabel,
  CFormSelect,
  CFormTextarea,
  CModal,
  CModalBody,
  CModalFooter,
  CModalHeader,
  CModalTitle,
  CRow,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilCalendar, cilClock, cilInfo, cilTruck, cilUser } from '@coreui/icons'
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  createDeliverySchedule,
  deleteDeliverySchedule,
  getDeliverySchedulesBySalesOrder,
  updateDeliverySchedule,
} from '../../services/deliveryschedule.service'
import { getSalesOrderById, updateSaleOrderStatus } from '../../services/saleorder.service'
import type { SaleOrder } from '../../types/saleorder'
import type { DeliverySchedule } from '../../types/deliveryschedule'

type SalesOrderStatus = 'CRIADA' | 'PLANEJADA' | 'AGENDADA' | 'EM_TRANSPORTE' | 'ENTREGUE'

const allowedTransitions: Record<SalesOrderStatus, SalesOrderStatus[]> = {
  CRIADA: ['PLANEJADA'],
  PLANEJADA: ['AGENDADA'],
  AGENDADA: ['EM_TRANSPORTE'],
  EM_TRANSPORTE: ['ENTREGUE'],
  ENTREGUE: [],
}

const normalizeStatus = (status?: string): SalesOrderStatus => {
  const normalized = status?.toUpperCase() as SalesOrderStatus | undefined

  return normalized && allowedTransitions[normalized] ? normalized : 'CRIADA'
}

export default function SalesOrdersUpdate() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [salesOrder, setSalesOrder] = useState<SaleOrder>()
  const [currentStatus, setCurrentStatus] = useState<SalesOrderStatus>('CRIADA')
  const [selectedStatus, setSelectedStatus] = useState<SalesOrderStatus | ''>('')
  const [scheduleSaleOrder, setScheduleSalesOrder] = useState<DeliverySchedule | null>(null)
  const [deliveryDate, setDeliveryDate] = useState('')
  const [windowsStart, setWindowsStart] = useState('')
  const [windowEnd, setWindowEnd] = useState('')
  const [scheduleConfirmed, setScheduleConfirmed] = useState(true)
  const [observations, setObservations] = useState('')
  const [success, setSuccess] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [successSchedule, setSuccessSchedule] = useState<string | null>(null)
  const [errorSchedule, setErrorSchedule] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [savingSchedule, setSavingSchedule] = useState(false)
  const [cancelScheduleModalOpen, setCancelScheduleModalOpen] = useState(false)

  useEffect(() => {
    loadSalesOrder(Number(id))
    loadSalesOrderSchedule(Number(id))
  }, [id])

  const loadSalesOrder = async (salesOrderId: number) => {
    const data = await getSalesOrderById(salesOrderId)
    const normalizedStatus = normalizeStatus(data.status)

    setSalesOrder(data)
    setCurrentStatus(normalizedStatus)
    setSelectedStatus(allowedTransitions[normalizedStatus][0] ?? '')
  }

  const loadSalesOrderSchedule = async (salesOrderId: number) => {
    try {
      const data = await getDeliverySchedulesBySalesOrder(salesOrderId)
      const schedule = data[0] ?? null

      setScheduleSalesOrder(schedule)

      if (schedule) {
        setDeliveryDate(schedule.deliveryDate)
        setWindowsStart(schedule.windowsStart.slice(0, 5))
        setWindowEnd(schedule.windowEnd.slice(0, 5))
        setScheduleConfirmed(schedule.confirmed)
      }
    } catch {
      setScheduleSalesOrder(null)
    }
  }

  const shouldCreateSchedule = currentStatus === 'PLANEJADA' && selectedStatus === 'AGENDADA'
  const canEditSchedule = currentStatus === 'AGENDADA' && !!scheduleSaleOrder

  const formatDate = (dateString?: string) => {
    if (!dateString) return '-'

    return new Date(dateString).toLocaleDateString('pt-BR')
  }

  const formatSchedule = () => {
    if (!scheduleSaleOrder) return 'Sem agendamento'

    return `${formatDate(scheduleSaleOrder.deliveryDate)} ${scheduleSaleOrder.windowsStart.slice(
      0,
      5,
    )} - ${scheduleSaleOrder.windowEnd.slice(0, 5)}`
  }

  const getStatusColor = (status: string | undefined) => {
    return status === 'ENTREGUE'
      ? 'success'
      : status === 'CRIADA'
        ? 'secondary'
        : status === 'PLANEJADA'
          ? 'info'
          : status === 'AGENDADA'
            ? 'danger'
            : status === 'EM_TRANSPORTE'
              ? 'warning'
              : 'primary'
  }

  const getMessage = (status: string | undefined) => {
    return status === 'ENTREGUE'
      ? 'A ordem de venda foi entregue.'
      : status === 'CRIADA'
        ? 'A ordem de venda foi criada e esta aguardando planejamento.'
        : status === 'PLANEJADA'
          ? 'A ordem de venda foi planejada e esta em preparação.'
          : status === 'AGENDADA'
            ? 'A ordem de venda foi agendada para entrega.'
            : status === 'EM_TRANSPORTE'
              ? 'A ordem de venda esta em transporte.'
              : 'Status nao identificado.'
  }

  const getMessageNextStatus = (status: string | undefined) => {
    return status === 'PLANEJADA'
      ? 'Atualize para esse status apenas quando os itens ja estiverem preparados.'
      : status === 'AGENDADA'
        ? 'Informe a data e a janela de atendimento para criar o agendamento.'
        : status === 'EM_TRANSPORTE'
          ? 'Atualize para esse status quando o veiculo sair para realizar a entrega.'
          : status === 'ENTREGUE'
            ? 'Atualize para esse status quando a entrega for concluida.'
            : 'Nenhuma transição disponivel.'
  }

  const handleSubmit = async () => {
    if (!salesOrder || !selectedStatus) return

    try {
      setSaving(true)
      setSuccess(null)
      setError(null)

      if (shouldCreateSchedule) {
        if (!deliveryDate || !windowsStart || !windowEnd) {
          throw new Error('Informe a data e a janela de atendimento do agendamento.')
        }

        if (windowsStart >= windowEnd) {
          throw new Error('O horario inicial da janela deve ser menor que o horario final.')
        }

        await createDeliverySchedule({
          salesOrderId: String(salesOrder.id),
          deliveryDate,
          windowsStart,
          windowEnd,
          confirmed: scheduleConfirmed,
        })

        await loadSalesOrderSchedule(salesOrder.id)
      }

      const updatedSaleOrder = await updateSaleOrderStatus(salesOrder.id, selectedStatus)
      const normalizedStatus = normalizeStatus(updatedSaleOrder.status)

      setSalesOrder(updatedSaleOrder)
      setCurrentStatus(normalizedStatus)
      setSelectedStatus(allowedTransitions[normalizedStatus][0] ?? '')
      setObservations('')
      setSuccess('Status atualizado com sucesso.')
    } catch (err: any) {
      setError(err.message || 'Erro ao atualizar status da ordem de venda')
    } finally {
      setSaving(false)
    }
  }

  const handleUpdateSchedule = async () => {
    if (!scheduleSaleOrder) return

    try {
      setSavingSchedule(true)
      setSuccessSchedule(null)
      setErrorSchedule(null)

      if (!deliveryDate || !windowsStart || !windowEnd) {
        throw new Error('Informe a data e a janela de atendimento do agendamento.')
      }

      if (windowsStart >= windowEnd) {
        throw new Error('O horario inicial da janela deve ser menor que o horario final.')
      }

      const updatedSchedule = await updateDeliverySchedule(scheduleSaleOrder.id, {
        deliveryDate,
        windowsStart,
        windowEnd,
        confirmed: scheduleConfirmed,
      })

      setScheduleSalesOrder(updatedSchedule)
      setSuccessSchedule('Agendamento atualizado com sucesso.')
    } catch (err: any) {
      setErrorSchedule(err.message || 'Erro ao atualizar agendamento')
    } finally {
      setSavingSchedule(false)
    }
  }


  const handleCancelSchedule = async () => {
    if (!scheduleSaleOrder || !salesOrder) return

    try {
      setSavingSchedule(true)
      setSuccessSchedule(null)
      setErrorSchedule(null)

      await deleteDeliverySchedule(scheduleSaleOrder.id)
      const updatedSaleOrder = await updateSaleOrderStatus(salesOrder.id, 'PLANEJADA')
      const normalizedStatus = normalizeStatus(updatedSaleOrder.status)

      setSalesOrder(updatedSaleOrder)
      setCurrentStatus(normalizedStatus)
      setSelectedStatus(allowedTransitions[normalizedStatus][0] ?? '')
      setScheduleSalesOrder(null)
      setCancelScheduleModalOpen(false)
      setSuccessSchedule('Agendamento cancelado com sucesso.')
    } catch (err: any) {
      setErrorSchedule(err.message || 'Erro ao cancelar agendamento')
    } finally {
      setSavingSchedule(false)
    }
  }

  return (
    <>
      <div className="mb-4">
        <h2 className="fw-bold">Atualizar Status da Ordem</h2>

        <p className="text-body-secondary">
          Atualize o status da ordem de venda conforme a etapa atual do processo.
        </p>
      </div>

      <CCard className="mb-4">
        <CCardBody>
          <div className="d-flex justify-content-between gap-3">
            <div className="flex-grow-1">
              <div className="d-flex align-items-center gap-3 mb-4">
                <h3 className="mb-0">{salesOrder?.code}</h3>
              </div>

              <CRow className="g-3">
                <CCol md={3}>
                  <div className="d-flex gap-2">
                    <CIcon icon={cilUser} />

                    <div>
                      <small className="text-body-secondary">Cliente</small>
                      <div>{salesOrder?.client?.name}</div>
                    </div>
                  </div>
                </CCol>

                <CCol md={3}>
                  <div className="d-flex gap-2">
                    <CIcon icon={cilTruck} />

                    <div>
                      <small className="text-body-secondary">Transporte</small>
                      <div>{salesOrder?.transportType?.description}</div>
                    </div>
                  </div>
                </CCol>

                <CCol md={3}>
                  <div>
                    <small className="text-body-secondary">Data da Ordem</small>
                    <div>{formatDate(salesOrder?.createdAt)}</div>
                  </div>
                </CCol>

                <CCol md={3}>
                  <div className="d-flex gap-2">
                    <CIcon icon={cilClock} />

                    <div>
                      <small className="text-body-secondary">Agendamento</small>
                      <div>{formatSchedule()}</div>
                    </div>
                  </div>
                </CCol>
              </CRow>
            </div>

            <div>
              <CButton color="light" onClick={() => navigate(`/sales-orders/${salesOrder?.id}`)}>
                Ver detalhes da OV
              </CButton>
            </div>
          </div>
        </CCardBody>
      </CCard>

      {scheduleSaleOrder && !scheduleSaleOrder?.confirmed && (
        <CAlert color="danger">
          Esta ordem de venda está pendente de confirmação de agendamento!
        </CAlert>
      )}
      <CRow>
        <CCol lg={4}>
          <CCard className="mb-3">
            <CCardBody>
              <h5>Status Atual</h5>
              <CBadge color={getStatusColor(currentStatus)} className="mb-3">
                {currentStatus}
              </CBadge>

              <p>{getMessage(currentStatus)}</p>

              {canEditSchedule && (
                <div className="border-top pt-3 mt-3">
                  <div className="d-flex align-items-center gap-2 mb-3">
                    <CIcon icon={cilCalendar} className="text-primary" />
                    <strong>Alterar Agendamento</strong>
                  </div>

                  {successSchedule && <CAlert color="success">{successSchedule}</CAlert>}
                  {errorSchedule && <CAlert color="danger">{errorSchedule}</CAlert>}
                  <div className="mb-3">
                    <CFormLabel>Data da Entrega *</CFormLabel>
                    <CFormInput
                      type="date"
                      value={deliveryDate}
                      onChange={(event) => setDeliveryDate(event.target.value)}
                    />
                  </div>

                  <CRow className="g-2">
                    <CCol md={6}>
                      <CFormLabel>Inicio *</CFormLabel>
                      <CFormInput
                        type="time"
                        value={windowsStart}
                        onChange={(event) => setWindowsStart(event.target.value)}
                      />
                    </CCol>

                    <CCol md={6}>
                      <CFormLabel>Fim *</CFormLabel>
                      <CFormInput
                        type="time"
                        value={windowEnd}
                        onChange={(event) => setWindowEnd(event.target.value)}
                      />
                    </CCol>
                  </CRow>

                  <div className="mt-3">
                    <CFormLabel>Status do Agendamento</CFormLabel>
                    <CFormSelect
                      value={scheduleConfirmed ? 'true' : 'false'}
                      onChange={(event) => setScheduleConfirmed(event.target.value === 'true')}
                    >
                      <option value="true">Confirmado</option>
                      <option value="false">Pendente</option>
                    </CFormSelect>
                  </div>

                  <div className="d-grid mt-3">
                    <CButton
                      color="primary"
                      disabled={savingSchedule}
                      onClick={handleUpdateSchedule}
                    >
                      {savingSchedule ? 'Salvando...' : 'Salvar Agendamento'}
                    </CButton>
                  </div>

                  <div className="d-grid gap-2 mt-2">
                    <CButton
                      color="danger"
                      variant="outline"
                      disabled={savingSchedule}
                      onClick={() => setCancelScheduleModalOpen(true)}
                    >
                      Cancelar Agendamento
                    </CButton>
                  </div>
                </div>
              )}
            </CCardBody>
          </CCard>

          <CCard>
            <CCardBody>
              <div className="d-flex gap-2 mb-3">
                <CIcon icon={cilInfo} />
                <strong>Próximo Status Sugerido</strong>
              </div>

              <h6 className="text-primary">{selectedStatus || '-'}</h6>

              <p className="mb-0">{getMessageNextStatus(selectedStatus)}</p>
            </CCardBody>
          </CCard>
        </CCol>

        <CCol lg={8}>
          <CCard>
            <CCardBody>
              <h5 className="mb-4">Atualizar Status</h5>

              {success && <CAlert color="success">{success}</CAlert>}
              {error && <CAlert color="danger">{error}</CAlert>}

              <div className="mb-3">
                <CFormLabel>Novo Status</CFormLabel>
                <CFormSelect
                  value={selectedStatus}
                  disabled={allowedTransitions[currentStatus].length === 0}
                  onChange={(event) => setSelectedStatus(event.target.value as SalesOrderStatus)}
                >
                  {allowedTransitions[currentStatus].length === 0 ? (
                    <option value="">Nenhuma transição disponivel</option>
                  ) : (
                    allowedTransitions[currentStatus].map((status) => (
                      <option key={status} value={status}>
                        {status.replace('_', ' ')}
                      </option>
                    ))
                  )}
                </CFormSelect>
              </div>

              {shouldCreateSchedule && (
                <CCard className="mb-4 border-primary">
                  <CCardBody>
                    <div className="d-flex align-items-center gap-2 mb-3">
                      <CIcon icon={cilCalendar} className="text-primary" />
                      <h6 className="mb-0">Dados do Agendamento</h6>
                    </div>

                    <CRow className="g-3">
                      <CCol md={4}>
                        <CFormLabel>Data da Entrega *</CFormLabel>
                        <CFormInput
                          type="date"
                          value={deliveryDate}
                          onChange={(event) => setDeliveryDate(event.target.value)}
                        />
                      </CCol>

                      <CCol md={4}>
                        <CFormLabel>Inicio da Janela *</CFormLabel>
                        <CFormInput
                          type="time"
                          value={windowsStart}
                          onChange={(event) => setWindowsStart(event.target.value)}
                        />
                      </CCol>

                      <CCol md={4}>
                        <CFormLabel>Fim da Janela *</CFormLabel>
                        <CFormInput
                          type="time"
                          value={windowEnd}
                          onChange={(event) => setWindowEnd(event.target.value)}
                        />
                      </CCol>

                      <CCol md={4}>
                        <CFormLabel>Status do Agendamento</CFormLabel>
                        <CFormSelect
                          value={scheduleConfirmed ? 'true' : 'false'}
                          onChange={(event) => setScheduleConfirmed(event.target.value === 'true')}
                        >
                          <option value="false">Pendente</option>
                          <option value="true">Confirmado</option>
                        </CFormSelect>
                      </CCol>
                    </CRow>
                  </CCardBody>
                </CCard>
              )}

              <CRow className="mb-4">
                <CCol md={6}>
                  <CFormLabel>Data/Hora da Atualização</CFormLabel>
                  <CFormInput
                    type="datetime-local"
                    value={new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
                      .toISOString()
                      .slice(0, 16)}
                    disabled
                  />
                </CCol>

                <CCol md={6}>
                  <CFormLabel>Atualizado por</CFormLabel>
                  <CFormInput value="Ana Beatriz" disabled />
                </CCol>
              </CRow>

              <div className="alert alert-info">
                Ao confirmar, o histórico da movimentação sera registrado na auditoria.
              </div>

              <div className="d-flex justify-content-end gap-2">
                <CButton
                  color="secondary"
                  variant="outline"
                  onClick={() => navigate('/sales-orders')}
                >
                  Cancelar
                </CButton>

                <CButton
                  color="primary"
                  disabled={saving || !selectedStatus}
                  onClick={handleSubmit}
                >
                  {saving ? 'Salvando...' : 'Confirmar Atualização'}
                </CButton>
              </div>
            </CCardBody>
          </CCard>
        </CCol>
      </CRow>

      <CModal visible={cancelScheduleModalOpen} onClose={() => setCancelScheduleModalOpen(false)}>
        <CModalHeader>
          <CModalTitle>Cancelar agendamento</CModalTitle>
        </CModalHeader>
        <CModalBody>
          <p className="mb-0">
            Tem certeza que deseja cancelar este agendamento? O status da ordem de venda voltara
            para PLANEJADA.
          </p>
        </CModalBody>
        <CModalFooter>
          <CButton
            color="secondary"
            variant="outline"
            disabled={savingSchedule}
            onClick={() => setCancelScheduleModalOpen(false)}
          >
            Manter agendamento
          </CButton>
          <CButton color="danger" disabled={savingSchedule} onClick={handleCancelSchedule}>
            {savingSchedule ? 'Cancelando...' : 'Confirmar cancelamento'}
          </CButton>
        </CModalFooter>
      </CModal>
    </>
  )
}
