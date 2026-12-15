import { useEffect, useState } from 'react'
import { Printer, Eye } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../api/axios'
import DashboardLayout from '../../components/DashboardLayout'
import Modal from '../../components/Modal'
import { CLIENT_LINKS } from '../../utils/navLinks'

export default function ClientOrders() {
  const [ventas, setVentas] = useState([])
  const [cargando, setCargando] = useState(true)
  const [detalle, setDetalle] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)

  useEffect(() => { cargarVentas() }, [])

  function cargarVentas() {
    setCargando(true)
    api.get('/ventas').then((res) => setVentas(res.data.ventas)).catch(() => toast.error('Error al cargar tus pedidos.')).finally(() => setCargando(false))
  }

  async function verDetalle(id) {
    try {
      const { data } = await api.get(`/ventas/${id}`)
      setDetalle(data)
      setModalOpen(true)
    } catch {
      toast.error('No se pudo cargar el detalle del pedido.')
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
    <DashboardLayout title="Mis Pedidos y Facturas" links={CLIENT_LINKS}>
      {cargando ? (
        <p className="text-center text-gray-400">Cargando pedidos...</p>
      ) : ventas.length === 0 ? (
        <div className="card text-center text-gray-400">Aún no has realizado ningún pedido. ¡Explora nuestro catálogo!</div>
      ) : (
        <div className="table-wrap">
          <table className="table-base">
            <thead><tr><th>Factura</th><th>Fecha</th><th>Método de pago</th><th>Estado</th><th>Total</th><th>Acciones</th></tr></thead>
            <tbody>
              {ventas.map((v) => (
                <tr key={v.id_venta}>
                  <td className="font-medium text-primary-700">{v.numero_factura}</td>
                  <td>{new Date(v.fecha_venta).toLocaleString('es-CO')}</td>
                  <td className="capitalize">{v.metodo_pago}</td>
                  <td><span className={`badge capitalize ${estadoColor[v.estado] || ''}`}>{v.estado}</span></td>
                  <td className="font-semibold">${Number(v.total).toLocaleString('es-CO')}</td>
                  <td>
                    <div className="flex gap-2">
                      <button onClick={() => verDetalle(v.id_venta)} className="btn-ghost !p-2 bg-gray-100" title="Ver detalle"><Eye size={16} /></button>
                      <button onClick={() => imprimirFactura(v.id_venta)} className="btn-ghost !p-2 bg-primary-50 text-primary-700" title="Imprimir factura"><Printer size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={`Detalle del pedido ${detalle?.venta?.numero_factura || ''}`}>
        {detalle && (
          <div>
            <div className="mb-4 grid grid-cols-2 gap-3 text-sm">
              <p><span className="text-gray-500">Fecha:</span> {new Date(detalle.venta.fecha_venta).toLocaleString('es-CO')}</p>
              <p><span className="text-gray-500">Estado:</span> <span className="capitalize">{detalle.venta.estado}</span></p>
            </div>
            <table className="table-base w-full">
              <thead><tr><th>Producto</th><th>Cant.</th><th>Precio</th><th>Subtotal</th></tr></thead>
              <tbody>
                {detalle.detalle.map((d) => (
                  <tr key={d.id_detalle}>
                    <td>{d.nombre}</td><td>{d.cantidad}</td>
                    <td>${Number(d.precio_unitario).toLocaleString('es-CO')}</td>
                    <td>${Number(d.subtotal).toLocaleString('es-CO')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="mt-4 space-y-1 text-right text-sm">
              <p>Subtotal: <strong>${Number(detalle.venta.subtotal).toLocaleString('es-CO')}</strong></p>
              <p>Impuestos: <strong>${Number(detalle.venta.impuestos).toLocaleString('es-CO')}</strong></p>
              <p className="text-lg text-primary-700">Total: <strong>${Number(detalle.venta.total).toLocaleString('es-CO')}</strong></p>
            </div>
            <button onClick={() => imprimirFactura(detalle.venta.id_venta)} className="btn-primary mt-4 w-full"><Printer size={18} /> Imprimir Factura</button>
          </div>
        )}
      </Modal>
    </DashboardLayout>
  )
}
