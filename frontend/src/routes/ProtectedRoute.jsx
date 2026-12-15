import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

/**
 * Protege rutas según autenticación y, opcionalmente, roles permitidos.
 * Uso: <ProtectedRoute roles={['admin']}> <AdminPanel/> </ProtectedRoute>
 */
export default function ProtectedRoute({ children, roles }) {
  const { usuario, cargando, estaAutenticado } = useAuth()

  if (cargando) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary-200 border-t-primary-600" />
      </div>
    )
  }

  if (!estaAutenticado) return <Navigate to="/login" replace />

  if (roles && !roles.includes(usuario.rol)) {
    return <Navigate to="/no-autorizado" replace />
  }

  return children
}
