import React, { useEffect, useId, useMemo, useRef, useState } from 'react'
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
  CNav,
  CNavItem,
  CNavLink,
  CFormCheck,
  CFormTextarea,
  CListGroup,
  CListGroupItem,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilPencil, cilPlus } from '@coreui/icons'
import type { SaleOrder } from '../../types/saleorder'
import {
  createSaleOrder,
  updateSaleOrder,
  type CreateSaleOrderDTO,
} from '../../services/saleorder.service'
import { cilCalendar, cilFilter, cilMagnifyingGlass } from '@coreui/icons'
import classNames from 'classnames'
import './SalesOrderCreate.scss'
import { useNavigate } from 'react-router-dom'
import { getClients } from '../../services/client.service'
import type { Client } from '../../types/client'
import { getTransportTypesByClient } from '../../services/transporttypes.service'
import type { TransportType } from '../../types/transporttype'
import type { Item } from '@coreui/react/dist/esm/components/table/types'
import { getItems } from '../../services/item.service'

// ===== STEPPER UI =====
const Stepper = ({ step, steps }: any) => (
  <CNav variant="tabs" className="mb-4">
    {steps.map((s: any) => (
      <CNavItem key={s.id}>
        <CNavLink
          className={classNames({
            active: step === s.id,
            done: step > s.id,
          })}
        >
          <span className="step-number">{s.id}</span>
          <span className="ms-2">{s.label}</span>
        </CNavLink>
      </CNavItem>
    ))}
  </CNav>
)

// ===== STEP 1 =====
const Step1 = ({
  form,
  search,
  setSearch,
  selectedClient,
  setSelectedClient,
  filteredClients,
  searchTransport,
  setSearchTransport,
  selectedTransport,
  setSelectedTransport,
  filteredTransports,
  handleChange,
  errors,
}: any) => (
  <CCard>
    <CCardBody>
      <h5>Informações Gerais</h5>

      <CRow className="mt-3">
        <CCol md={6}>
          <label>Cliente *</label>
          <div style={{ position: 'relative' }}>
            <CFormInput
              placeholder="Digite nome ou CPF/CNPJ"
              value={selectedClient ? selectedClient.name : search}
              onChange={(e) => {
                setSelectedClient(null)
                setSelectedTransport(null)
                setSearch(e.target.value)
                setSearchTransport('')
                handleChange('client', '')
                handleChange('transportType', '')
              }}
            />

            {filteredClients.length > 0 && !selectedClient && (
              <CListGroup
                style={{
                  position: 'absolute',
                  zIndex: 999,
                  width: '100%',
                  maxHeight: 200,
                  overflowY: 'auto',
                }}
              >
                {filteredClients.map((client: any) => (
                  <CListGroupItem
                    key={client.id}
                    style={{ cursor: 'pointer' }}
                    onClick={() => {
                      setSelectedClient(client)
                      setSearch('')
                      setSelectedTransport(null)
                      setSearchTransport('')
                      handleChange('client', client.id)
                      handleChange('transportType', '')
                    }}
                  >
                    <strong>{client.name}</strong>
                    <div style={{ fontSize: 12 }}>{client.document}</div>
                  </CListGroupItem>
                ))}
              </CListGroup>
            )}
          </div>
          {errors.client && <small className="text-danger">{errors.client}</small>}
        </CCol>

        <CCol md={6}>
          <label>Data da Ordem *</label>
          <CFormInput
            type="date"
            value={form.orderDate}
            onChange={(e) => handleChange('orderDate', e.target.value)}
            invalid={!!errors.orderDate}
          />
          {errors.orderDate && <small className="text-danger">{errors.orderDate}</small>}
        </CCol>
      </CRow>

      <CRow className="mt-3">
        <CCol md={6}>
          <label>Transporte *</label>
          <div style={{ position: 'relative' }}>
            <CFormInput
              disabled={!selectedClient}
              placeholder={
                selectedClient
                  ? 'Escolha o tipo de transporte'
                  : 'Selecione um cliente primeiro'
              }
              value={selectedTransport ? selectedTransport.description : searchTransport}
              onChange={(e) => {
                setSelectedTransport(null)
                setSearchTransport(e.target.value)
                handleChange('transportType', '')
              }}
            />

            {filteredTransports.length > 0 && !selectedTransport && (
              <CListGroup
                style={{
                  position: 'absolute',
                  zIndex: 999,
                  width: '100%',
                  maxHeight: 200,
                  overflowY: 'auto',
                }}
              >
                {filteredTransports.map((transport: any) => (
                  <CListGroupItem
                    key={transport.id}
                    style={{ cursor: 'pointer' }}
                    onClick={() => {
                      setSelectedTransport(transport)
                      setSearchTransport('')
                      handleChange('transportType', transport.id)
                    }}
                  >
                    <strong>{transport.description}</strong>
                  </CListGroupItem>
                ))}
              </CListGroup>
            )}
          </div>
          {errors.transportType && <small className="text-danger">{errors.transportType}</small>}
        </CCol>
        <CCol md={6}>
          <label>Observações</label>
          <CFormTextarea
            value={form.observation}
            onChange={(e) => handleChange('observation', e.target.value)}
          />
        </CCol>
      </CRow>
    </CCardBody>
  </CCard>
)

