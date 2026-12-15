import { useEffect, useState } from 'react'
import { Printer, Eye } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../api/axios'
import DashboardLayout from '../../components/DashboardLayout'
import Modal from '../../components/Modal'
import { ADMIN_LINKS, EMPLOYEE_LINKS } from '../../utils/navLinks'
import { useAuth } from '../../context/AuthContext'

export default function AdminSales() {
  const { usuario } = useAuth()
  const links = usuario?.rol === 'admin' ? ADMIN_LINKS : EMPLOYEE_LINKS

  const [ventas, setVentas] = useState([])
  const [cargando, setCargando] = useState(true)
  const [detalle, setDetalle] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)

  useEffect(() => {
    api.get('/ventas').then((res) => setVentas(res.data.ventas)).catch(() => toast.error('Error al cargar las ventas.')).finally(() => setCargando(false))
  }, [])

  async function verDetalle(id) {
    try {
      const { data } = await api.get(`/ventas/${id}`)
      setDetalle(data)
      setModalOpen(true)
    } catch {
      toast.error('No se pudo cargar el detalle de la venta.')
    }
  }

  function imprimirFactura(id) {
    const token = localStorage.getItem('alfa_token')
    const url = `${(import.meta.env.VITE_API_URL || 'http://localhost:4000/api')}/ventas/${id}/factura`
    fetch(url, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => res.blob())
      .then((blob) => window.open(URL.createObjectURL(blob), '_blank'))
      .catch(() => toast.error('Error al generar la factura.'))
  }

  const estadoColor = { pendiente: 'bg-amber-50 text-amber-700', pagada: 'bg-green-50 text-green-700', enviada: 'bg-blue-50 text-blue-700', entregada: 'bg-primary-50 text-primary-700', anulada: 'bg-red-50 text-red-700' }

  return (
    <DashboardLayout title="Ventas Realizadas" links={links}>
      {cargando ? (
        <p className="text-center text-gray-400">Cargando ventas...</p>
      ) : (
        <div className="table-wrap">
          <table className="table-base">
            <thead><tr><th>Factura</th><th>Cliente</th><th>Fecha</th><th>Estado</th><th>Total</th><th>Acciones</th></tr></thead>
            <tbody>
              {ventas.map((v) => (
                <tr key={v.id_venta}>
                  <td className="font-medium text-primary-700">{v.numero_factura}</td>
                  <td>{v.cliente}</td>
                  <td>{new Date(v.fecha_venta).toLocaleDateString('es-CO')}</td>
                  <td><span className={`badge capitalize ${estadoColor[v.estado] || ''}`}>{v.estado}</span></td>
                  <td className="font-semibold">${Number(v.total).toLocaleString('es-CO')}</td>
                  <td>
                    <div className="flex gap-2">
                      <button onClick={() => verDetalle(v.id_venta)} className="btn-ghost !p-2 bg-gray-100"><Eye size={16} /></button>
                      <button onClick={() => imprimirFactura(v.id_venta)} className="btn-ghost !p-2 bg-primary-50 text-primary-700"><Printer size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {ventas.length === 0 && <tr><td colSpan={6} className="py-8 text-center text-gray-400">Aún no hay ventas registradas.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={`Detalle de venta ${detalle?.venta?.numero_factura || ''}`}>
        {detalle && (
          <div>
            <table className="table-base w-full">
              <thead><tr><th>Producto</th><th>Cant.</th><th>Precio</th><th>Subtotal</th></tr></thead>
              <tbody>
                {detalle.detalle.map((d) => (
                  <tr key={d.id_detalle}><td>{d.nombre}</td><td>{d.cantidad}</td><td>${Number(d.precio_unitario).toLocaleString('es-CO')}</td><td>${Number(d.subtotal).toLocaleString('es-CO')}</td></tr>
                ))}
              </tbody>
            </table>
            <p className="mt-4 text-right text-lg font-bold text-primary-900">Total: ${Number(detalle.venta.total).toLocaleString('es-CO')}</p>
            <button onClick={() => imprimirFactura(detalle.venta.id_venta)} className="btn-primary mt-4 w-full"><Printer size={18} /> Imprimir Factura</button>
          </div>
        )}
      </Modal>
    </DashboardLayout>
  )
}
