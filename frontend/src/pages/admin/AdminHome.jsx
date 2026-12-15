import { useEffect, useState } from 'react'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts'
import { DollarSign, ShoppingCart, PackageSearch, Users, AlertTriangle } from 'lucide-react'
import api from '../../api/axios'
import DashboardLayout from '../../components/DashboardLayout'
import StatCard from '../../components/StatCard'
import { ADMIN_LINKS } from '../../utils/navLinks'

const COLORS = ['#3182f6', '#59a4ff', '#1e63e0', '#1a4293', '#152645']

export default function AdminHome() {
  const [data, setData] = useState(null)
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    api.get('/reportes/dashboard').then((res) => setData(res.data)).catch(() => {}).finally(() => setCargando(false))
  }, [])

  return (
    <DashboardLayout title="Panel General - Administrador" links={ADMIN_LINKS}>
      {cargando || !data ? (
        <p className="text-center text-gray-400">Cargando datos del panel...</p>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard icon={DollarSign} label="Ventas de hoy" value={`$${Number(data.totalVentasHoy).toLocaleString('es-CO')}`} color="green" />
            <StatCard icon={ShoppingCart} label="Compras de hoy" value={`$${Number(data.totalComprasHoy).toLocaleString('es-CO')}`} color="amber" />
            <StatCard icon={PackageSearch} label="Productos activos" value={data.totalProductos} />
            <StatCard icon={Users} label="Clientes registrados" value={data.totalClientes} />
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="card">
              <h3 className="mb-4 font-display text-lg font-semibold text-primary-900">Ventas por categoría</h3>
              {data.ventasPorCategoria.length === 0 ? (
                <p className="text-center text-gray-400">Aún no hay ventas registradas.</p>
              ) : (
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie data={data.ventasPorCategoria} dataKey="total" nameKey="categoria" cx="50%" cy="50%" outerRadius={90} label>
                      {data.ventasPorCategoria.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip formatter={(v) => `$${Number(v).toLocaleString('es-CO')}`} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>

            <div className="card">
              <h3 className="mb-4 flex items-center gap-2 font-display text-lg font-semibold text-primary-900">
                <AlertTriangle size={20} className="text-amber-500" /> Productos con stock bajo
              </h3>
              {data.stockBajo.length === 0 ? (
                <p className="text-center text-gray-400">Todo el inventario está en niveles óptimos. 👍</p>
              ) : (
                <div className="max-h-64 space-y-2 overflow-y-auto">
                  {data.stockBajo.map((p) => (
                    <div key={p.id_producto} className="flex items-center justify-between rounded-lg bg-amber-50 px-3 py-2 text-sm">
                      <span className="font-medium text-gray-700">{p.nombre}</span>
                      <span className="badge bg-amber-100 text-amber-700">{p.stock} / mín. {p.stock_minimo}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </DashboardLayout>
  )
}
