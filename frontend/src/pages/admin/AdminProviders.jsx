import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, Search, Building2 } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../api/axios'
import DashboardLayout from '../../components/DashboardLayout'
import Modal from '../../components/Modal'
import ConfirmDialog from '../../components/ConfirmDialog'
import { ADMIN_LINKS, EMPLOYEE_LINKS, CATEGORIAS_ASEO } from '../../utils/navLinks'
import { useAuth } from '../../context/AuthContext'

const FORM_VACIO = { nombre_empresa: '', nit: '', nombre_contacto: '', telefono: '', correo: '', direccion: '', ciudad: '', categoria_suministro: '' }

export default function AdminProviders() {
  const { usuario } = useAuth()
  const links = usuario?.rol === 'admin' ? ADMIN_LINKS : EMPLOYEE_LINKS
  const esAdmin = usuario?.rol === 'admin'

  const [proveedores, setProveedores] = useState([])
  const [buscar, setBuscar] = useState('')
  const [cargando, setCargando] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editando, setEditando] = useState(null)
  const [form, setForm] = useState(FORM_VACIO)
  const [guardando, setGuardando] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [aEliminar, setAEliminar] = useState(null)

  useEffect(() => { cargar() }, [])

  function cargar() {
    setCargando(true)
    api.get('/proveedores').then((res) => setProveedores(res.data.proveedores)).catch(() => toast.error('Error al cargar proveedores.')).finally(() => setCargando(false))
  }

  function abrirCrear() { setEditando(null); setForm(FORM_VACIO); setModalOpen(true) }
  function abrirEditar(p) { setEditando(p); setForm({ ...FORM_VACIO, ...p }); setModalOpen(true) }

  async function handleSubmit(e) {
    e.preventDefault()
    setGuardando(true)
    try {
      if (editando) {
        await api.put(`/proveedores/${editando.id_proveedor}`, form)
        toast.success('Proveedor actualizado correctamente.')
      } else {
        await api.post('/proveedores', form)
        toast.success('Proveedor creado correctamente.')
      }
      setModalOpen(false)
      cargar()
    } catch (err) {
      toast.error(err.response?.data?.msg || 'Error al guardar el proveedor.')
    } finally {
      setGuardando(false)
    }
  }

  async function confirmarEliminar() {
    try {
      await api.delete(`/proveedores/${aEliminar.id_proveedor}`)
      toast.success('Proveedor desactivado correctamente.')
      setConfirmOpen(false)
      cargar()
    } catch {
      toast.error('Error al eliminar el proveedor.')
    }
  }

  const filtrados = proveedores.filter((p) => p.nombre_empresa.toLowerCase().includes(buscar.toLowerCase()) || (p.nit || '').includes(buscar))

  return (
    <DashboardLayout title="Gestión de Proveedores" links={links}>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input className="input pl-10" placeholder="Buscar por empresa o NIT..." value={buscar} onChange={(e) => setBuscar(e.target.value)} />
        </div>
        <button onClick={abrirCrear} className="btn-primary"><Plus size={18} /> Nuevo Proveedor</button>
      </div>

      {cargando ? (
        <p className="text-center text-gray-400">Cargando proveedores...</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtrados.map((p) => (
            <div key={p.id_proveedor} className="card">
              <div className="flex items-start justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-50 text-primary-600"><Building2 size={22} /></div>
                <span className={`badge ${p.estado ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-500'}`}>{p.estado ? 'Activo' : 'Inactivo'}</span>
              </div>
              <h3 className="mt-3 font-semibold text-gray-800">{p.nombre_empresa}</h3>
              <p className="text-xs text-gray-400">NIT: {p.nit || 'N/A'}</p>
              <div className="mt-2 space-y-1 text-sm text-gray-500">
                <p>👤 {p.nombre_contacto || '—'}</p>
                <p>📞 {p.telefono || '—'}</p>
                <p>📦 {p.categoria_suministro || '—'}</p>
              </div>
              <div className="mt-4 flex gap-2">
                <button onClick={() => abrirEditar(p)} className="btn-ghost flex-1 bg-gray-100"><Pencil size={16} /> Editar</button>
                {esAdmin && <button onClick={() => { setAEliminar(p); setConfirmOpen(true) }} className="btn-ghost bg-red-50 text-red-600"><Trash2 size={16} /></button>}
              </div>
            </div>
          ))}
          {filtrados.length === 0 && <p className="col-span-full py-8 text-center text-gray-400">No se encontraron proveedores.</p>}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editando ? 'Editar Proveedor' : 'Nuevo Proveedor'} maxWidth="max-w-2xl">
        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><label className="label">Nombre de la empresa*</label><input required className="input" value={form.nombre_empresa} onChange={(e) => setForm({ ...form, nombre_empresa: e.target.value })} /></div>
          <div><label className="label">NIT</label><input className="input" value={form.nit} onChange={(e) => setForm({ ...form, nit: e.target.value })} /></div>
          <div><label className="label">Nombre de contacto</label><input className="input" value={form.nombre_contacto} onChange={(e) => setForm({ ...form, nombre_contacto: e.target.value })} /></div>
          <div><label className="label">Teléfono</label><input className="input" value={form.telefono} onChange={(e) => setForm({ ...form, telefono: e.target.value })} /></div>
          <div><label className="label">Correo</label><input type="email" className="input" value={form.correo} onChange={(e) => setForm({ ...form, correo: e.target.value })} /></div>
          <div><label className="label">Ciudad</label><input className="input" value={form.ciudad} onChange={(e) => setForm({ ...form, ciudad: e.target.value })} /></div>
          <div>
            <label className="label">Categoría de suministro</label>
            <select className="input" value={form.categoria_suministro} onChange={(e) => setForm({ ...form, categoria_suministro: e.target.value })}>
              <option value="">Selecciona...</option>
              {CATEGORIAS_ASEO.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="sm:col-span-2"><label className="label">Dirección</label><input className="input" value={form.direccion} onChange={(e) => setForm({ ...form, direccion: e.target.value })} /></div>
          <button type="submit" disabled={guardando} className="btn-primary sm:col-span-2">{guardando ? 'Guardando...' : editando ? 'Actualizar Proveedor' : 'Crear Proveedor'}</button>
        </form>
      </Modal>

      <ConfirmDialog open={confirmOpen} onClose={() => setConfirmOpen(false)} onConfirm={confirmarEliminar}
        title="Desactivar proveedor" message={`¿Deseas desactivar "${aEliminar?.nombre_empresa}"?`} confirmText="Sí, desactivar" />
    </DashboardLayout>
  )
}
