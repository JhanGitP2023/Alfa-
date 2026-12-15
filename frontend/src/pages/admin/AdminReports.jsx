import { useState } from 'react'
import { FileText, FileSpreadsheet, Calendar, ShoppingBag, Truck } from 'lucide-react'
import toast from 'react-hot-toast'
import DashboardLayout from '../../components/DashboardLayout'
import { ADMIN_LINKS, EMPLOYEE_LINKS } from '../../utils/navLinks'
import { useAuth } from '../../context/AuthContext'

function hoy() { return new Date().toISOString().slice(0, 10) }

export default function AdminReports() {
  const { usuario } = useAuth()
  const links = usuario?.rol === 'admin' ? ADMIN_LINKS : EMPLOYEE_LINKS

  const [desde, setDesde] = useState(hoy())
  const [hasta, setHasta] = useState(hoy())
  const [descargando, setDescargando] = useState(false)

  async function descargar(tipo, formato) {
    setDescargando(true)
    try {
      const token = localStorage.getItem('alfa_token')
      const base = import.meta.env.VITE_API_URL || 'http://localhost:4000/api'
      const url = `${base}/reportes/${tipo}/${formato}?desde=${desde}&hasta=${hasta}`
      const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } })
      if (!res.ok) throw new Error()
      const blob = await res.blob()
      const link = document.createElement('a')
      link.href = URL.createObjectURL(blob)
      link.download = `reporte_${tipo}_${desde}_${hasta}.${formato === 'pdf' ? 'pdf' : 'xlsx'}`
      link.click()
      toast.success('Reporte descargado correctamente.')
    } catch {
      toast.error('Error al generar el reporte.')
    } finally {
      setDescargando(false)
    }
  }

  return (
    <DashboardLayout title="Reportes e Informes" links={links}>
      <div className="card mb-6 max-w-lg">
        <label className="label"><Calendar size={14} className="mb-0.5 mr-1 inline" /> Rango de fechas</label>
        <div className="grid grid-cols-2 gap-4">
          <input type="date" className="input" value={desde} onChange={(e) => setDesde(e.target.value)} />
          <input type="date" className="input" value={hasta} onChange={(e) => setHasta(e.target.value)} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="card">
          <div className="mb-3 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-50 text-primary-600"><ShoppingBag size={22} /></div>
            <h3 className="font-display text-lg font-semibold text-primary-900">Informe de Ventas</h3>
          </div>
          <p className="mb-4 text-sm text-gray-500">Reporte diario o por rango de fechas de todas las ventas realizadas a clientes.</p>
          <div className="flex gap-3">
            <button onClick={() => descargar('ventas', 'pdf')} disabled={descargando} className="btn-primary flex-1"><FileText size={16} /> PDF</button>
            <button onClick={() => descargar('ventas', 'excel')} disabled={descargando} className="btn-outline flex-1"><FileSpreadsheet size={16} /> Excel</button>
          </div>
        </div>

        <div className="card">
          <div className="mb-3 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-50 text-primary-600"><Truck size={22} /></div>
            <h3 className="font-display text-lg font-semibold text-primary-900">Informe de Compras</h3>
          </div>
          <p className="mb-4 text-sm text-gray-500">Reporte diario o por rango de fechas de las compras realizadas a proveedores.</p>
          <div className="flex gap-3">
            <button onClick={() => descargar('compras', 'pdf')} disabled={descargando} className="btn-primary flex-1"><FileText size={16} /> PDF</button>
            <button onClick={() => descargar('compras', 'excel')} disabled={descargando} className="btn-outline flex-1"><FileSpreadsheet size={16} /> Excel</button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
