import { useState } from 'react'
import { FileText, FileSpreadsheet, Calendar } from 'lucide-react'
import toast from 'react-hot-toast'
import DashboardLayout from '../../components/DashboardLayout'
import { CLIENT_LINKS } from '../../utils/navLinks'

function hoy() { return new Date().toISOString().slice(0, 10) }

export default function ClientReports() {
  const [desde, setDesde] = useState(hoy())
  const [hasta, setHasta] = useState(hoy())
  const [descargando, setDescargando] = useState(false)

  async function descargar(formato) {
    setDescargando(true)
    try {
      const token = localStorage.getItem('alfa_token')
      const base = import.meta.env.VITE_API_URL || 'http://localhost:4000/api'
      const url = `${base}/reportes/ventas/${formato}?desde=${desde}&hasta=${hasta}`
      const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } })
      if (!res.ok) throw new Error()
      const blob = await res.blob()
      const link = document.createElement('a')
      link.href = URL.createObjectURL(blob)
      link.download = `mis_compras_${desde}_${hasta}.${formato === 'pdf' ? 'pdf' : 'xlsx'}`
      link.click()
      toast.success('Reporte descargado correctamente.')
    } catch {
      toast.error('Error al generar el reporte.')
    } finally {
      setDescargando(false)
    }
  }

  return (
    <DashboardLayout title="Mis Reportes" links={CLIENT_LINKS}>
      <div className="card max-w-xl">
        <h3 className="mb-1 font-display text-lg font-semibold text-primary-900">Informe de mis compras</h3>
        <p className="mb-5 text-sm text-gray-500">Selecciona el rango de fechas y descarga tu informe en el formato que prefieras.</p>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="label"><Calendar size={14} className="mb-0.5 mr-1 inline" /> Desde</label>
            <input type="date" className="input" value={desde} onChange={(e) => setDesde(e.target.value)} />
          </div>
          <div>
            <label className="label"><Calendar size={14} className="mb-0.5 mr-1 inline" /> Hasta</label>
            <input type="date" className="input" value={hasta} onChange={(e) => setHasta(e.target.value)} />
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button onClick={() => descargar('pdf')} disabled={descargando} className="btn-primary flex-1">
            <FileText size={18} /> Descargar PDF
          </button>
          <button onClick={() => descargar('excel')} disabled={descargando} className="btn-outline flex-1">
            <FileSpreadsheet size={18} /> Descargar Excel
          </button>
        </div>
      </div>
    </DashboardLayout>
  )
}
