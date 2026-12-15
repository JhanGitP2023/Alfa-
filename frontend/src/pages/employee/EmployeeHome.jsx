import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { PackageSearch, Truck, ShoppingCart, Receipt } from 'lucide-react'
import api from '../../api/axios'
import DashboardLayout from '../../components/DashboardLayout'
import StatCard from '../../components/StatCard'
import { EMPLOYEE_LINKS } from '../../utils/navLinks'
import { useAuth } from '../../context/AuthContext'

export default function EmployeeHome() {
  const { usuario } = useAuth()
  const [data, setData] = useState(null)

  useEffect(() => {
    api.get('/reportes/dashboard').then((res) => setData(res.data)).catch(() => {})
  }, [])

  return (
    <DashboardLayout title="Panel de Empleado" links={EMPLOYEE_LINKS}>
      <div className="mb-6 rounded-2xl bg-gradient-to-r from-primary-700 to-primary-500 p-6 text-white">
        <h2 className="font-display text-2xl font-bold">¡Hola, {usuario?.nombre}! 👋</h2>
        <p className="mt-1 text-primary-100">Desde aquí puedes gestionar productos, proveedores, compras y ventas de la tienda.</p>
      </div>

      {data && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard icon={Receipt} label="Ventas de hoy" value={`$${Number(data.totalVentasHoy).toLocaleString('es-CO')}`} color="green" />
          <StatCard icon={ShoppingCart} label="Compras de hoy" value={`$${Number(data.totalComprasHoy).toLocaleString('es-CO')}`} color="amber" />
          <StatCard icon={PackageSearch} label="Productos activos" value={data.totalProductos} />
          <StatCard icon={Truck} label="Alertas de stock" value={data.stockBajo.length} color="red" />
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { to: '/empleado/productos', icon: PackageSearch, label: 'Productos', desc: 'Gestiona el catálogo de aseo' },
          { to: '/empleado/proveedores', icon: Truck, label: 'Proveedores', desc: 'Administra tus proveedores' },
          { to: '/empleado/compras', icon: ShoppingCart, label: 'Compras', desc: 'Registra e imprime compras' },
          { to: '/empleado/ventas', icon: Receipt, label: 'Ventas', desc: 'Consulta e imprime facturas' },
        ].map((item) => (
          <Link key={item.to} to={item.to} className="card flex flex-col items-start gap-3 hover:border-primary-300">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-50 text-primary-600"><item.icon size={22} /></div>
            <div>
              <h3 className="font-semibold text-gray-800">{item.label}</h3>
              <p className="text-sm text-gray-500">{item.desc}</p>
            </div>
          </Link>
        ))}
      </div>
    </DashboardLayout>
  )
}
