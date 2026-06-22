import React, { useEffect, useState } from 'react'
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
  createTransportType,
  getTransportTypes,
  updateTransportType,
  type CreateTransportTypeDTO,
} from '../../services/transporttypes.service'
import type { TransportType } from '../../types/transporttype'

interface TransportTypeFormData {
  description: string
  status: string
}

interface TransportTypeFormProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: TransportTypeFormData) => void
  initialData?: TransportType | null
}

const TransportTypeForm = ({
  isOpen,
  onClose,
  onSubmit,
  initialData = null,
}: TransportTypeFormProps) => {
  const [formData, setFormData] = useState<TransportTypeFormData>({
    description: initialData?.description ?? '',
    status: initialData?.status ?? 'ATIVO',
  })

  useEffect(() => {
    if (initialData) {
      setFormData({
        description: initialData.description,
        status: initialData.status,
      })
    } else {
      setFormData({
        description: '',
        status: 'ATIVO',
      })
    }
  }, [initialData])
  const [errors, setErrors] = useState({})

  // const validateForm = () => {
  //   const newErrors = {}
  //   if (!formData.code.trim()) newErrors.code = 'Código é obrigatório'
  //   if (!formData.description.trim()) newErrors.description = 'Descrição é obrigatória'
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
        <div className="h5">
          {initialData ? 'Editar Tipo de Transporte' : 'Novo Tipo de Transporte'}
        </div>
      </CModalHeader>
      <CModalBody>
        <CForm onSubmit={handleSubmit}>
          {initialData && (
            <div className="mb-3">
              <label className="form-label">Código</label>
              <CFormInput type="text" value={initialData.code} disabled={!!initialData} />
            </div>
          )}
          <div className="mb-3">
            <label className="form-label">Descrição</label>
            <CFormInput
              type="text"
              placeholder="Transporte"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              // isInvalid={!!errors.description}
            />
            {/* {errors.description && (
              <div className="invalid-feedback d-block">{errors.description}</div>
            )} */}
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
          {initialData ? 'Atualizar' : 'Criar'} Tipo de Transporte
        </CButton>
      </CModalFooter>
    </CModal>
  )
}

const TransportTypes = () => {
  const [transportTypes, setTransportTypes] = useState<TransportType[]>([])
  const [success, setSuccess] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedTransportType, setSelectedTransportType] = useState<TransportType | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadTransportTypes() {
      try {
        const data = await getTransportTypes()
        setTransportTypes(data)
      } catch (err: any) {
        setError(err.message || 'Erro ao carregar tipos de transporte')
      } finally {
        setLoading(false)
      }
    }

    loadTransportTypes()
  }, [])

  const handleAddClick = () => {
    setSelectedTransportType(null)
    setIsModalOpen(true)
    setError(null)
  }

  const handleEditClick = (transporttype: TransportType) => {
    setSelectedTransportType(transporttype)
    setIsModalOpen(true)
    setError(null)
  }

  const handleModalClose = () => {
    setIsModalOpen(false)
    setSelectedTransportType(null)
  }

  const handleFormSubmit = async (formData: CreateTransportTypeDTO) => {
    try {
      let newTransportType: TransportType
      if (selectedTransportType != null) {
        newTransportType = await updateTransportType(selectedTransportType.id, formData)
        setTransportTypes((prev) =>
          prev.map((transportType) =>
            transportType.id === newTransportType.id
              ? { ...transportType, ...newTransportType }
              : transportType,
          ),
        )
        setSuccess('Tipo de Transporte atualizado com sucesso!')
      } else {
        newTransportType = await createTransportType(formData)
        setTransportTypes((prev) => [newTransportType, ...prev])
        setSuccess('Tipo de Transporte criado com sucesso!')
      }

      setError(null)

      handleModalClose()

      setTimeout(() => setSuccess(null), 3000)
    } catch (err) {
      setError('Erro ao criar tipo de transporte')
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
          <h2>Tipos de Transportes</h2>
          <p className="text-medium-emphasis">Gerenciamento de tipos de transporte</p>
        </CCol>
        <CCol className="text-end">
          <CButton color="primary" onClick={handleAddClick}>
            <CIcon icon={cilPlus} className="me-2" />
            Novo Tipo de Transporte
          </CButton>
        </CCol>
      </CRow>

      {success && (
        <CAlert color="success" className="mb-4" dismissible onClose={() => setSuccess(null)}>
          {success}
        </CAlert>
      )}
      {error && (
        <CAlert color="danger" className="mb-4" dismissible onClose={() => setError(null)}>
          {error}
        </CAlert>
      )}

      <CCard>
        <CCardHeader>Lista de Tipos de Transportes</CCardHeader>
        <CCardBody>
          <CTable responsive hover>
            <CTableHead>
              <CTableRow>
                <CTableHeaderCell>Código</CTableHeaderCell>
                <CTableHeaderCell>Descrição</CTableHeaderCell>
                <CTableHeaderCell>Status</CTableHeaderCell>
                <CTableHeaderCell>Data Criação</CTableHeaderCell>
                <CTableHeaderCell className="text-center">Ações</CTableHeaderCell>
              </CTableRow>
            </CTableHead>
            <CTableBody>
              {transportTypes.map((transportType) => (
                <CTableRow key={transportType.id}>
                  <CTableDataCell className="fw-bold">{transportType.code}</CTableDataCell>
                  <CTableDataCell>{transportType.description}</CTableDataCell>
                  <CTableDataCell>
                    <CBadge color={transportType.status === 'ATIVO' ? 'success' : 'danger'}>
                      {transportType.status}
                    </CBadge>
                  </CTableDataCell>
                  <CTableDataCell>{formatDate(transportType.createdAt)}</CTableDataCell>
                  <CTableDataCell className="text-center">
                    <CButton
                      color="primary"
                      variant="outline"
                      size="sm"
                      className="me-2"
                      onClick={() => handleEditClick(transportType)}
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

      <TransportTypeForm
        isOpen={isModalOpen}
        onClose={handleModalClose}
        onSubmit={handleFormSubmit}
        initialData={selectedTransportType}
      />
    </>
  )
}

export default TransportTypes
