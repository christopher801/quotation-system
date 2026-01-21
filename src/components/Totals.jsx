const Totals = ({ subtotal, tax, total, taxRate = 0.16 }) => {
  return (
    <div className="card shadow">
      <div className="card-header bg-success text-white">
        <h5 className="mb-0">
          <i className="bi bi-calculator me-2"></i>
          Resumen de Totales
        </h5>
      </div>
      <div className="card-body">
        <div className="row">
          <div className="col-md-6 offset-md-3">
            <table className="table table-bordered">
              <tbody>
                <tr>
                  <td className="fw-bold">Subtotal:</td>
                  <td className="text-end">${subtotal.toFixed(2)}</td>
                </tr>
                <tr>
                  <td className="fw-bold">IVA ({taxRate * 100}%):</td>
                  <td className="text-end">${tax.toFixed(2)}</td>
                </tr>
                <tr className="table-success">
                  <td className="fw-bold fs-5">TOTAL:</td>
                  <td className="text-end fs-5 fw-bold">${total.toFixed(2)}</td>
                </tr>
              </tbody>
            </table>
            
            <div className="mt-3 text-center text-muted small">
              <i className="bi bi-info-circle me-1"></i>
              Los cálculos incluyen IVA al {taxRate * 100}%
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Totals