const QuoteTable = ({ products, onEditProduct, onRemoveProduct }) => {
  if (products.length === 0) {
    return (
      <div className="alert alert-info text-center">
        <i className="bi bi-info-circle me-2"></i>
        No hay productos agregados. Comienza agregando productos desde el formulario.
      </div>
    )
  }

  return (
    <div className="table-responsive">
      <table className="table table-hover table-bordered">
        <thead className="table-dark">
          <tr>
            <th width="50">#</th>
            <th>Descripción</th>
            <th width="150">Cantidad</th>
            <th width="200">Precio Unitario</th>
            <th width="200">Subtotal</th>
            <th width="150" className="text-center">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product, index) => (
            <tr key={product.id} className="align-middle">
              <td className="fw-bold">{index + 1}</td>
              <td>{product.descripcion}</td>
              <td>
                <span className="badge bg-primary rounded-pill">
                  {product.cantidad}
                </span>
              </td>
              <td>${product.precio.toFixed(2)}</td>
              <td className="fw-bold">${(product.cantidad * product.precio).toFixed(2)}</td>
              <td className="text-center">
                <div className="btn-group btn-group-sm" role="group">
                  <button
                    className="btn btn-outline-primary"
                    onClick={() => onEditProduct(product)}
                    title="Editar"
                  >
                    <i className="bi bi-pencil"></i>
                  </button>
                  <button
                    className="btn btn-outline-danger"
                    onClick={() => onRemoveProduct(product.id)}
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
  )
}

export default QuoteTable