import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-4 text-center">
      <h1 className="font-display text-7xl font-bold text-primary-600">404</h1>
      <p className="mt-3 text-lg text-gray-600">La página que buscas no existe.</p>
      <Link to="/" className="btn-primary mt-6">Volver al inicio</Link>
    </div>
  )
}
