import { Link } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'

export default function NoAutorizado() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-4 text-center">
      <ShieldAlert size={64} className="text-amber-500" />
      <h1 className="mt-4 font-display text-3xl font-bold text-gray-800">Acceso no autorizado</h1>
      <p className="mt-2 text-gray-600">No tienes permisos para ver esta sección.</p>
      <Link to="/" className="btn-primary mt-6">Volver al inicio</Link>
    </div>
  )
}
