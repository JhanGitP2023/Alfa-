import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, Search, ImagePlus } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../api/axios'
import DashboardLayout from '../../components/DashboardLayout'
import Modal from '../../components/Modal'
import ConfirmDialog from '../../components/ConfirmDialog'
import { ADMIN_LINKS, EMPLOYEE_LINKS, CATEGORIAS_ASEO } from '../../utils/navLinks'
import { useAuth } from '../../context/AuthContext'

const FORM_VACIO = {
  codigo: '', nombre: '', descripcion: '', id_categoria: '', id_proveedor: '',
  precio_compra: '', precio_venta: '', stock: '', stock_minimo: 5, presentacion: '',
}

export default function AdminProducts() {
  const { usuario } = useAuth()
  const links = usuario?.rol === 'admin' ? ADMIN_LINKS : EMPLOYEE_LINKS
  const esAdmin = usuario?.rol === 'admin'

  const [productos, setProductos] = useState([])
  const [categorias, setCategorias] = useState([])
  const [proveedores, setProveedores] = useState([])
  const [filtroCategoria, setFiltroCategoria] = useState('Todos')
  const [buscar, setBuscar] = useState('')
  const [cargando, setCargando] = useState(true)

  const [modalOpen, setModalOpen] = useState(false)
  const [editando, setEditando] = useState(null)
  const [form, setForm] = useState(FORM_VACIO)
  const [imagenFile, setImagenFile] = useState(null)
  const [guardando, setGuardando] = useState(false)

  const [confirmOpen, setConfirmOpen] = useState(false)
  const [aEliminar, setAEliminar] = useState(null)

  useEffect(() => { cargarTodo() }, [])

  async function cargarTodo() {
    setCargando(true)
    try {
      const [p, c, pr] = await Promise.all([api.get('/productos'), api.get('/categorias'), api.get('/proveedores')])
      setProductos(p.data.productos)
      setCategorias(c.data.categorias)
      setProveedores(pr.data.proveedores)
    } catch {
      toast.error('Error al cargar los datos de productos.')
    } finally {
      setCargando(false)
    }
  }

  function abrirCrear() {
    setEditando(null)
    setForm(FORM_VACIO)
    setImagenFile(null)
    setModalOpen(true)
  }

  function abrirEditar(p) {
    setEditando(p)
    setForm({
      codigo: p.codigo || '', nombre: p.nombre, descripcion: p.descripcion || '',
      id_categoria: p.id_categoria, id_proveedor: p.id_proveedor || '',
      precio_compra: p.precio_compra, precio_venta: p.precio_venta,
      stock: p.stock, stock_minimo: p.stock_minimo, presentacion: p.presentacion || '',
    })
    setImagenFile(null)
    setModalOpen(true)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setGuardando(true)
    try {
      const fd = new FormData()
      Object.entries(form).forEach(([k, v]) => fd.append(k, v ?? ''))
      if (imagenFile) fd.append('imagen', imagenFile)

      if (editando) {
        await api.put(`/productos/${editando.id_producto}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } })
        toast.success('Producto actualizado correctamente.')
      } else {
        await api.post('/productos', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
        toast.success('Producto creado correctamente.')
      }
      setModalOpen(false)
      cargarTodo()
    } catch (err) {
      toast.error(err.response?.data?.msg || 'Error al guardar el producto.')
    } finally {
      setGuardando(false)
    }
  }

  async function confirmarEliminar() {
    try {
      await api.delete(`/productos/${aEliminar.id_producto}`)
      toast.success('Producto desactivado correctamente.')
      setConfirmOpen(false)
      cargarTodo()
    } catch {
      toast.error('Error al eliminar el producto.')
    }
  }

  const filtrados = productos.filter((p) =>
    (filtroCategoria === 'Todos' || p.categoria_nombre === filtroCategoria) &&
    (p.nombre.toLowerCase().includes(buscar.toLowerCase()) || (p.codigo || '').toLowerCase().includes(buscar.toLowerCase()))
  )

  return (
    <DashboardLayout title="Gestión de Productos de Aseo" links={links}>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input className="input pl-10" placeholder="Buscar por nombre o código..." value={buscar} onChange={(e) => setBuscar(e.target.value)} />
        </div>
        <button onClick={abrirCrear} className="btn-primary"><Plus size={18} /> Nuevo Producto</button>
      </div>

      <div className="mb-5 flex flex-wrap gap-2">
        {['Todos', ...CATEGORIAS_ASEO].map((cat) => (
          <button key={cat} onClick={() => setFiltroCategoria(cat)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-all ${filtroCategoria === cat ? 'bg-primary-600 text-white' : 'bg-white text-gray-600 hover:bg-primary-50'}`}>
            {cat}
          </button>
        ))}
      </div>

      {cargando ? (
        <p className="text-center text-gray-400">Cargando productos...</p>
      ) : (
        <div className="table-wrap">
          <table className="table-base">
            <thead><tr><th>Producto</th><th>Categoría</th><th>Precio Venta</th><th>Stock</th><th>Estado</th><th>Acciones</th></tr></thead>
            <tbody>
              {filtrados.map((p) => (
                <tr key={p.id_producto}>
                  <td className="font-medium text-gray-800">{p.nombre}<br /><span className="text-xs text-gray-400">{p.codigo}</span></td>
                  <td>{p.categoria_nombre}</td>
                  <td>${Number(p.precio_venta).toLocaleString('es-CO')}</td>
                  <td>
                    <span className={`badge ${p.stock <= p.stock_minimo ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>{p.stock} und.</span>
                  </td>
                  <td><span className={`badge ${p.estado ? 'bg-primary-50 text-primary-700' : 'bg-gray-100 text-gray-500'}`}>{p.estado ? 'Activo' : 'Inactivo'}</span></td>
                  <td>
                    <div className="flex gap-2">
                      <button onClick={() => abrirEditar(p)} className="btn-ghost !p-2 bg-gray-100"><Pencil size={16} /></button>
                      {esAdmin && (
                        <button onClick={() => { setAEliminar(p); setConfirmOpen(true) }} className="btn-ghost !p-2 bg-red-50 text-red-600"><Trash2 size={16} /></button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {filtrados.length === 0 && (
                <tr><td colSpan={6} className="py-8 text-center text-gray-400">No se encontraron productos.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editando ? 'Editar Producto' : 'Nuevo Producto'} maxWidth="max-w-2xl">
        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div><label className="label">Código</label><input className="input" value={form.codigo} onChange={(e) => setForm({ ...form, codigo: e.target.value })} /></div>
          <div><label className="label">Nombre*</label><input required className="input" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} /></div>
          <div className="sm:col-span-2"><label className="label">Descripción</label><textarea rows={2} className="input" value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} /></div>

          <div>
            <label className="label">Categoría*</label>
            <select required className="input" value={form.id_categoria} onChange={(e) => setForm({ ...form, id_categoria: e.target.value })}>
              <option value="">Selecciona...</option>
              {categorias.map((c) => <option key={c.id_categoria} value={c.id_categoria}>{c.nombre}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Proveedor</label>
            <select className="input" value={form.id_proveedor} onChange={(e) => setForm({ ...form, id_proveedor: e.target.value })}>
              <option value="">Sin asignar</option>
              {proveedores.map((p) => <option key={p.id_proveedor} value={p.id_proveedor}>{p.nombre_empresa}</option>)}
            </select>
          </div>

          <div><label className="label">Precio de compra</label><input type="number" min="0" step="0.01" className="input" value={form.precio_compra} onChange={(e) => setForm({ ...form, precio_compra: e.target.value })} /></div>
          <div><label className="label">Precio de venta*</label><input required type="number" min="0" step="0.01" className="input" value={form.precio_venta} onChange={(e) => setForm({ ...form, precio_venta: e.target.value })} /></div>
          <div><label className="label">Stock</label><input type="number" min="0" className="input" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} /></div>
          <div><label className="label">Stock mínimo</label><input type="number" min="0" className="input" value={form.stock_minimo} onChange={(e) => setForm({ ...form, stock_minimo: e.target.value })} /></div>
          <div><label className="label">Presentación</label><input placeholder="Ej: 1000 ml" className="input" value={form.presentacion} onChange={(e) => setForm({ ...form, presentacion: e.target.value })} /></div>

          <div className="sm:col-span-2">
            <label className="label"><ImagePlus size={14} className="mb-0.5 mr-1 inline" /> Imagen del producto</label>
            <input type="file" accept="image/*" className="input" onChange={(e) => setImagenFile(e.target.files[0])} />
          </div>

          <button type="submit" disabled={guardando} className="btn-primary sm:col-span-2">{guardando ? 'Guardando...' : editando ? 'Actualizar Producto' : 'Crear Producto'}</button>
        </form>
      </Modal>

      <ConfirmDialog open={confirmOpen} onClose={() => setConfirmOpen(false)} onConfirm={confirmarEliminar}
        title="Desactivar producto" message={`¿Deseas desactivar "${aEliminar?.nombre}"? No aparecerá más en la tienda.`} confirmText="Sí, desactivar" />
    </DashboardLayout>
  )
}
