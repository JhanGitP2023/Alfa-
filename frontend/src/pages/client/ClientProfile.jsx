import { useState } from 'react'
import { User, Save } from 'lucide-react'
import toast from 'react-hot-toast'
import DashboardLayout from '../../components/DashboardLayout'
import { CLIENT_LINKS } from '../../utils/navLinks'
import { useAuth } from '../../context/AuthContext'

export default function ClientProfile() {
  const { usuario } = useAuth()
  const [form, setForm] = useState({
    nombre: usuario?.nombre || '', apellido: usuario?.apellido || '',
    correo: usuario?.correo || '', telefono: usuario?.telefono || '',
  })

  function handleSubmit(e) {
    e.preventDefault()
    toast.success('Los cambios de perfil se guardarán próximamente.')
  }

  return (
    <DashboardLayout title="Mi Perfil" links={CLIENT_LINKS}>
      <div className="card max-w-xl">
        <div className="mb-6 flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary-100 text-primary-700"><User size={32} /></div>
          <div>
            <h3 className="font-display text-lg font-semibold text-gray-800">{usuario?.nombre} {usuario?.apellido}</h3>
            <span className="badge bg-primary-50 text-primary-700 capitalize">{usuario?.rol}</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div><label className="label">Nombre</label><input className="input" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} /></div>
          <div><label className="label">Apellido</label><input className="input" value={form.apellido} onChange={(e) => setForm({ ...form, apellido: e.target.value })} /></div>
          <div className="sm:col-span-2"><label className="label">Correo</label><input disabled className="input bg-gray-50" value={form.correo} /></div>
          <div className="sm:col-span-2"><label className="label">Teléfono</label><input className="input" value={form.telefono} onChange={(e) => setForm({ ...form, telefono: e.target.value })} /></div>
          <button type="submit" className="btn-primary sm:col-span-2"><Save size={18} /> Guardar cambios</button>
        </form>
      </div>
    </DashboardLayout>
  )
}
