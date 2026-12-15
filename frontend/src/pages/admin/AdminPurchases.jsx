import { useEffect, useState } from 'react'
import { Plus, Printer, Trash2, X, Ban } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../api/axios'
import DashboardLayout from '../../components/DashboardLayout'
import Modal from '../../components/Modal'
import ConfirmDialog from '../../components/ConfirmDialog'
import { ADMIN_LINKS, EMPLOYEE_LINKS } from '../../utils/navLinks'
import { useAuth } from '../../context/AuthContext'

export default function AdminPurchases() {
  const { usuario } = useAuth()
  const links = usuario?.rol === 'admin' ? ADMIN_LINKS : EMPLOYEE_LINKS
  const esAdmin = usuario?.rol === 'admin'

  const [compras, setCompras] = useState([])
  const [proveedores, setProveedores] = useState([])
  const [productos, setProductos] = useState([])
  const [cargando, setCargando] = useState(true)

  const [modalOpen, setModalOpen] = useState(false)
  const [idProveedor, setIdProveedor] = useState('')
  const [items, setItems] = useState([])
  const [productoSel, setProductoSel] = useState('')
  const [cantidadSel, setCantidadSel] = useState(1)
  const [precioSel, setPrecioSel] = useState('')
  const [observaciones, setObservaciones] = useState('')
  const [guardando, setGuardando] = useState(false)

  const [confirmOpen, setConfirmOpen] = useState(false)
  const [aAnular, setAAnular] = useState(null)

  useEffect(() => { cargarTodo() }, [])

  async function cargarTodo() {
    setCargando(true)
    try {
      const [c, p, pr] = await Promise.all([api.get('/compras'), api.get('/proveedores'), api.get('/productos')])
      setCompras(c.data.compras)
      setProveedores(p.data.proveedores)
      setProductos(pr.data.productos)
    } catch {
      toast.error('Error al cargar las compras.')
    } finally {
      setCargando(false)
    }
  }

  function abrirCrear() {
    setIdProveedor(''); setItems([]); setProductoSel(''); setCantidadSel(1); setPrecioSel(''); setObservaciones('')
    setModalOpen(true)
  }

  function agregarItem() {
    if (!productoSel || !cantidadSel || !precioSel) {
      toast.error('Selecciona producto, cantidad y precio.')
      return
    }
    const prod = productos.find((p) => p.id_producto === Number(productoSel))
    setItems([...items, { id_producto: prod.id_producto, nombre: prod.nombre, cantidad: Number(cantidadSel), precio_unitario: Number(precioSel) }])
    setProductoSel(''); setCantidadSel(1); setPrecioSel('')
  }

  function quitarItem(idx) {
    setItems(items.filter((_, i) => i !== idx))
  }

  const totalCompra = items.reduce((sum, it) => sum + it.cantidad * it.precio_unitario, 0)

  async function registrarCompra() {
    if (!idProveedor || items.length === 0) {
      toast.error('Selecciona un proveedor y agrega al menos un producto.')
      return
    }
    setGuardando(true)
    try {
      const impuestos = Math.round(totalCompra * 0.19)
      await api.post('/compras', { id_proveedor: idProveedor, items, observaciones, impuestos })
      toast.success('Compra registrada correctamente. Stock actualizado.')
      setModalOpen(false)
      cargarTodo()
    } catch (err) {
      toast.error(err.response?.data?.msg || 'Error al registrar la compra.')
    } finally {
      setGuardando(false)
    }
  }

  function imprimirFactura(id) {
    const token = localStorage.getItem('alfa_token')
    const url = `${(import.meta.env.VITE_API_URL || 'http://localhost:4000/api')}/compras/${id}/factura`
    fetch(url, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => res.blob())
      .then((blob) => window.open(URL.createObjectURL(blob), '_blank'))
      .catch(() => toast.error('Error al generar la factura.'))
  }

  async function confirmarAnular() {
    try {
      await api.delete(`/compras/${aAnular.id_compra}`)
      toast.success('Compra anulada correctamente.')
      setConfirmOpen(false)
      cargarTodo()
    } catch {
      toast.error('Error al anular la compra.')
    }
  }

  const estadoColor = { pendiente: 'bg-amber-50 text-amber-700', pagada: 'bg-green-50 text-green-700', anulada: 'bg-red-50 text-red-700' }

  return (
    <DashboardLayout title="Gestión de Compras a Proveedores" links={links}>
      <div className="mb-5 flex justify-end">
        <button onClick={abrirCrear} className="btn-primary"><Plus size={18} /> Registrar Compra</button>
      </div>

      {cargando ? (
        <p className="text-center text-gray-400">Cargando compras...</p>
      ) : (
        <div className="table-wrap">
          <table className="table-base">
            <thead><tr><th>Factura</th><th>Proveedor</th><th>Fecha</th><th>Estado</th><th>Total</th><th>Acciones</th></tr></thead>
            <tbody>
              {compras.map((c) => (
                <tr key={c.id_compra}>
                  <td className="font-medium text-primary-700">{c.numero_factura}</td>
                  <td>{c.proveedor}</td>
                  <td>{new Date(c.fecha_compra).toLocaleDateString('es-CO')}</td>
                  <td><span className={`badge capitalize ${estadoColor[c.estado] || ''}`}>{c.estado}</span></td>
                  <td className="font-semibold">${Number(c.total).toLocaleString('es-CO')}</td>
                  <td>
                    <div className="flex gap-2">
                      <button onClick={() => imprimirFactura(c.id_compra)} className="btn-ghost !p-2 bg-primary-50 text-primary-700" title="Imprimir"><Printer size={16} /></button>
                      {esAdmin && c.estado !== 'anulada' && (
                        <button onClick={() => { setAAnular(c); setConfirmOpen(true) }} className="btn-ghost !p-2 bg-red-50 text-red-600" title="Anular"><Ban size={16} /></button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {compras.length === 0 && <tr><td colSpan={6} className="py-8 text-center text-gray-400">Aún no hay compras registradas.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Registrar Nueva Compra" maxWidth="max-w-3xl">
        <div className="space-y-4">
          <div>
            <label className="label">Proveedor*</label>
            <select className="input" value={idProveedor} onChange={(e) => setIdProveedor(e.target.value)}>
              <option value="">Selecciona un proveedor...</option>
              {proveedores.map((p) => <option key={p.id_proveedor} value={p.id_proveedor}>{p.nombre_empresa}</option>)}
            </select>
          </div>

          <div className="rounded-xl border border-gray-100 p-4">
            <p className="mb-3 text-sm font-medium text-gray-700">Agregar productos</p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
              <select className="input sm:col-span-2" value={productoSel} onChange={(e) => setProductoSel(e.target.value)}>
                <option value="">Producto...</option>
                {productos.map((p) => <option key={p.id_producto} value={p.id_producto}>{p.nombre}</option>)}
              </select>
              <input type="number" min="1" placeholder="Cantidad" className="input" value={cantidadSel} onChange={(e) => setCantidadSel(e.target.value)} />
              <input type="number" min="0" step="0.01" placeholder="Precio unit." className="input" value={precioSel} onChange={(e) => setPrecioSel(e.target.value)} />
            </div>
            <button onClick={agregarItem} type="button" className="btn-outline mt-3 !py-1.5 text-sm"><Plus size={14} /> Agregar Item</button>
          </div>

          {items.length > 0 && (
            <div className="table-wrap">
              <table className="table-base">
                <thead><tr><th>Producto</th><th>Cant.</th><th>Precio</th><th>Subtotal</th><th></th></tr></thead>
                <tbody>
                  {items.map((it, idx) => (
                    <tr key={idx}>
                      <td>{it.nombre}</td><td>{it.cantidad}</td>
                      <td>${it.precio_unitario.toLocaleString('es-CO')}</td>
                      <td>${(it.cantidad * it.precio_unitario).toLocaleString('es-CO')}</td>
                      <td><button onClick={() => quitarItem(idx)} className="text-red-500"><X size={16} /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div>
            <label className="label">Observaciones</label>
            <textarea rows={2} className="input" value={observaciones} onChange={(e) => setObservaciones(e.target.value)} />
          </div>

          <div className="flex items-center justify-between rounded-xl bg-primary-50 px-4 py-3">
            <span className="font-medium text-primary-900">Subtotal: ${totalCompra.toLocaleString('es-CO')}</span>
            <span className="font-bold text-primary-900">Total c/IVA: ${Math.round(totalCompra * 1.19).toLocaleString('es-CO')}</span>
          </div>

          <button onClick={registrarCompra} disabled={guardando} className="btn-primary w-full">{guardando ? 'Registrando...' : 'Registrar Compra'}</button>
        </div>
      </Modal>

      <ConfirmDialog open={confirmOpen} onClose={() => setConfirmOpen(false)} onConfirm={confirmarAnular}
        title="Anular compra" message={`¿Deseas anular la compra "${aAnular?.numero_factura}"?`} confirmText="Sí, anular" />
    </DashboardLayout>
  )
}
