import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import NotFound from './pages/NotFound'
import NoAutorizado from './pages/NoAutorizado'
import ProtectedRoute from './routes/ProtectedRoute'

// Cliente
import ClientDashboard from './pages/client/ClientDashboard'
import ClientOrders from './pages/client/ClientOrders'
import ClientCheckout from './pages/client/ClientCheckout'
import ClientReports from './pages/client/ClientReports'
import ClientProfile from './pages/client/ClientProfile'

// Admin
import AdminHome from './pages/admin/AdminHome'
import AdminProducts from './pages/admin/AdminProducts'
import AdminProviders from './pages/admin/AdminProviders'
import AdminPurchases from './pages/admin/AdminPurchases'
import AdminEmployees from './pages/admin/AdminEmployees'
import AdminSales from './pages/admin/AdminSales'
import AdminReports from './pages/admin/AdminReports'

// Empleado
import EmployeeHome from './pages/employee/EmployeeHome'

export default function App() {
  return (
    <Routes>
      {/* Público */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/no-autorizado" element={<NoAutorizado />} />

      {/* Cliente */}
      <Route path="/cliente" element={<ProtectedRoute roles={['cliente']}><ClientDashboard /></ProtectedRoute>} />
      <Route path="/cliente/pedidos" element={<ProtectedRoute roles={['cliente']}><ClientOrders /></ProtectedRoute>} />
      <Route path="/cliente/checkout" element={<ProtectedRoute roles={['cliente']}><ClientCheckout /></ProtectedRoute>} />
      <Route path="/cliente/reportes" element={<ProtectedRoute roles={['cliente']}><ClientReports /></ProtectedRoute>} />
      <Route path="/cliente/perfil" element={<ProtectedRoute roles={['cliente']}><ClientProfile /></ProtectedRoute>} />

      {/* Admin */}
      <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminHome /></ProtectedRoute>} />
      <Route path="/admin/productos" element={<ProtectedRoute roles={['admin']}><AdminProducts /></ProtectedRoute>} />
      <Route path="/admin/proveedores" element={<ProtectedRoute roles={['admin']}><AdminProviders /></ProtectedRoute>} />
      <Route path="/admin/compras" element={<ProtectedRoute roles={['admin']}><AdminPurchases /></ProtectedRoute>} />
      <Route path="/admin/ventas" element={<ProtectedRoute roles={['admin']}><AdminSales /></ProtectedRoute>} />
      <Route path="/admin/empleados" element={<ProtectedRoute roles={['admin']}><AdminEmployees /></ProtectedRoute>} />
      <Route path="/admin/reportes" element={<ProtectedRoute roles={['admin']}><AdminReports /></ProtectedRoute>} />

      {/* Empleado */}
      <Route path="/empleado" element={<ProtectedRoute roles={['empleado']}><EmployeeHome /></ProtectedRoute>} />
      <Route path="/empleado/productos" element={<ProtectedRoute roles={['empleado']}><AdminProducts /></ProtectedRoute>} />
      <Route path="/empleado/proveedores" element={<ProtectedRoute roles={['empleado']}><AdminProviders /></ProtectedRoute>} />
      <Route path="/empleado/compras" element={<ProtectedRoute roles={['empleado']}><AdminPurchases /></ProtectedRoute>} />
      <Route path="/empleado/ventas" element={<ProtectedRoute roles={['empleado']}><AdminSales /></ProtectedRoute>} />
      <Route path="/empleado/reportes" element={<ProtectedRoute roles={['empleado']}><AdminReports /></ProtectedRoute>} />

      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