const Step2 = ({
  items,
  setItems,
  searchItems,
  setSearchItems,
  selectedItem,
  setSelectedItem,
  filteredItems,
  quantity,
  setQuantity,
  handleAddItem,
}: any) => (
  <CCard>
    <CCardBody>
      <h5>Itens da Ordem</h5>

      {/* FORM LINHA ÚNICA */}
      <CRow className="align-items-end mt-3">
        <CCol md={6}>
          <label>Item</label>

          <div style={{ position: 'relative' }}>
            <CFormInput
              placeholder="Digite SKU ou descrição"
              value={selectedItem ? selectedItem.description : searchItems}
              onChange={(e) => {
                setSelectedItem(null)
                setSearchItems(e.target.value)
              }}
            />

            {filteredItems.length > 0 && !selectedItem && (
              <CListGroup
                style={{
                  position: 'absolute',
                  zIndex: 999,
                  width: '100%',
                  maxHeight: 200,
                  overflowY: 'auto',
                }}
              >
                {filteredItems.map((item: any) => (
                  <CListGroupItem
                    key={item.id}
                    style={{ cursor: 'pointer' }}
                    onClick={() => {
                      setSelectedItem(item)
                      setSearchItems('')
                    }}
                  >
                    <strong>{item.description}</strong>
                    <div style={{ fontSize: 12 }}>{item.sku}</div>
                  </CListGroupItem>
                ))}
              </CListGroup>
            )}
          </div>
        </CCol>

        <CCol md={3}>
          <label>Quantidade</label>
          <CFormInput
            type="number"
            min={1}
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value))}
          />
        </CCol>

        <CCol md={3}>
          <CButton color="primary" className="w-100" onClick={handleAddItem}>
            Adicionar
          </CButton>
        </CCol>
      </CRow>

      {/* TABELA DE ITENS */}
      <CTable className="mt-4" hover>
        <CTableHead>
          <CTableRow>
            <CTableHeaderCell>SKU</CTableHeaderCell>
            <CTableHeaderCell>Descrição</CTableHeaderCell>
            <CTableHeaderCell>Quantidade</CTableHeaderCell>
            <CTableHeaderCell>Ações</CTableHeaderCell>
          </CTableRow>
        </CTableHead>

        <CTableBody>
          {items.map((item: any, index: number) => (
            <CTableRow key={index}>
              <CTableDataCell>{item.sku}</CTableDataCell>
              <CTableDataCell>{item.description}</CTableDataCell>
              <CTableDataCell>{item.quantity}</CTableDataCell>
              <CTableDataCell>
                <CButton
                  color="danger"
                  size="sm"
                  onClick={() => setItems(items.filter((_: any, i: any) => i !== index))}
                >
                  Remover
                </CButton>
              </CTableDataCell>
            </CTableRow>
          ))}
        </CTableBody>
      </CTable>
    </CCardBody>
  </CCard>
)

const Step3 = ({ form, selectedClient, selectedTransport, items }: any) => (
  <CCard>
    <CCardBody>
      <h5>Revisão da Ordem de Venda</h5>

      {/* ===================== DADOS GERAIS ===================== */}
      <CCard className="mt-3">
        <CCardBody>
          <h6>Dados Gerais</h6>

          <CRow className="mt-2">
            <CCol md={6}>
              <strong>Cliente:</strong>
              <div>{selectedClient ? selectedClient.name : '-'}</div>
            </CCol>

            <CCol md={6}>
              <strong>Documento:</strong>
              <div>{selectedClient ? selectedClient.document : '-'}</div>
            </CCol>
          </CRow>

          <CRow className="mt-3">
            <CCol md={6}>
              <strong>Data da Ordem:</strong>
              <div>{form.orderDate || '-'}</div>
            </CCol>

            <CCol md={6}>
              <strong>Tipo de Transporte:</strong>
              <div>{selectedTransport ? selectedTransport.description : '-'}</div>
            </CCol>
          </CRow>

          <CRow className="mt-3">
            <CCol md={6}>
              <strong>Observações:</strong>
              <div>{form.observation || '-'}</div>
            </CCol>
          </CRow>
        </CCardBody>
      </CCard>

      {/* ===================== ITENS ===================== */}
      <CCard className="mt-4">
        <CCardBody>
          <h6>Itens da Ordem</h6>

          <CTable hover className="mt-2">
            <CTableHead>
              <CTableRow>
                <CTableHeaderCell>SKU</CTableHeaderCell>
                <CTableHeaderCell>Descrição</CTableHeaderCell>
                <CTableHeaderCell>Quantidade</CTableHeaderCell>
              </CTableRow>
            </CTableHead>

            <CTableBody>
              {items.length === 0 ? (
                <CTableRow>
                  <CTableDataCell colSpan={3} className="text-center">
                    Nenhum item adicionado
                  </CTableDataCell>
                </CTableRow>
              ) : (
                items.map((item: any, index: number) => (
                  <CTableRow key={index}>
                    <CTableDataCell>{item.sku}</CTableDataCell>
                    <CTableDataCell>{item.description}</CTableDataCell>
                    <CTableDataCell>{item.quantity}</CTableDataCell>
                  </CTableRow>
                ))
              )}
            </CTableBody>
          </CTable>
        </CCardBody>
      </CCard>
    </CCardBody>
  </CCard>
)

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

