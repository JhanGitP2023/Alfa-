import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Receipt, FileBarChart, ShoppingBag, TrendingUp } from 'lucide-react'
import api from '../../api/axios'
import DashboardLayout from '../../components/DashboardLayout'
import StatCard from '../../components/StatCard'
import { CLIENT_LINKS } from '../../utils/navLinks'
import { useAuth } from '../../context/AuthContext'

export default function ClientDashboard() {
  const { usuario } = useAuth()
  const [ventas, setVentas] = useState([])
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    api.get('/ventas').then((res) => setVentas(res.data.ventas)).catch(() => {}).finally(() => setCargando(false))
  }, [])

  const totalGastado = ventas.reduce((sum, v) => sum + Number(v.total), 0)
  const ultimaCompra = ventas[0]

  return (
    <DashboardLayout title="Mi Panel de Cliente" links={CLIENT_LINKS}>
      <div className="mb-6 rounded-2xl bg-gradient-to-r from-primary-700 to-primary-500 p-6 text-white">
        <h2 className="font-display text-2xl font-bold">¡Hola, {usuario?.nombre}! 👋</h2>
        <p className="mt-1 text-primary-100">Bienvenido/a a tu panel. Aquí puedes gestionar tus pedidos, facturas y reportes.</p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard icon={ShoppingBag} label="Total de pedidos" value={ventas.length} />
        <StatCard icon={TrendingUp} label="Total gastado" value={`$${totalGastado.toLocaleString('es-CO')}`} color="green" />
        <StatCard icon={Receipt} label="Última compra" value={ultimaCompra ? `#${ultimaCompra.numero_factura}` : 'Sin compras'} color="amber" />
      </div>

      <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
        <Link to="/cliente/pedidos" className="card flex items-center gap-4 hover:border-primary-300">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-50 text-primary-600"><Receipt size={24} /></div>
          <div>
            <h3 className="font-semibold text-gray-800">Mis Pedidos y Facturas</h3>
            <p className="text-sm text-gray-500">Consulta e imprime tus facturas de compra.</p>
          </div>
        </Link>
        <Link to="/cliente/reportes" className="card flex items-center gap-4 hover:border-primary-300">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-50 text-primary-600"><FileBarChart size={24} /></div>
          <div>
            <h3 className="font-semibold text-gray-800">Reportes e Informes</h3>
            <p className="text-sm text-gray-500">Descarga tus reportes diarios en PDF o Excel.</p>
          </div>
        </Link>
      </div>

      {!cargando && ventas.length > 0 && (
        <div className="mt-8">
          <h3 className="mb-3 font-display text-lg font-semibold text-primary-900">Pedidos recientes</h3>
          <div className="table-wrap">
            <table className="table-base">
              <thead><tr><th>Factura</th><th>Fecha</th><th>Estado</th><th>Total</th></tr></thead>
              <tbody>
                {ventas.slice(0, 5).map((v) => (
                  <tr key={v.id_venta}>
                    <td className="font-medium text-primary-700">{v.numero_factura}</td>
                    <td>{new Date(v.fecha_venta).toLocaleDateString('es-CO')}</td>
                    <td><span className="badge bg-green-50 text-green-700 capitalize">{v.estado}</span></td>
                    <td>${Number(v.total).toLocaleString('es-CO')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}
