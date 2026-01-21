import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import Navbar from './components/Navbar'
import Dashboard from './pages/Dashboard'
import CreateQuote from './pages/CreateQuote'
import QuotesList from './pages/QuotesList'

function App() {
  return (
    <Router>
      <div className="min-vh-100 d-flex flex-column">
        <Navbar />
        <main className="flex-grow-1">
          <div className="container-fluid py-4">
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/crear-cotizacion" element={<CreateQuote />} />
              <Route path="/cotizaciones" element={<QuotesList />} />
            </Routes>
          </div>
        </main>
        <footer className="bg-dark text-white text-center py-3">
          <div className="container">
            <p className="mb-0">© 2026 Sistema de Cotizaciones. Todos los derechos reservados.</p>
          </div>
        </footer>
      </div>
    </Router>
  )
}

export default App