const SalesOrdersCreate = () => {
  const [salesOrders, setSalesOrders] = useState<SaleOrder[]>([])

  const [success, setSuccess] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedSaleOrder, setSelectedSaleOrder] = useState<SaleOrder | null>(null)
  const navigate = useNavigate()

  const [search, setSearch] = useState('')
  const [clients, setClients] = useState<Client[]>([])
  const [selectedClient, setSelectedClient] = useState<Client | null>(null)

  const [transportTypes, setTransportTypes] = useState<TransportType[]>([])
  const [searchTransport, setSearchTransport] = useState('')
  const [selectedTransport, setSelectedTransport] = useState<TransportType | null>(null)

  const [searchItems, setSearchItems] = useState('')
  const [itemsComplete, setItemsComplete] = useState<Item[]>([])
  // const [searchItems, setSearchItems] = useState('')

  const [items, setItems] = useState<Item[]>([])
  const [selectedItem, setSelectedItem] = useState<Item | null>(null)
  const [quantity, setQuantity] = useState<number>(1)

  const handleAddItem = () => {
    if (!selectedItem || quantity <= 0) return

    const newItem = {
      id: selectedItem.id,
      description: selectedItem.description,
      sku: selectedItem.sku,
      quantity,
    }

    setItems((prev) => [...prev, newItem])

    // reset form
    setSelectedItem(null)
    setSearchItems('')
    setQuantity(1)
  }

  const filteredClients = useMemo(() => {
    if (!search) return []

    return clients.filter(
      (c) => c.name.toLowerCase().includes(search.toLowerCase()) || c.document.includes(search),
    )
  }, [search])

  useEffect(() => {
    async function loadClients() {
      try {
        const data = await getClients()
        setClients(data)
      } catch (err: any) {
        setError(err.message || 'Erro ao carregar clientes')
      } finally {
      }
    }

    loadClients()
  }, [])

  const filteredTransports = useMemo(() => {
    if (!selectedClient) return []
    if (!searchTransport) return transportTypes

    return transportTypes.filter((t) =>
      t.description.toLowerCase().includes(searchTransport.toLowerCase()),
    )
  }, [searchTransport, selectedClient, transportTypes])
  useEffect(() => {
    async function loadTransportTypes() {
      if (!selectedClient) {
        setTransportTypes([])
        return
      }

      try {
        const data = await getTransportTypesByClient(selectedClient.id)
        setTransportTypes(data)
      } catch (err: any) {
        setError(err.message || 'Erro ao carregar tipos de transporte')
      }
    }

    loadTransportTypes()
  }, [selectedClient])

  const filteredItems = useMemo(() => {
    if (!searchItems) return []

    return itemsComplete.filter(
      (item) =>
        item.description.toLowerCase().includes(searchItems.toLowerCase()) ||
        item.sku.includes(searchItems),
    )
  }, [searchItems])

  useEffect(() => {
    async function loadItems() {
      try {
        const data = await getItems()
        setItemsComplete(data)
      } catch (err: any) {
        setError(err.message || 'Erro ao carregar items')
      }
    }

    loadItems()
  }, [])

  const handleSendSaleOrder = async () => {
    try {
      const saleOrderAux = {
        clientId: selectedClient?.id || 0,
        transportTypeId: selectedTransport?.id || 0,
        status: 'Criada',
        observation: form.observation.trim(),
        items: items.map((i) => ({ itemId: i.id, quantity: i.quantity })),
      }
      await createSaleOrder(saleOrderAux)

      setSuccess('Ordem criado com sucesso!')

      setError(null)

      nextStep()

      setTimeout(() => {
        setSuccess(null)
        navigate('/sales-orders')
      }, 1500)
    } catch (err) {
      setError('Erro ao criar cliente')
    }
  }

  const steps = [
    { id: 1, label: 'Informações Gerais' },
    { id: 2, label: 'Itens da Ordem' },
    { id: 3, label: 'Revisão' },
  ]

  const [step, setStep] = useState(1)

  // ===== STEP 1 STATE =====
  const [form, setForm] = useState({
    client: '',
    transportType: '',
    orderDate: '',
    deliveryAtGate: true,
    observation: '',
    deliveryObservation: '',
  })

  const [errors, setErrors] = useState<any>({})

  // ===== VALIDATION STEP 1 =====
  const validateStep1 = () => {
    const newErrors: any = {}

    if (!form.client) newErrors.client = 'Cliente é obrigatório'
    if (!form.transportType) newErrors.transportType = 'Tipo de transporte é obrigatório'
    if (!form.orderDate) newErrors.orderDate = 'Data da ordem é obrigatória'

    setErrors(newErrors)

    return Object.keys(newErrors).length === 0
  }

  // ===== NAVIGATION =====
  const nextStep = () => {
    if (step === 1) {
      const isValid = validateStep1()
      if (!isValid) return
    }
    setStep((s) => s + 1)
  }

  const prevStep = () => setStep((s) => s - 1)

  const handleChange = (field: string, value: any) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  // ===== STEP CONTENT SWITCH =====
  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <Step1
            form={form}
            handleChange={handleChange}
            errors={errors}
            search={search}
            setSearch={setSearch}
            selectedClient={selectedClient}
            setSelectedClient={setSelectedClient}
            filteredClients={filteredClients}
            searchTransport={searchTransport}
            setSearchTransport={setSearchTransport}
            selectedTransport={selectedTransport}
            setSelectedTransport={setSelectedTransport}
            filteredTransports={filteredTransports}
          />
        )
      case 2:
        return (
          <Step2
            items={items}
            setItems={setItems}
            searchItems={searchItems}
            setSearchItems={setSearchItems}
            selectedItem={selectedItem}
            setSelectedItem={setSelectedItem}
            filteredItems={filteredItems}
            quantity={quantity}
            setQuantity={setQuantity}
            handleAddItem={handleAddItem}
          />
        )
      case 3:
        return (
          <Step3
            form={form}
            selectedClient={selectedClient}
            selectedTransport={selectedTransport}
            items={items}
          />
        )
      case 4:
        return (
          <CRow className="mb-2">
            <CCol>
              {success && <CAlert color="success">{success}</CAlert>}

              {error && <CAlert color="danger">{error}</CAlert>}
            </CCol>
          </CRow>
        )
      default:
        return null
    }
  }
  const handleAddClick = () => {
    setSelectedSaleOrder(null)
    setIsModalOpen(true)
    setError(null)
  }

  const handleCancelClick = () => {
    navigate('/sales-orders')
  }

  const handleEditClick = (saleOrder: SaleOrder) => {
    setSelectedSaleOrder(saleOrder)
    setIsModalOpen(true)
    setError(null)
  }

  const handleModalClose = () => {
    setIsModalOpen(false)
    setSelectedSaleOrder(null)
  }

  const formatDate = (dateString: string) => {
    if (!dateString) return '-'
    return new Date(dateString).toLocaleDateString('pt-BR')
  }

  return (
    <>
      <Stepper step={step} steps={steps} />
      {renderStep()}

      {/* NAVIGATION BUTTONS */}
      <div className="d-flex justify-content-between mt-4">
        {step == 1 && (
          <CButton color="secondary" onClick={() => navigate('/sales-orders')}>
            Cancelar
          </CButton>
        )}
        {step > 1 && step < 4 && (
          <CButton color="secondary" onClick={prevStep}>
            Voltar
          </CButton>
        )}
        {step < 3 && (
          <CButton color="primary" onClick={nextStep}>
            Próximo
          </CButton>
        )}
        {step == 3 && (
          <CButton color="primary" onClick={handleSendSaleOrder}>
            Confirmar e Criar Ordem
          </CButton>
        )}
      </div>
    </>
  )
}

export default SalesOrdersCreate
