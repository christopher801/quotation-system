/**
 * Calcula los totales de la cotización
 * @param {Array} products - Lista de productos
 * @param {number} taxRate - Tasa de impuesto (por defecto 16%)
 * @returns {Object} Objeto con subtotal, impuesto y total
 */
export const calculateTotals = (products, taxRate = 0.16) => {
  if (!Array.isArray(products) || products.length === 0) {
    return {
      subtotal: 0,
      tax: 0,
      total: 0
    }
  }

  const subtotal = products.reduce((sum, product) => {
    const quantity = Number(product.cantidad) || 0
    const price = Number(product.precio) || 0
    return sum + (quantity * price)
  }, 0)

  const tax = subtotal * taxRate
  const total = subtotal + tax

  return {
    subtotal: Number(subtotal.toFixed(2)),
    tax: Number(tax.toFixed(2)),
    total: Number(total.toFixed(2))
  }
}

/**
 * Valida los datos de un producto
 * @param {Object} product - Producto a validar
 * @returns {Object} Objeto con errores de validación
 */
export const validateProduct = (product) => {
  const errors = {}

  if (!product.descripcion || product.descripcion.trim() === '') {
    errors.descripcion = 'La descripción es requerida'
  }

  if (!product.cantidad || product.cantidad <= 0) {
    errors.cantidad = 'La cantidad debe ser mayor a 0'
  }

  if (!product.precio || product.precio < 0) {
    errors.precio = 'El precio no puede ser negativo'
  }

  return errors
}

/**
 * Formatea un número como moneda
 * @param {number} amount - Cantidad a formatear
 * @returns {string} Cantidad formateada como moneda
 */
export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN'
  }).format(amount)
}