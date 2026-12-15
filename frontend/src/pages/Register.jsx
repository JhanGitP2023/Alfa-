import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { UserPlus } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'

const initialForm = {
  nombre: '', apellido: '', correo: '', contrasena: '', confirmar: '',
  telefono: '', direccion: '', tipo_documento: 'CC', documento: '', ciudad: '',
}

export default function Register() {
  const [form, setForm] = useState(initialForm)
  const [cargando, setCargando] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (form.contrasena !== form.confirmar) {
      toast.error('Las contraseñas no coinciden.')
      return
    }
    setCargando(true)
    try {
      const { confirmar, ...payload } = form
      const { data } = await api.post('/auth/register', payload)
      login(data.token, data.usuario)
      toast.success(data.msg)
      navigate('/cliente')
    } catch (err) {
      toast.error(err.response?.data?.msg || 'Error al registrar la cuenta.')
    } finally {
      setCargando(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-primary-900 via-primary-800 to-primary-600 px-4 py-10">
      <div className="w-full max-w-2xl rounded-3xl bg-white p-8 shadow-2xl animate-slide-up">
        <div className="mb-6 text-center">
          <img src="/img/ALFA-remo.png" alt="Alfa" className="mx-auto h-12 w-auto" onError={(e) => { e.target.src = 'https://placehold.co/120x40?text=ALFA' }} />
          <h1 className="mt-4 font-display text-2xl font-bold text-primary-900">Crea tu cuenta de cliente</h1>
          <p className="mt-1 text-sm text-gray-500">Regístrate y disfruta de nuestros productos de aseo</p>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="label">Nombre*</label>
            <input name="nombre" required className="input" value={form.nombre} onChange={handleChange} />
          </div>
          <div>
            <label className="label">Apellido*</label>
            <input name="apellido" required className="input" value={form.apellido} onChange={handleChange} />
          </div>
          <div>
            <label className="label">Correo electrónico*</label>
            <input type="email" name="correo" required className="input" value={form.correo} onChange={handleChange} />
          </div>
          <div>
            <label className="label">Teléfono</label>
            <input name="telefono" className="input" value={form.telefono} onChange={handleChange} />
          </div>
          <div>
            <label className="label">Tipo de documento</label>
            <select name="tipo_documento" className="input" value={form.tipo_documento} onChange={handleChange}>
              <option value="CC">Cédula de Ciudadanía</option>
              <option value="CE">Cédula de Extranjería</option>
              <option value="TI">Tarjeta de Identidad</option>
              <option value="PAS">Pasaporte</option>
            </select>
          </div>
          <div>
            <label className="label">Número de documento</label>
            <input name="documento" className="input" value={form.documento} onChange={handleChange} />
          </div>
          <div>
            <label className="label">Ciudad</label>
            <input name="ciudad" className="input" value={form.ciudad} onChange={handleChange} />
          </div>
          <div>
            <label className="label">Dirección</label>
            <input name="direccion" className="input" value={form.direccion} onChange={handleChange} />
          </div>
          <div>
            <label className="label">Contraseña*</label>
            <input type="password" name="contrasena" required minLength={6} className="input" value={form.contrasena} onChange={handleChange} />
          </div>
          <div>
            <label className="label">Confirmar contraseña*</label>
            <input type="password" name="confirmar" required minLength={6} className="input" value={form.confirmar} onChange={handleChange} />
          </div>

          <button type="submit" disabled={cargando} className="btn-primary col-span-1 mt-2 md:col-span-2">
            <UserPlus size={18} /> {cargando ? 'Creando cuenta...' : 'Registrarme'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-500">
          ¿Ya tienes cuenta? <Link to="/login" className="font-semibold text-primary-600 hover:underline">Inicia sesión</Link>
        </p>
      </div>
    </div>
  )
}
