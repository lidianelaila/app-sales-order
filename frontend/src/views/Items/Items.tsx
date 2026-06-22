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
  getItems,
  createItem,
  type CreateItemDTO,
  updateItem,
} from '../../services/item.service'
import type { Item } from '../../types/item'

interface ItemFormData {
  sku: string
  description: string
  unit: string
  status: string
}

interface ItemFormProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: ItemFormData) => void
  initialData?: Item | null
}
const ItemForm = ({ isOpen, onClose, onSubmit, initialData = null }: ItemFormProps) => {
  const [formData, setFormData] = useState<ItemFormData>({
    sku: initialData?.sku ?? '',
    description: initialData?.description ?? '',
    unit: initialData?.unit ?? '',
    status: initialData?.status ?? 'DISPONÍVEL',
  })
  useEffect(() => {
    if (initialData) {
      setFormData({
        sku: initialData.sku,
        description: initialData.description,
        unit: initialData.unit,
        status: initialData.status
      })
    } else {
      setFormData({
        sku: '',
        description: '',
        unit: '',
        status: 'DISPONÍVEL',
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
        <div className="h5">{initialData ? 'Editar Item' : 'Novo Item'}</div>
      </CModalHeader>
      <CModalBody>
        <CForm onSubmit={handleSubmit}>
          
            <div className="mb-3">
              <label className="form-label">SKU</label>
              <CFormInput
                type="text"
                value={formData.sku}
                onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                disabled={!!initialData}
              />
            </div>
          <div className="mb-3">
            <label className="form-label">Nome</label>
            <CFormInput
              type="text"
              placeholder="Nome do item"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              // isInvalid={!!errors.description}
            />
            {/* {errors.description && <div className="invalid-feedback d-block">{errors.name}</div>} */}
          </div>
          <div className="mb-3">
            <label className="form-label">Unidade</label>
            <CFormInput
              type="text"
              placeholder="Unidade do item"
              value={formData.unit}
              onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
              // isInvalid={!!errors.unit}
            />
            {errors.document && <div className="invalid-feedback d-block">{errors.document}</div>}
          </div>
          <div className="mb-3">
            <label className="form-label">Status</label>
            <CFormSelect
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            >
              <option value="DISPONÍVEL">DISPONÍVEL</option>
              <option value="INDISPONÍVEL">INDISPONÍVEL</option>
            </CFormSelect>
          </div>
        </CForm>
      </CModalBody>
      <CModalFooter>
        <CButton color="secondary" onClick={onClose}>
          Cancelar
        </CButton>
        <CButton color="primary" onClick={handleSubmit}>
          {initialData ? 'Atualizar' : 'Criar'} Item
        </CButton>
      </CModalFooter>
    </CModal>
  )
}

const Items = () => {
  const [items, setItems] = useState<Item[]>([])
  const [loading, setLoading] = useState(true)

  const [success, setSuccess] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedItem, setSelectedItem] = useState<Item | null>(null)

  useEffect(() => {
    async function loadItems() {
      try {
        const data = await getItems()
        setItems(data)
      } catch (err: any) {
        setError(err.message || 'Erro ao carregar items')
      } finally {
        setLoading(false)
      }
    }

    loadItems()
  }, [])

  const handleAddClick = () => {
    setSelectedItem(null)
    setIsModalOpen(true)
    // setError('null')
  }

  const handleEditClick = (item: Item) => {
    setSelectedItem(item)
    setIsModalOpen(true)
    // setError(null)
  }

  const handleModalClose = () => {
    setIsModalOpen(false)
    setSelectedItem(null)
  }

  const handleFormSubmit = async (formData: CreateItemDTO) => {
    try {
      console.log(selectedItem)
      let newItem: Item
      if (selectedItem != null) {
        newItem = await updateItem(selectedItem.id, formData)
        setItems((prev) =>
          prev.map((item) => (item.id === newItem.id ? { ...item, ...newItem } : item)),
        )
        setSuccess('Item atualizado com sucesso!')
      } else {
        newItem = await createItem(formData)
        setItems((prev) => [newItem, ...prev])
        setSuccess('Item criado com sucesso!')
      }

      setError(null)

      handleModalClose()

      setTimeout(() => setSuccess(null), 3000)
    } catch (err) {
      setError('Erro ao criar item')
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
          <h2>Items</h2>
          <p className="text-medium-emphasis">Gerenciamento de itens</p>
        </CCol>
        <CCol className="text-end">
          <CButton color="primary" onClick={handleAddClick}>
            <CIcon icon={cilPlus} className="me-2" />
            Novo Item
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
        <CCardHeader>Lista de Itens</CCardHeader>
        <CCardBody>
          <CTable responsive hover>
            <CTableHead>
              <CTableRow>
                <CTableHeaderCell>SKU</CTableHeaderCell>
                <CTableHeaderCell>Produto</CTableHeaderCell>
                <CTableHeaderCell>Quantidade</CTableHeaderCell>
                <CTableHeaderCell>Status</CTableHeaderCell>
                <CTableHeaderCell className="text-center">Ações</CTableHeaderCell>
              </CTableRow>
            </CTableHead>
            <CTableBody>
              {items.map((item: Item) => (
                <CTableRow key={item.id}>
                  <CTableDataCell className="fw-bold">{item.sku}</CTableDataCell>
                  <CTableDataCell>{item.description}</CTableDataCell>
                  <CTableDataCell>{item.unit}</CTableDataCell>
                  <CTableDataCell>
                    <CBadge color={item.status === 'DISPONÍVEL' ? 'success' : 'danger'}>
                      {item.status}
                    </CBadge>
                  </CTableDataCell>
                  <CTableDataCell className="text-center">
                    <CButton
                      color="primary"
                      variant="outline"
                      size="sm"
                      className="me-2"
                      onClick={() => handleEditClick(item)}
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

      <ItemForm
        isOpen={isModalOpen}
        onClose={handleModalClose}
        onSubmit={handleFormSubmit}
        initialData={selectedItem}
      />
    </>
  )
}

export default Items
