import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { storageService } from '../services/storage.service'
import { formatCurrency } from '../utils/calculateTotals'

const QuotesList = () => {
  const navigate = useNavigate()
  const [quotes, setQuotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filteredQuotes, setFilteredQuotes] = useState([])

  useEffect(() => {
    loadQuotes()
  }, [])

  useEffect(() => {
    const filtered = quotes.filter(quote =>
      quote.info?.cliente?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      quote.info?.numero?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      quote.info?.vendedor?.toLowerCase().includes(searchTerm.toLowerCase())
    )
    setFilteredQuotes(filtered)
  }, [searchTerm, quotes])

  const loadQuotes = () => {
    try {
      const savedQuotes = storageService.getQuotes()
      setQuotes(savedQuotes)
      setFilteredQuotes(savedQuotes)
    } catch (error) {
      console.error('Error al cargar cotizaciones:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteQuote = (id) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar esta cotización?')) {
      try {
        const success = storageService.deleteQuote(id)
        if (success) {
          loadQuotes()
          alert('Cotización eliminada exitosamente')
        }
      } catch (error) {
        alert('Error al eliminar la cotización: ' + error.message)
      }
    }
  }

  const handleViewQuote = (quote) => {
    // Podrías implementar una vista detallada aquí
    alert(`Viendo cotización: ${quote.info?.numero || 'Sin número'}`)
  }

  const handleEditQuote = (quote) => {
    // Implementar la edición de cotizaciones
    navigate('/crear-cotizacion', { state: { editQuote: quote } })
  }

  const handleExportAll = () => {
    if (quotes.length === 0) {
      alert('No hay cotizaciones para exportar')
      return
    }
    
    const dataStr = JSON.stringify(quotes, null, 2)
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr)
    
    const exportFileDefaultName = `cotizaciones_backup_${new Date().toISOString().split('T')[0]}.json`
    
    const linkElement = document.createElement('a')
    linkElement.setAttribute('href', dataUri)
    linkElement.setAttribute('download', exportFileDefaultName)
    linkElement.click()
  }

  const handleImport = (event) => {
    const file = event.target.files[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const importedQuotes = JSON.parse(e.target.result)
        // Aquí podrías implementar validación de datos
        localStorage.setItem('cotizaciones', JSON.stringify(importedQuotes))
        loadQuotes()
        alert('Cotizaciones importadas exitosamente')
      } catch (error) {
        alert('Error al importar el archivo: ' + error.message)
      }
    }
    reader.readAsText(file)
  }

  const clearAllQuotes = () => {
    if (window.confirm('¿Estás seguro de que quieres eliminar TODAS las cotizaciones? Esta acción no se puede deshacer.')) {
      try {
        storageService.clearAll()
        setQuotes([])
        setFilteredQuotes([])
        alert('Todas las cotizaciones han sido eliminadas')
      } catch (error) {
        alert('Error al eliminar las cotizaciones: ' + error.message)
      }
    }
  }

  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString)
      return date.toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    } catch {
      return 'Fecha no disponible'
    }
  }

  if (loading) {
    return (
      <div className="container text-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Cargando...</span>
        </div>
        <p className="mt-3">Cargando cotizaciones...</p>
      </div>
    )
  }

  return (
    <div className="container">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="text-primary">
          <i className="bi bi-folder2-open me-2"></i>
          Cotizaciones Guardadas
        </h1>
        <button 
          className="btn btn-outline-primary"
          onClick={() => navigate('/crear-cotizacion')}
        >
          <i className="bi bi-plus-circle me-2"></i>
          Nueva Cotización
        </button>
      </div>

      {/* Controles */}
      <div className="card shadow mb-4">
        <div className="card-body">
          <div className="row g-3">
            <div className="col-md-6">
              <div className="input-group">
                <span className="input-group-text">
                  <i className="bi bi-search"></i>
                </span>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Buscar por cliente, número o vendedor..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <div className="col-md-6">
              <div className="d-flex gap-2">
                <button
                  className="btn btn-outline-success"
                  onClick={handleExportAll}
                  disabled={quotes.length === 0}
                >
                  <i className="bi bi-download me-2"></i>
                  Exportar Todo
                </button>
                <label className="btn btn-outline-info mb-0">
                  <i className="bi bi-upload me-2"></i>
                  Importar
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleImport}
                    style={{ display: 'none' }}
                  />
                </label>
                <button
                  className="btn btn-outline-danger"
                  onClick={clearAllQuotes}
                  disabled={quotes.length === 0}
                >
                  <i className="bi bi-trash me-2"></i>
                  Limpiar Todo
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Estadísticas */}
      <div className="row mb-4">
        <div className="col-md-3">
          <div className="card bg-primary text-white">
            <div className="card-body text-center">
              <h6 className="card-title">Total Cotizaciones</h6>
              <h2 className="mb-0">{quotes.length}</h2>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card bg-success text-white">
            <div className="card-body text-center">
              <h6 className="card-title">Valor Total</h6>
              <h5 className="mb-0">
                {formatCurrency(quotes.reduce((sum, q) => sum + (q.totals?.total || 0), 0))}
              </h5>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card bg-info text-white">
            <div className="card-body text-center">
              <h6 className="card-title">Última Cotización</h6>
              <h6 className="mb-0">
                {quotes.length > 0 ? formatDate(quotes[quotes.length - 1].fechaCreacion) : 'N/A'}
              </h6>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card bg-warning text-dark">
            <div className="card-body text-center">
              <h6 className="card-title">Productos Totales</h6>
              <h2 className="mb-0">
                {quotes.reduce((sum, q) => sum + (q.products?.length || 0), 0)}
              </h2>
            </div>
          </div>
        </div>
      </div>

      {/* Lista de cotizaciones */}
      <div className="card shadow">
        <div className="card-header bg-secondary text-white">
          <h5 className="mb-0">
            <i className="bi bi-list-ul me-2"></i>
            Lista de Cotizaciones ({filteredQuotes.length})
          </h5>
        </div>
        <div className="card-body">
          {filteredQuotes.length === 0 ? (
            <div className="text-center py-5">
              <i className="bi bi-inbox display-1 text-muted"></i>
              <h4 className="mt-3 text-muted">
                {searchTerm ? 'No se encontraron resultados' : 'No hay cotizaciones guardadas'}
              </h4>
              <p className="text-muted">
                {!searchTerm && 'Comienza creando tu primera cotización'}
              </p>
              {!searchTerm && (
                <button 
                  className="btn btn-primary mt-3"
                  onClick={() => navigate('/crear-cotizacion')}
                >
                  <i className="bi bi-plus-circle me-2"></i>
                  Crear Primera Cotización
                </button>
              )}
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover">
                <thead>
                  <tr>
                    <th>Número</th>
                    <th>Cliente</th>
                    <th>Productos</th>
                    <th>Total</th>
                    <th>Fecha</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredQuotes.map((quote) => (
                    <tr key={quote.id} className="quote-card">
                      <td>
                        <strong>{quote.info?.numero || 'N/A'}</strong>
                      </td>
                      <td>{quote.info?.cliente || 'Sin cliente'}</td>
                      <td>
                        <span className="badge bg-info">
                          {quote.products?.length || 0} productos
                        </span>
                      </td>
                      <td>
                        <strong>{formatCurrency(quote.totals?.total || 0)}</strong>
                      </td>
                      <td>{formatDate(quote.fechaCreacion)}</td>
                      <td>
                        <div className="btn-group btn-group-sm">
                          <button
                            className="btn btn-outline-primary"
                            onClick={() => handleViewQuote(quote)}
                            title="Ver"
                          >
                            <i className="bi bi-eye"></i>
                          </button>
                          <button
                            className="btn btn-outline-success"
                            onClick={() => handleEditQuote(quote)}
                            title="Editar"
                          >
                            <i className="bi bi-pencil"></i>
                          </button>
                          <button
                            className="btn btn-outline-danger"
                            onClick={() => handleDeleteQuote(quote.id)}
                            title="Eliminar"
                          >
                            <i className="bi bi-trash"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default QuotesList