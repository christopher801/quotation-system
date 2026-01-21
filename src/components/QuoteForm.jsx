import { useState } from 'react'

const QuoteForm = ({ 
  onAddProduct, 
  onUpdateProduct, 
  onRemoveProduct, 
  products,
  currentProduct,
  setCurrentProduct 
}) => {
  const [errors, setErrors] = useState({})

  const validateForm = () => {
    const newErrors = {}
    
    if (!currentProduct.descripcion || currentProduct.descripcion.trim() === '') {
      newErrors.descripcion = 'La descripción es requerida'
    }
    
    if (!currentProduct.cantidad || currentProduct.cantidad <= 0) {
      newErrors.cantidad = 'La cantidad debe ser mayor a 0'
    }
    
    if (!currentProduct.precio || currentProduct.precio < 0) {
      newErrors.precio = 'El precio no puede ser negativo'
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleAddProduct = () => {
    if (!validateForm()) return

    if (currentProduct.id) {
      onUpdateProduct(currentProduct)
    } else {
      const productWithId = {
        ...currentProduct,
        id: Date.now().toString() // ID único simple
      }
      onAddProduct(productWithId)
    }
    
    setCurrentProduct({
      descripcion: '',
      cantidad: 1,
      precio: 0
    })
    setErrors({})
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleAddProduct()
    }
  }

  return (
    <div className="card shadow mb-4">
      <div className="card-header bg-primary text-white">
        <h5 className="mb-0">
          <i className="bi bi-cart-plus me-2"></i>
          Agregar Producto
        </h5>
      </div>
      <div className="card-body">
        <div className="row g-3">
          <div className="col-md-5">
            <label className="form-label">Descripción del Producto *</label>
            <input
              type="text"
              className={`form-control ${errors.descripcion ? 'is-invalid' : ''}`}
              placeholder="Ingrese la descripción del producto"
              value={currentProduct.descripcion}
              onChange={(e) => setCurrentProduct({...currentProduct, descripcion: e.target.value})}
              onKeyPress={handleKeyPress}
            />
            {errors.descripcion && (
              <div className="invalid-feedback">{errors.descripcion}</div>
            )}
          </div>
          
          <div className="col-md-3">
            <label className="form-label">Cantidad *</label>
            <input
              type="number"
              min="1"
              step="1"
              className={`form-control ${errors.cantidad ? 'is-invalid' : ''}`}
              value={currentProduct.cantidad}
              onChange={(e) => setCurrentProduct({...currentProduct, cantidad: parseInt(e.target.value) || 0})}
              onKeyPress={handleKeyPress}
            />
            {errors.cantidad && (
              <div className="invalid-feedback">{errors.cantidad}</div>
            )}
          </div>
          
          <div className="col-md-3">
            <label className="form-label">Precio Unitario ($) *</label>
            <input
              type="number"
              min="0"
              step="0.01"
              className={`form-control ${errors.precio ? 'is-invalid' : ''}`}
              value={currentProduct.precio}
              onChange={(e) => setCurrentProduct({...currentProduct, precio: parseFloat(e.target.value) || 0})}
              onKeyPress={handleKeyPress}
            />
            {errors.precio && (
              <div className="invalid-feedback">{errors.precio}</div>
            )}
          </div>
          
          <div className="col-md-1 d-flex align-items-end">
            <button
              className="btn btn-primary w-100"
              onClick={handleAddProduct}
              title={currentProduct.id ? "Actualizar Producto" : "Agregar Producto"}
            >
              {currentProduct.id ? (
                <i className="bi bi-check-lg"></i>
              ) : (
                <i className="bi bi-plus-lg"></i>
              )}
            </button>
          </div>
        </div>
        
        {products.length > 0 && (
          <div className="mt-4">
            <h6>Productos Agregados:</h6>
            <div className="list-group">
              {products.map((product, index) => (
                <div key={product.id} className="list-group-item list-group-item-action">
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <span className="fw-bold">{index + 1}. {product.descripcion}</span>
                      <div className="text-muted small">
                        Cantidad: {product.cantidad} × ${product.precio.toFixed(2)} = 
                        <span className="fw-bold ms-1">${(product.cantidad * product.precio).toFixed(2)}</span>
                      </div>
                    </div>
                    <div>
                      <button
                        className="btn btn-sm btn-outline-primary me-2"
                        onClick={() => setCurrentProduct(product)}
                        title="Editar"
                      >
                        <i className="bi bi-pencil"></i>
                      </button>
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => onRemoveProduct(product.id)}
                        title="Eliminar"
                      >
                        <i className="bi bi-trash"></i>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default QuoteForm