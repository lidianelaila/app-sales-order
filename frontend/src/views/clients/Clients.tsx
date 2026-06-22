import { useEffect, useState } from 'react'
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
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilPencil, cilPlus } from '@coreui/icons'
import {
  getClients,
  createClient,
  type CreateClientDTO,
  updateClient,
} from '../../services/client.service'
import type { Client } from '../../types/client'

interface ClientFormData {
  name: string
  document: string
  status: string
}

interface ClientFormProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: ClientFormData) => void
  initialData?: Client | null
}
const ClientForm = ({ isOpen, onClose, onSubmit, initialData = null }: ClientFormProps) => {
  const [formData, setFormData] = useState<ClientFormData>({
    name: initialData?.name ?? '',
    document: initialData?.document ?? '',
    status: initialData?.status ?? 'ATIVO',
  })
  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name,
        document: initialData.document,
        status: initialData.status,
      })
    } else {
      setFormData({
        name: '',
        document: '',
        status: 'ATIVO',
      })
    }
  }, [initialData])

  const [errors, setErrors] = useState<{
    code?: string
    name?: string
    document?: string
  }>({})

  // const validateForm = () => {
  //   const newErrors = {}
  //   if (!formData.code.trim()) newErrors.code = 'Código é obrigatório'
  //   if (!formData.name.trim()) newErrors.name = 'Nome é obrigatório'
  //   if (!formData.document.trim()) newErrors.document = 'Documento é obrigatório'
  //   setErrors(newErrors)
  //   return Object.keys(newErrors).length === 0
  // }

  const handleSubmit = (e: any) => {
    e.preventDefault()

    // if (validateForm()) {
    onSubmit(formData)
    // }
  }

  return (
    <CModal visible={isOpen} onClose={onClose} size="lg">
      <CModalHeader closeButton>
        <div className="h5">{initialData ? 'Editar Cliente' : 'Novo Cliente'}</div>
      </CModalHeader>
      <CModalBody>
        <CForm onSubmit={handleSubmit}>
          {initialData && (
            <div className="mb-3">
              <label className="form-label">Código</label>
              <CFormInput
                type="text"
                value={initialData.code}
                disabled={!!initialData}
              />
            </div>
          )}
          <div className="mb-3">
            <label className="form-label">Nome</label>
            <CFormInput
              type="text"
              placeholder="Nome do cliente"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              // isInvalid={!!errors.name}
            />
            {errors.name && <div className="invalid-feedback d-block">{errors.name}</div>}
          </div>
          <div className="mb-3">
            <label className="form-label">Documento (CNPJ/CPF)</label>
            <CFormInput
              type="text"
              value={formData.document}
              onChange={(e) => setFormData({ ...formData, document: e.target.value })}
            />
            {errors.document && <div className="invalid-feedback d-block">{errors.document}</div>}
          </div>
          <div className="mb-3">
            <label className="form-label">Status</label>
            <CFormSelect
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            >
              <option value="ATIVO">ATIVO</option>
              <option value="INATIVO">INATIVO</option>
            </CFormSelect>
          </div>
        </CForm>
      </CModalBody>
      <CModalFooter>
        <CButton color="secondary" onClick={onClose}>
          Cancelar
        </CButton>
        <CButton color="primary" onClick={handleSubmit}>
          {initialData ? 'Atualizar' : 'Criar'} Cliente
        </CButton>
      </CModalFooter>
    </CModal>
  )
}

const Clients = () => {
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(true)

  const [success, setSuccess] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedClient, setSelectedClient] = useState<Client | null>(null)

  useEffect(() => {
    async function loadClients() {
      try {
        const data = await getClients()
        setClients(data)
      } catch (err: any) {
        setError(err.message || 'Erro ao carregar clientes')
      } finally {
        setLoading(false)
      }
    }

    loadClients()
  }, [])

  const handleAddClick = () => {
    setSelectedClient(null)
    setIsModalOpen(true)
    // setError('null')
  }

  const handleEditClick = (client: Client) => {
    setSelectedClient(client)
    setIsModalOpen(true)
    // setError(null)
  }

  const handleModalClose = () => {
    setIsModalOpen(false)
    setSelectedClient(null)
  }

  const handleFormSubmit = async (formData: CreateClientDTO) => {
    try {
      console.log(selectedClient)
      let newClient: Client
      if (selectedClient != null) {
        newClient = await updateClient(selectedClient.id, formData)
        setClients((prev) =>
          prev.map((client) => (client.id === newClient.id ? { ...client, ...newClient } : client)),
        )
        setSuccess('Cliente atualizado com sucesso!')
      } else {
        newClient = await createClient(formData)
        setClients((prev) => [newClient, ...prev])
        setSuccess('Cliente criado com sucesso!')
      }

      setError(null)

      handleModalClose()

      setTimeout(() => setSuccess(null), 3000)
    } catch (err) {
      setError('Erro ao criar cliente')
    }
  }

  const formatDate = (dateString: string) => {
    if (!dateString) return '-'
    return new Date(dateString).toLocaleDateString('pt-BR')
  }

  return (
    <>
      <CRow className="mb-4">
        <CCol>
          <h2>Clientes</h2>
          <p className="text-medium-emphasis">Gerenciamento de clientes</p>
        </CCol>
        <CCol className="text-end">
          <CButton color="primary" onClick={handleAddClick}>
            <CIcon icon={cilPlus} className="me-2" />
            Novo Cliente
          </CButton>
        </CCol>
      </CRow>

      {success && (
        <CAlert color="success" className="mb-4" dismissible onClose={() => setSuccess(null)}>
          {success}
        </CAlert>
      )}
      {error && (
        <CAlert color="danger" className="mb-4" dismissible>
          {/* onClose={() => setError(null)}> */}
          {/* {error} */}
        </CAlert>
      )}

      <CCard>
        <CCardHeader>Lista de Clientes</CCardHeader>
        <CCardBody>
          <CTable responsive hover>
            <CTableHead>
              <CTableRow>
                <CTableHeaderCell>Código</CTableHeaderCell>
                <CTableHeaderCell>Nome</CTableHeaderCell>
                <CTableHeaderCell>Documento</CTableHeaderCell>
                <CTableHeaderCell>Status</CTableHeaderCell>
                <CTableHeaderCell>Data Criação</CTableHeaderCell>
                <CTableHeaderCell className="text-center">Ações</CTableHeaderCell>
              </CTableRow>
            </CTableHead>
            <CTableBody>
              {clients.map((client: Client) => (
                <CTableRow key={client.id}>
                  <CTableDataCell className="fw-bold">{client.code}</CTableDataCell>
                  <CTableDataCell>{client.name}</CTableDataCell>
                  <CTableDataCell>{client.document}</CTableDataCell>
                  <CTableDataCell>
                    <CBadge color={client.status === 'ATIVO' ? 'success' : 'danger'}>
                      {client.status}
                    </CBadge>
                  </CTableDataCell>
                  <CTableDataCell>{formatDate(client.createdAt)}</CTableDataCell>
                  <CTableDataCell className="text-center">
                    <CButton
                      color="primary"
                      variant="outline"
                      size="sm"
                      className="me-2"
                      onClick={() => handleEditClick(client)}
                    >
                      <CIcon icon={cilPencil} />
                    </CButton>
                  </CTableDataCell>
                </CTableRow>
              ))}
            </CTableBody>
          </CTable>
        </CCardBody>
      </CCard>

      <ClientForm
        isOpen={isModalOpen}
        onClose={handleModalClose}
        onSubmit={handleFormSubmit}
        initialData={selectedClient}
      />
    </>
  )
}

export default Clients
