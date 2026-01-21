// src/services/storage.service.js

/**
 * Servicio para manejar el almacenamiento local de cotizaciones
 * Proporciona métodos CRUD completos para gestionar cotizaciones
 */
const STORAGE_KEY = 'cotizaciones_sistema'

/**
 * Estructura de datos de ejemplo:
 * [
 *   {
 *     id: "timestamp-id",
 *     fechaCreacion: "ISO-string",
 *     fechaModificacion: "ISO-string",
 *     info: {
 *       numero: "COT-123456",
 *       cliente: "Nombre del Cliente",
 *       vendedor: "Nombre del Vendedor",
 *       notas: "Notas adicionales"
 *     },
 *     products: [
 *       {
 *         id: "product-id",
 *         descripcion: "Producto 1",
 *         cantidad: 2,
 *         precio: 100.50
 *       }
 *     ],
 *     totals: {
 *       subtotal: 201.00,
 *       tax: 32.16,
 *       total: 233.16
 *     }
 *   }
 * ]
 */

export const storageService = {
  /**
   * Obtiene todas las cotizaciones almacenadas
   * @returns {Array} Lista de cotizaciones ordenadas por fecha (más reciente primero)
   */
  getQuotes: () => {
    try {
      const quotesJson = localStorage.getItem(STORAGE_KEY)
      if (!quotesJson) {
        console.log('No se encontraron cotizaciones, retornando array vacío')
        return []
      }

      const quotes = JSON.parse(quotesJson)
      
      // Validar que sea un array
      if (!Array.isArray(quotes)) {
        console.error('Los datos almacenados no son un array válido')
        return []
      }

      // Ordenar por fecha de creación (más reciente primero)
      return quotes.sort((a, b) => {
        const dateA = new Date(a.fechaCreacion || 0)
        const dateB = new Date(b.fechaCreacion || 0)
        return dateB - dateA
      })
    } catch (error) {
      console.error('Error al leer cotizaciones del localStorage:', error)
      // En caso de error, retornar array vacío
      return []
    }
  },

  /**
   * Guarda una nueva cotización
   * @param {Object} quoteData - Datos de la cotización a guardar
   * @param {Object} quoteData.info - Información de la cotización
   * @param {Array} quoteData.products - Lista de productos
   * @param {Object} quoteData.totals - Totales calculados
   * @returns {Object} Cotización guardada con metadatos adicionales
   */
  saveQuote: (quoteData) => {
    try {
      // Validar datos mínimos
      if (!quoteData || typeof quoteData !== 'object') {
        throw new Error('Datos de cotización no válidos')
      }

      if (!quoteData.products || !Array.isArray(quoteData.products) || quoteData.products.length === 0) {
        throw new Error('La cotización debe contener al menos un producto')
      }

      const quotes = storageService.getQuotes()
      const timestamp = Date.now()
      const quoteId = `cot_${timestamp}`

      // Crear objeto de cotización completo
      const newQuote = {
        id: quoteId,
        fechaCreacion: new Date().toISOString(),
        fechaModificacion: new Date().toISOString(),
        info: {
          numero: quoteData.info?.numero || `COT-${timestamp.toString().slice(-6)}`,
          cliente: quoteData.info?.cliente || 'Cliente no especificado',
          vendedor: quoteData.info?.vendedor || 'Vendedor no especificado',
          notas: quoteData.info?.notas || ''
        },
        products: quoteData.products.map(product => ({
          id: product.id || `prod_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          descripcion: product.descripcion || 'Producto sin descripción',
          cantidad: Number(product.cantidad) || 1,
          precio: Number(product.precio) || 0
        })),
        totals: {
          subtotal: Number(quoteData.totals?.subtotal) || 0,
          tax: Number(quoteData.totals?.tax) || 0,
          total: Number(quoteData.totals?.total) || 0
        }
      }

      // Validar productos
      newQuote.products.forEach(product => {
        if (!product.descripcion || product.descripcion.trim() === '') {
          throw new Error('Todos los productos deben tener una descripción')
        }
        if (product.cantidad <= 0) {
          throw new Error('La cantidad debe ser mayor a 0')
        }
        if (product.precio < 0) {
          throw new Error('El precio no puede ser negativo')
        }
      })

      // Agregar nueva cotización al inicio del array
      quotes.unshift(newQuote)
      
      // Guardar en localStorage
      localStorage.setItem(STORAGE_KEY, JSON.stringify(quotes))
      
      console.log(`Cotización guardada exitosamente: ${newQuote.id}`)
      return newQuote
    } catch (error) {
      console.error('Error al guardar cotización:', error)
      throw new Error(`No se pudo guardar la cotización: ${error.message}`)
    }
  },

  /**
   * Actualiza una cotización existente
   * @param {string} id - ID de la cotización a actualizar
   * @param {Object} updatedData - Datos actualizados
   * @returns {Object|null} Cotización actualizada o null si no se encontró
   */
  updateQuote: (id, updatedData) => {
    try {
      if (!id) {
        throw new Error('ID de cotización requerido')
      }

      const quotes = storageService.getQuotes()
      const quoteIndex = quotes.findIndex(q => q.id === id)

      if (quoteIndex === -1) {
        console.warn(`No se encontró cotización con ID: ${id}`)
        return null
      }

      // Crear copia de la cotización existente
      const existingQuote = quotes[quoteIndex]
      const updatedQuote = {
        ...existingQuote,
        ...updatedData,
        id: existingQuote.id, // Mantener el ID original
        fechaCreacion: existingQuote.fechaCreacion, // Mantener fecha de creación
        fechaModificacion: new Date().toISOString() // Actualizar fecha de modificación
      }

      // Mantener estructura si se actualizan solo ciertos campos
      if (updatedData.info) {
        updatedQuote.info = {
          ...existingQuote.info,
          ...updatedData.info
        }
      }

      if (updatedData.products) {
        updatedQuote.products = updatedData.products.map(product => ({
          id: product.id || `prod_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          descripcion: product.descripcion || 'Producto sin descripción',
          cantidad: Number(product.cantidad) || 1,
          precio: Number(product.precio) || 0
        }))
      }

      if (updatedData.totals) {
        updatedQuote.totals = {
          ...existingQuote.totals,
          ...updatedData.totals
        }
      }

      // Validar datos actualizados
      if (updatedQuote.products && updatedQuote.products.length === 0) {
        throw new Error('La cotización debe contener al menos un producto')
      }

      // Reemplazar en el array
      quotes[quoteIndex] = updatedQuote
      
      // Guardar cambios
      localStorage.setItem(STORAGE_KEY, JSON.stringify(quotes))
      
      console.log(`Cotización actualizada exitosamente: ${id}`)
      return updatedQuote
    } catch (error) {
      console.error('Error al actualizar cotización:', error)
      throw new Error(`No se pudo actualizar la cotización: ${error.message}`)
    }
  },

  /**
   * Elimina una cotización por su ID
   * @param {string} id - ID de la cotización a eliminar
   * @returns {boolean} true si se eliminó exitosamente, false si no se encontró
   */
  deleteQuote: (id) => {
    try {
      if (!id) {
        throw new Error('ID de cotización requerido')
      }

      const quotes = storageService.getQuotes()
      const initialLength = quotes.length
      
      // Filtrar la cotización a eliminar
      const filteredQuotes = quotes.filter(q => q.id !== id)
      
      if (filteredQuotes.length === initialLength) {
        console.warn(`No se encontró cotización con ID: ${id}`)
        return false
      }

      // Guardar array filtrado
      localStorage.setItem(STORAGE_KEY, JSON.stringify(filteredQuotes))
      
      console.log(`Cotización eliminada exitosamente: ${id}`)
      return true
    } catch (error) {
      console.error('Error al eliminar cotización:', error)
      throw new Error(`No se pudo eliminar la cotización: ${error.message}`)
    }
  },

  /**
   * Obtiene una cotización específica por su ID
   * @param {string} id - ID de la cotización
   * @returns {Object|null} Cotización encontrada o null
   */
  getQuoteById: (id) => {
    try {
      if (!id) {
        throw new Error('ID de cotización requerido')
      }

      const quotes = storageService.getQuotes()
      const quote = quotes.find(q => q.id === id)

      if (!quote) {
        console.warn(`No se encontró cotización con ID: ${id}`)
        return null
      }

      return quote
    } catch (error) {
      console.error('Error al obtener cotización por ID:', error)
      return null
    }
  },

  /**
   * Busca cotizaciones por término de búsqueda
   * @param {string} searchTerm - Término de búsqueda
   * @returns {Array} Cotizaciones que coinciden con la búsqueda
   */
  searchQuotes: (searchTerm) => {
    try {
      if (!searchTerm || searchTerm.trim() === '') {
        return storageService.getQuotes()
      }

      const quotes = storageService.getQuotes()
      const term = searchTerm.toLowerCase().trim()

      return quotes.filter(quote => {
        // Buscar en información básica
        if (
          (quote.info?.cliente && quote.info.cliente.toLowerCase().includes(term)) ||
          (quote.info?.numero && quote.info.numero.toLowerCase().includes(term)) ||
          (quote.info?.vendedor && quote.info.vendedor.toLowerCase().includes(term)) ||
          (quote.info?.notas && quote.info.notas.toLowerCase().includes(term))
        ) {
          return true
        }

        // Buscar en productos
        if (quote.products) {
          return quote.products.some(product => 
            product.descripcion && product.descripcion.toLowerCase().includes(term)
          )
        }

        return false
      })
    } catch (error) {
      console.error('Error al buscar cotizaciones:', error)
      return []
    }
  },

  /**
   * Obtiene estadísticas de las cotizaciones
   * @returns {Object} Estadísticas agregadas
   */
  getStats: () => {
    try {
      const quotes = storageService.getQuotes()

      if (quotes.length === 0) {
        return {
          totalQuotes: 0,
          totalProducts: 0,
          totalValue: 0,
          avgQuoteValue: 0,
          lastQuoteDate: null,
          quotesByMonth: {}
        }
      }

      let totalProducts = 0
      let totalValue = 0
      const quotesByMonth = {}

      quotes.forEach(quote => {
        // Contar productos
        totalProducts += quote.products?.length || 0

        // Sumar valores totales
        totalValue += quote.totals?.total || 0

        // Agrupar por mes
        if (quote.fechaCreacion) {
          const date = new Date(quote.fechaCreacion)
          const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
          quotesByMonth[monthKey] = (quotesByMonth[monthKey] || 0) + 1
        }
      })

      return {
        totalQuotes: quotes.length,
        totalProducts,
        totalValue: Number(totalValue.toFixed(2)),
        avgQuoteValue: Number((totalValue / quotes.length).toFixed(2)),
        lastQuoteDate: quotes[0]?.fechaCreacion || null,
        quotesByMonth
      }
    } catch (error) {
      console.error('Error al obtener estadísticas:', error)
      return {
        totalQuotes: 0,
        totalProducts: 0,
        totalValue: 0,
        avgQuoteValue: 0,
        lastQuoteDate: null,
        quotesByMonth: {}
      }
    }
  },

  /**
   * Limpia todas las cotizaciones almacenadas
   * @returns {boolean} true si se limpió exitosamente
   */
  clearAll: () => {
    try {
      const quotes = storageService.getQuotes()
      
      if (quotes.length === 0) {
        console.log('No hay cotizaciones para limpiar')
        return true
      }

      localStorage.removeItem(STORAGE_KEY)
      console.log('Todas las cotizaciones han sido eliminadas')
      return true
    } catch (error) {
      console.error('Error al limpiar cotizaciones:', error)
      throw new Error('No se pudieron eliminar las cotizaciones')
    }
  },

  /**
   * Exporta todas las cotizaciones a un archivo JSON
   * @returns {string} JSON stringificado de las cotizaciones
   */
  exportQuotes: () => {
    try {
      const quotes = storageService.getQuotes()
      const exportData = {
        exportDate: new Date().toISOString(),
        version: '1.0',
        totalQuotes: quotes.length,
        quotes: quotes
      }
      return JSON.stringify(exportData, null, 2)
    } catch (error) {
      console.error('Error al exportar cotizaciones:', error)
      throw new Error('No se pudieron exportar las cotizaciones')
    }
  },

  /**
   * Importa cotizaciones desde un archivo JSON
   * @param {string} jsonData - JSON stringificado de las cotizaciones
   * @param {boolean} overwrite - Si true, reemplaza las existentes; si false, fusiona
   * @returns {Object} Resultado de la importación
   */
  importQuotes: (jsonData, overwrite = false) => {
    try {
      if (!jsonData) {
        throw new Error('Datos JSON requeridos')
      }

      const importData = JSON.parse(jsonData)
      
      // Validar estructura básica
      if (!importData.quotes || !Array.isArray(importData.quotes)) {
        throw new Error('Formato de importación inválido: se requiere un array de cotizaciones')
      }

      let currentQuotes = []
      if (!overwrite) {
        currentQuotes = storageService.getQuotes()
      }

      // Procesar cotizaciones importadas
      const importedQuotes = importData.quotes.map(quote => {
        // Validar estructura mínima
        if (!quote.id || !quote.fechaCreacion) {
          // Generar nuevos IDs y fechas si no existen
          const timestamp = Date.now()
          return {
            ...quote,
            id: `import_${timestamp}_${Math.random().toString(36).substr(2, 9)}`,
            fechaCreacion: quote.fechaCreacion || new Date().toISOString(),
            fechaModificacion: new Date().toISOString()
          }
        }
        return quote
      })

      // Combinar o reemplazar
      const mergedQuotes = overwrite 
        ? importedQuotes 
        : [...currentQuotes, ...importedQuotes]

      // Eliminar duplicados por ID
      const uniqueQuotes = []
      const seenIds = new Set()
      
      mergedQuotes.forEach(quote => {
        if (!seenIds.has(quote.id)) {
          seenIds.add(quote.id)
          uniqueQuotes.push(quote)
        }
      })

      // Guardar cotizaciones combinadas
      localStorage.setItem(STORAGE_KEY, JSON.stringify(uniqueQuotes))

      return {
        success: true,
        importedCount: importedQuotes.length,
        totalCount: uniqueQuotes.length,
        overwritten: overwrite
      }
    } catch (error) {
      console.error('Error al importar cotizaciones:', error)
      throw new Error(`Error en la importación: ${error.message}`)
    }
  },

  /**
   * Genera un ID único para una cotización
   * @returns {string} ID único
   */
  generateQuoteId: () => {
    const timestamp = Date.now()
    const random = Math.random().toString(36).substr(2, 9)
    return `cot_${timestamp}_${random}`
  },

  /**
   * Verifica si existe una cotización con un número específico
   * @param {string} quoteNumber - Número de cotización a verificar
   * @returns {boolean} true si ya existe, false si no
   */
  quoteNumberExists: (quoteNumber) => {
    try {
      if (!quoteNumber) return false
      
      const quotes = storageService.getQuotes()
      return quotes.some(quote => 
        quote.info?.numero && 
        quote.info.numero.toLowerCase() === quoteNumber.toLowerCase()
      )
    } catch (error) {
      console.error('Error al verificar número de cotización:', error)
      return false
    }
  },

  /**
   * Genera un número de cotización único
   * @param {string} prefix - Prefijo para el número (por defecto "COT-")
   * @returns {string} Número de cotización único
   */
  generateUniqueQuoteNumber: (prefix = 'COT-') => {
    const timestamp = Date.now()
    let baseNumber = timestamp.toString().slice(-6)
    let counter = 1
    
    // Si el número base ya existe, agregar un sufijo
    while (storageService.quoteNumberExists(`${prefix}${baseNumber}`)) {
      baseNumber = `${timestamp.toString().slice(-6)}-${counter}`
      counter++
      
      // Prevenir bucle infinito
      if (counter > 100) {
        throw new Error('No se pudo generar un número único después de 100 intentos')
      }
    }
    
    return `${prefix}${baseNumber}`
  }
}

export default storageService