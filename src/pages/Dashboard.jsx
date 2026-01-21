import { Link } from 'react-router-dom'

const Dashboard = () => {
  return (
    <div className="container">
      <div className="text-center mb-5">
        <h1 className="display-4 fw-bold text-primary mb-3">
          <i className="bi bi-file-earmark-text me-2"></i>
          Sistema de Cotizaciones
        </h1>
        <p className="lead text-muted">
          Crea, gestiona y exporta cotizaciones de manera fácil y rápida
        </p>
      </div>

      <div className="row g-4">
        <div className="col-md-4">
          <div className="card card-shadow h-100">
            <div className="card-body text-center p-4">
              <div className="mb-4">
                <div className="bg-primary text-white rounded-circle d-inline-flex align-items-center justify-content-center" style={{ width: '80px', height: '80px' }}>
                  <i className="bi bi-plus-lg fs-3"></i>
                </div>
              </div>
              <h4 className="card-title mb-3">Nueva Cotización</h4>
              <p className="card-text text-muted mb-4">
                Crea una nueva cotización desde cero. Agrega productos, define cantidades y precios.
              </p>
              <Link to="/crear-cotizacion" className="btn btn-primary btn-lg w-100">
                <i className="bi bi-plus-circle me-2"></i>
                Crear Nueva
              </Link>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card card-shadow h-100">
            <div className="card-body text-center p-4">
              <div className="mb-4">
                <div className="bg-success text-white rounded-circle d-inline-flex align-items-center justify-content-center" style={{ width: '80px', height: '80px' }}>
                  <i className="bi bi-list-ul fs-3"></i>
                </div>
              </div>
              <h4 className="card-title mb-3">Ver Cotizaciones</h4>
              <p className="card-text text-muted mb-4">
                Revisa todas tus cotizaciones guardadas. Edita, elimina o exporta en cualquier momento.
              </p>
              <Link to="/cotizaciones" className="btn btn-success btn-lg w-100">
                <i className="bi bi-folder2-open me-2"></i>
                Ver Todas
              </Link>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card card-shadow h-100">
            <div className="card-body text-center p-4">
              <div className="mb-4">
                <div className="bg-danger text-white rounded-circle d-inline-flex align-items-center justify-content-center" style={{ width: '80px', height: '80px' }}>
                  <i className="bi bi-file-earmark-pdf fs-3"></i>
                </div>
              </div>
              <h4 className="card-title mb-3">Exportar PDF</h4>
              <p className="card-text text-muted mb-4">
                Genera y descarga cotizaciones en formato PDF listas para compartir con tus clientes.
              </p>
              <Link to="/crear-cotizacion" className="btn btn-danger btn-lg w-100">
                <i className="bi bi-download me-2"></i>
                Exportar PDF
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="row mt-5">
        <div className="col-12">
          <div className="card shadow">
            <div className="card-header bg-info text-white">
              <h5 className="mb-0">
                <i className="bi bi-lightbulb me-2"></i>
                Características Principales
              </h5>
            </div>
            <div className="card-body">
              <div className="row text-center">
                <div className="col-md-3 mb-3">
                  <div className="p-3 border rounded">
                    <i className="bi bi-calculator fs-1 text-primary mb-2"></i>
                    <h6>Cálculos Automáticos</h6>
                    <p className="small text-muted mb-0">Subtotal, IVA y total calculados automáticamente</p>
                  </div>
                </div>
                <div className="col-md-3 mb-3">
                  <div className="p-3 border rounded">
                    <i className="bi bi-save fs-1 text-primary mb-2"></i>
                    <h6>Almacenamiento Local</h6>
                    <p className="small text-muted mb-0">Tus cotizaciones se guardan automáticamente</p>
                  </div>
                </div>
                <div className="col-md-3 mb-3">
                  <div className="p-3 border rounded">
                    <i className="bi bi-printer fs-1 text-primary mb-2"></i>
                    <h6>Exportación PDF</h6>
                    <p className="small text-muted mb-0">Genera documentos PDF profesionales</p>
                  </div>
                </div>
                <div className="col-md-3 mb-3">
                  <div className="p-3 border rounded">
                    <i className="bi bi-phone fs-1 text-primary mb-2"></i>
                    <h6>Diseño Responsivo</h6>
                    <p className="small text-muted mb-0">Funciona perfecto en móviles y tablets</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard