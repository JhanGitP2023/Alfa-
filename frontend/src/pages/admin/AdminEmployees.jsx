import { useEffect, useState } from 'react'
import { Plus, Ban, CheckCircle, UserCog } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../api/axios'
import DashboardLayout from '../../components/DashboardLayout'
import Modal from '../../components/Modal'
import { ADMIN_LINKS } from '../../utils/navLinks'

const FORM_VACIO = { nombre: '', apellido: '', correo: '', contrasena: '', telefono: '', direccion: '', rol: 'empleado', cargo: '', salario: '', fecha_ingreso: '' }

export default function AdminEmployees() {
  const [usuarios, setUsuarios] = useState([])
  const [filtroRol, setFiltroRol] = useState('empleado')
  const [cargando, setCargando] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState(FORM_VACIO)
  const [guardando, setGuardando] = useState(false)

  useEffect(() => { cargar() }, [filtroRol])

  function cargar() {
    setCargando(true)
    api.get(`/usuarios?rol=${filtroRol}`).then((res) => setUsuarios(res.data.usuarios)).catch(() => toast.error('Error al cargar usuarios.')).finally(() => setCargando(false))
  }

  function abrirCrear() {
    setForm({ ...FORM_VACIO, rol: filtroRol === 'admin' ? 'admin' : 'empleado' })
    setModalOpen(true)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setGuardando(true)
    try {
      await api.post('/usuarios', form)
      toast.success('Usuario creado correctamente.')
      setModalOpen(false)
      cargar()
    } catch (err) {
      toast.error(err.response?.data?.msg || 'Error al crear el usuario.')
    } finally {
      setGuardando(false)
    }
  }

  async function cambiarEstado(u) {
    try {
      await api.patch(`/usuarios/${u.id_usuario}/estado`, { estado: u.estado ? 0 : 1 })
      toast.success(`Usuario ${u.estado ? 'desactivado' : 'activado'} correctamente.`)
      cargar()
    } catch {
      toast.error('Error al cambiar el estado del usuario.')
    }
  }

  return (
    <DashboardLayout title="Empleados y Usuarios" links={ADMIN_LINKS}>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-2">
          {['empleado', 'admin', 'cliente'].map((r) => (
            <button key={r} onClick={() => setFiltroRol(r)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium capitalize transition-all ${filtroRol === r ? 'bg-primary-600 text-white' : 'bg-white text-gray-600 hover:bg-primary-50'}`}>
              {r === 'admin' ? 'Administradores' : r === 'empleado' ? 'Empleados' : 'Clientes'}
            </button>
          ))}
        </div>
        {filtroRol !== 'cliente' && <button onClick={abrirCrear} className="btn-primary"><Plus size={18} /> Nuevo {filtroRol === 'admin' ? 'Admin' : 'Empleado'}</button>}
      </div>

      {cargando ? (
        <p className="text-center text-gray-400">Cargando usuarios...</p>
      ) : (
        <div className="table-wrap">
          <table className="table-base">
            <thead><tr><th>Nombre</th><th>Correo</th><th>Teléfono</th><th>Estado</th><th>Registrado</th><th>Acciones</th></tr></thead>
            <tbody>
              {usuarios.map((u) => (
                <tr key={u.id_usuario}>
                  <td className="flex items-center gap-2 font-medium text-gray-800"><UserCog size={16} className="text-primary-500" /> {u.nombre} {u.apellido}</td>
                  <td>{u.correo}</td>
                  <td>{u.telefono || '—'}</td>
                  <td><span className={`badge ${u.estado ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-500'}`}>{u.estado ? 'Activo' : 'Inactivo'}</span></td>
                  <td>{new Date(u.creado_en).toLocaleDateString('es-CO')}</td>
                  <td>
                    <button onClick={() => cambiarEstado(u)} className={`btn-ghost !p-2 ${u.estado ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`} title={u.estado ? 'Desactivar' : 'Activar'}>
                      {u.estado ? <Ban size={16} /> : <CheckCircle size={16} />}
                    </button>
                  </td>
                </tr>
              ))}
              {usuarios.length === 0 && <tr><td colSpan={6} className="py-8 text-center text-gray-400">No hay usuarios en esta categoría.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={`Nuevo ${form.rol === 'admin' ? 'Administrador' : 'Empleado'}`} maxWidth="max-w-2xl">
        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div><label className="label">Nombre*</label><input required className="input" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} /></div>
          <div><label className="label">Apellido*</label><input required className="input" value={form.apellido} onChange={(e) => setForm({ ...form, apellido: e.target.value })} /></div>
          <div><label className="label">Correo*</label><input type="email" required className="input" value={form.correo} onChange={(e) => setForm({ ...form, correo: e.target.value })} /></div>
          <div><label className="label">Contraseña*</label><input type="password" required minLength={6} className="input" value={form.contrasena} onChange={(e) => setForm({ ...form, contrasena: e.target.value })} /></div>
          <div><label className="label">Teléfono</label><input className="input" value={form.telefono} onChange={(e) => setForm({ ...form, telefono: e.target.value })} /></div>
          <div>
            <label className="label">Rol*</label>
            <select className="input" value={form.rol} onChange={(e) => setForm({ ...form, rol: e.target.value })}>
              <option value="empleado">Empleado</option>
              <option value="admin">Administrador</option>
            </select>
          </div>
          {form.rol === 'empleado' && (
            <>
              <div><label className="label">Cargo</label><input className="input" value={form.cargo} onChange={(e) => setForm({ ...form, cargo: e.target.value })} /></div>
              <div><label className="label">Salario</label><input type="number" className="input" value={form.salario} onChange={(e) => setForm({ ...form, salario: e.target.value })} /></div>
              <div><label className="label">Fecha de ingreso</label><input type="date" className="input" value={form.fecha_ingreso} onChange={(e) => setForm({ ...form, fecha_ingreso: e.target.value })} /></div>
            </>
          )}
          <div className="sm:col-span-2"><label className="label">Dirección</label><input className="input" value={form.direccion} onChange={(e) => setForm({ ...form, direccion: e.target.value })} /></div>
          <button type="submit" disabled={guardando} className="btn-primary sm:col-span-2">{guardando ? 'Creando...' : 'Crear Usuario'}</button>
        </form>
      </Modal>
    </DashboardLayout>
  )
}
