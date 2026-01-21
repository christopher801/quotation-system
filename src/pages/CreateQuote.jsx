import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import QuoteForm from '../components/QuoteForm'
import QuoteTable from '../components/QuoteTable'
import Totals from '../components/Totals'
import PDFButton from '../components/PDFButton'
import { calculateTotals } from '../utils/calculateTotals'
import { storageService } from '../services/storage.service'

const CreateQuote = () => {
  const navigate = useNavigate()
  
  const [products, setProducts] = useState([])
  const [currentProduct, setCurrentProduct] = useState({
    descripcion: '',
    cantidad: 1,
    precio: 0
  })
  const [quoteInfo, setQuoteInfo] = useState({
    cliente: '',
    vendedor: '',
    numero: `COT-${Date.now().toString().slice(-6)}`,
    notas: ''
  })
  
  const { subtotal, tax, total } = calculateTotals(products)

  // Cargar datos guardados al iniciar
  useEffect(() => {
    const savedQuote = localStorage.getItem('currentQuote')
    const savedInfo = localStorage.getItem('quoteInfo')
    
    if (savedQuote) {
      setProducts(JSON.parse(savedQuote))
    }
    
    if (savedInfo) {
      setQuoteInfo(JSON.parse(savedInfo))
    }
  }, [])

  // Guardar automáticamente al cambiar
  useEffect(() => {
    localStorage.setItem('currentQuote', JSON.stringify(products))
  }, [products])

  useEffect(() => {
    localStorage.setItem('quoteInfo', JSON.stringify(quoteInfo))
  }, [quoteInfo])

  const handleAddProduct = (product) => {
    setProducts([...products, product])
  }

  const handleUpdateProduct = (updatedProduct) => {
    setProducts(products.map(p => 
      p.id === updatedProduct.id ? updatedProduct : p
    ))
  }

  const handleRemoveProduct = (productId) => {
    setProducts(products.filter(p => p.id !== productId))
  }

  const handleEditProduct = (product) => {
    setCurrentProduct(product)
  }

  const handleSaveQuote = () => {
    if (products.length === 0) {
      alert('Agrega al menos un producto para guardar la cotización')
      return
    }

    try {
      const quoteToSave = {
        info: quoteInfo,
        products: products,
        totals: { subtotal, tax, total },
        fecha: new Date().toLocaleDateString('es-ES'),
        timestamp: new Date().toISOString()
      }

      storageService.saveQuote(quoteToSave)
      
      // Limpiar formulario
      setProducts([])
      setCurrentProduct({ descripcion: '', cantidad: 1, precio: 0 })
      setQuoteInfo({
        cliente: '',
        vendedor: '',
        numero: `COT-${Date.now().toString().slice(-6)}`,
        notas: ''
      })
      
      localStorage.removeItem('currentQuote')
      localStorage.removeItem('quoteInfo')
      
      alert('Cotización guardada exitosamente!')
      navigate('/cotizaciones')
    } catch (error) {
      alert('Error al guardar la cotización: ' + error.message)
    }
  }

  const clearAll = () => {
    if (window.confirm('¿Estás seguro de que quieres limpiar toda la cotización actual?')) {
      setProducts([])
      setCurrentProduct({ descripcion: '', cantidad: 1, precio: 0 })
      setQuoteInfo({
        cliente: '',
        vendedor: '',
        numero: `COT-${Date.now().toString().slice(-6)}`,
        notas: ''
      })
      
      localStorage.removeItem('currentQuote')
      localStorage.removeItem('quoteInfo')
    }
  }

  return (
    <div className="container">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="text-primary">
          <i className="bi bi-plus-circle me-2"></i>
          Nueva Cotización
        </h1>
        <div className="btn-group">
          <button 
            className="btn btn-outline-secondary" 
            onClick={() => navigate('/cotizaciones')}
          >
            <i className="bi bi-arrow-left me-2"></i>
            Volver
          </button>
          <button 
            className="btn btn-outline-danger" 
            onClick={clearAll}
          >
            <i className="bi bi-trash me-2"></i>
            Limpiar Todo
          </button>
        </div>
      </div>

      {/* Información de la cotización */}
      <div className="card shadow mb-4">
        <div className="card-header bg-info text-white">
          <h5 className="mb-0">
            <i className="bi bi-info-circle me-2"></i>
            Información de la Cotización
          </h5>
        </div>
        <div className="card-body">
          <div className="row g-3">
            <div className="col-md-3">
              <label className="form-label">Número de Cotización</label>
              <input
                type="text"
                className="form-control"
                value={quoteInfo.numero}
                onChange={(e) => setQuoteInfo({...quoteInfo, numero: e.target.value})}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">Cliente</label>
              <input
                type="text"
                className="form-control"
                placeholder="Nombre del cliente"
                value={quoteInfo.cliente}
                onChange={(e) => setQuoteInfo({...quoteInfo, cliente: e.target.value})}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">Vendedor/Responsable</label>
              <input
                type="text"
                className="form-control"
                placeholder="Nombre del vendedor"
                value={quoteInfo.vendedor}
                onChange={(e) => setQuoteInfo({...quoteInfo, vendedor: e.target.value})}
              />
            </div>
            <div className="col-md-12">
              <label className="form-label">Notas Adicionales</label>
              <textarea
                className="form-control"
                rows="2"
                placeholder="Información adicional de la cotización..."
                value={quoteInfo.notas}
                onChange={(e) => setQuoteInfo({...quoteInfo, notas: e.target.value})}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Formulario para agregar productos */}
      <QuoteForm
        onAddProduct={handleAddProduct}
        onUpdateProduct={handleUpdateProduct}
        onRemoveProduct={handleRemoveProduct}
        products={products}
        currentProduct={currentProduct}
        setCurrentProduct={setCurrentProduct}
      />

      {/* Tabla de productos */}
      <div className="card shadow mb-4">
        <div className="card-header bg-secondary text-white">
          <h5 className="mb-0">
            <i className="bi bi-table me-2"></i>
            Detalle de Productos
          </h5>
        </div>
        <div className="card-body">
          <QuoteTable
            products={products}
            onEditProduct={handleEditProduct}
            onRemoveProduct={handleRemoveProduct}
          />
        </div>
      </div>

      {/* Totales */}
      <div className="row mb-4">
        <div className="col-lg-8">
          <Totals subtotal={subtotal} tax={tax} total={total} />
        </div>
        <div className="col-lg-4">
          <div className="card shadow h-100">
            <div className="card-header bg-warning text-dark">
              <h5 className="mb-0">
                <i className="bi bi-lightning-charge me-2"></i>
                Acciones Rápidas
              </h5>
            </div>
            <div className="card-body d-flex flex-column justify-content-center">
              <div className="d-grid gap-3">
                <PDFButton
                  products={products}
                  subtotal={subtotal}
                  tax={tax}
                  total={total}
                  quoteInfo={quoteInfo}
                  onBeforeGenerate={() => console.log('Generando PDF...')}
                  onAfterGenerate={() => console.log('PDF generado!')}
                />
                
                <button
                  className="btn btn-success btn-lg d-flex align-items-center justify-content-center"
                  onClick={handleSaveQuote}
                  disabled={products.length === 0}
                >
                  <i className="bi bi-save me-2"></i>
                  Guardar Cotización
                </button>
                
                <button
                  className="btn btn-outline-secondary"
                  onClick={clearAll}
                >
                  <i className="bi bi-x-circle me-2"></i>
                  Cancelar y Limpiar
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Estadísticas */}
      {products.length > 0 && (
        <div className="row">
          <div className="col-12">
            <div className="alert alert-success">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <i className="bi bi-check-circle-fill me-2"></i>
                  <strong>Resumen:</strong> {products.length} productos | {subtotal.toFixed(2)} MXN Subtotal | {total.toFixed(2)} MXN Total
                </div>
                <div>
                  <span className="badge bg-primary">
                    {new Date().toLocaleDateString('es-ES')}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default CreateQuote