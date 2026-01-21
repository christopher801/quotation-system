// src/components/PDFButton.jsx
import { useState } from 'react'
import jsPDF from 'jspdf'

const PDFButton = ({ 
  products, 
  subtotal, 
  tax, 
  total, 
  quoteInfo = {},
  onBeforeGenerate,
  onAfterGenerate 
}) => {
  const [isGenerating, setIsGenerating] = useState(false)

  const generatePDF = async () => {
    if (onBeforeGenerate) onBeforeGenerate()
    setIsGenerating(true)
    
    try {
      // Cargar autotable dinámicamente para evitar problemas de importación
      const { default: autoTable } = await import('jspdf-autotable')
      
      const doc = new jsPDF()
      
      // Configuración inicial
      doc.setFontSize(20)
      doc.setTextColor(40)
      doc.text('COTIZACIÓN', 105, 20, { align: 'center' })
      
      // Línea decorativa
      doc.setDrawColor(41, 128, 185)
      doc.setLineWidth(0.5)
      doc.line(20, 25, 190, 25)
      
      // Información de la cotización
      doc.setFontSize(10)
      doc.setTextColor(100)
      doc.text('Número:', 20, 35)
      doc.text('Fecha:', 20, 42)
      doc.text('Cliente:', 20, 49)
      doc.text('Vendedor:', 20, 56)
      
      doc.setTextColor(0)
      doc.text(quoteInfo.numero || `COT-${Date.now().toString().slice(-6)}`, 50, 35)
      doc.text(quoteInfo.fecha || new Date().toLocaleDateString('es-ES'), 50, 42)
      doc.text(quoteInfo.cliente || 'No especificado', 50, 49)
      doc.text(quoteInfo.vendedor || 'No especificado', 50, 56)
      
      // Información de la empresa
      doc.setFontSize(10)
      doc.setTextColor(100)
      doc.text('Sistema de Cotizaciones', 140, 35)
      doc.text('www.tuempresa.com', 140, 42)
      doc.text('contacto@empresa.com', 140, 49)
      doc.text('Tel: (123) 456-7890', 140, 56)
      
      // Tabla de productos
      if (products.length > 0) {
        const tableData = products.map((product, index) => [
          index + 1,
          product.descripcion || 'Sin descripción',
          product.cantidad.toString(),
          `$${(product.precio || 0).toFixed(2)}`,
          `$${((product.cantidad || 0) * (product.precio || 0)).toFixed(2)}`
        ])
        
        autoTable(doc, {
          head: [['#', 'Descripción', 'Cantidad', 'Precio Unitario', 'Subtotal']],
          body: tableData,
          startY: 70,
          theme: 'striped',
          headStyles: { 
            fillColor: [41, 128, 185],
            textColor: [255, 255, 255],
            fontStyle: 'bold'
          },
          styles: {
            fontSize: 9,
            cellPadding: 3
          },
          columnStyles: {
            0: { cellWidth: 15, halign: 'center' },
            1: { cellWidth: 80 },
            2: { cellWidth: 30, halign: 'center' },
            3: { cellWidth: 40, halign: 'right' },
            4: { cellWidth: 40, halign: 'right' }
          },
          margin: { left: 20, right: 20 }
        })
      }
      
      // Totales - Asegurarse de que tenemos una posición Y válida
      const finalY = doc.lastAutoTable ? doc.lastAutoTable.finalY + 20 : 90
      
      doc.setFontSize(12)
      doc.setTextColor(0)
      doc.text('Resumen de Totales', 20, finalY)
      
      doc.setFontSize(10)
      doc.text('Subtotal:', 140, finalY + 10)
      doc.text(`$${subtotal.toFixed(2)}`, 180, finalY + 10, { align: 'right' })
      
      doc.text('IVA (16%):', 140, finalY + 20)
      doc.text(`$${tax.toFixed(2)}`, 180, finalY + 20, { align: 'right' })
      
      doc.setFontSize(12)
      doc.setFont('helvetica', 'bold')
      doc.text('TOTAL:', 140, finalY + 35)
      doc.text(`$${total.toFixed(2)}`, 180, finalY + 35, { align: 'right' })
      
      // Notas
      if (quoteInfo.notas) {
        const notesY = finalY + 50
        doc.setFontSize(10)
        doc.setTextColor(100)
        doc.text('Notas:', 20, notesY)
        doc.setTextColor(0)
        
        // Dividir notas en líneas si son muy largas
        const splitNotes = doc.splitTextToSize(quoteInfo.notas, 170)
        doc.text(splitNotes, 20, notesY + 7)
      }
      
      // Pie de página
      const pageCount = doc.internal.getNumberOfPages()
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i)
        doc.setFontSize(8)
        doc.setTextColor(150)
        doc.text(
          `Página ${i} de ${pageCount} - Generado el ${new Date().toLocaleDateString('es-ES')}`,
          doc.internal.pageSize.width / 2,
          doc.internal.pageSize.height - 10,
          { align: 'center' }
        )
      }
      
      // Guardar el PDF
      const fileName = `cotizacion_${quoteInfo.numero || Date.now().toString().slice(-6)}.pdf`
      doc.save(fileName)
      
      if (onAfterGenerate) onAfterGenerate()
    } catch (error) {
      console.error('Error al generar PDF:', error)
      alert('Error al generar el PDF. Por favor, intenta de nuevo.')
    } finally {
      setIsGenerating(false)
    }
  }

  const handleClick = () => {
    if (products.length === 0) {
      alert('No hay productos para generar el PDF. Agrega al menos un producto.')
      return
    }
    
    generatePDF()
  }

  return (
    <button
      className={`btn btn-danger btn-lg d-flex align-items-center ${isGenerating ? 'disabled' : ''}`}
      onClick={handleClick}
      disabled={products.length === 0 || isGenerating}
      title={isGenerating ? "Generando PDF..." : "Exportar a PDF"}
    >
      {isGenerating ? (
        <>
          <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
          Generando...
        </>
      ) : (
        <>
          <i className="bi bi-file-earmark-pdf me-2"></i>
          Exportar a PDF
        </>
      )}
    </button>
  )
}

export default PDFButton