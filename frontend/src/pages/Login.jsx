import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, Lock, Eye, EyeOff, LogIn } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const [form, setForm] = useState({ correo: '', contrasena: '' })
  const [verPass, setVerPass] = useState(false)
  const [cargando, setCargando] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    setCargando(true)
    try {
      const { data } = await api.post('/auth/login', form)
      login(data.token, data.usuario)
      toast.success(data.msg)
      if (data.usuario.rol === 'admin') navigate('/admin')
      else if (data.usuario.rol === 'empleado') navigate('/empleado')
      else navigate('/cliente')
    } catch (err) {
      toast.error(err.response?.data?.msg || 'Error al iniciar sesión.')
    } finally {
      setCargando(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-primary-900 via-primary-800 to-primary-600 px-4 py-10">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl animate-slide-up">
        <div className="mb-6 text-center">
          <img src="/img/ALFA-remo.png" alt="Alfa" className="mx-auto h-12 w-auto" onError={(e) => { e.target.src = 'https://placehold.co/120x40?text=ALFA' }} />
          <h1 className="mt-4 font-display text-2xl font-bold text-primary-900">Bienvenido de nuevo</h1>
          <p className="mt-1 text-sm text-gray-500">Inicia sesión para continuar</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Correo electrónico</label>
            <div className="relative">
              <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input type="email" required className="input pl-10" placeholder="tucorreo@ejemplo.com"
                value={form.correo} onChange={(e) => setForm({ ...form, correo: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="label">Contraseña</label>
            <div className="relative">
              <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input type={verPass ? 'text' : 'password'} required className="input pl-10 pr-10" placeholder="••••••••"
                value={form.contrasena} onChange={(e) => setForm({ ...form, contrasena: e.target.value })} />
              <button type="button" onClick={() => setVerPass(!verPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                {verPass ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button type="submit" disabled={cargando} className="btn-primary w-full">
            <LogIn size={18} /> {cargando ? 'Ingresando...' : 'Iniciar sesión'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-500">
          ¿No tienes cuenta? <Link to="/register" className="font-semibold text-primary-600 hover:underline">Regístrate aquí</Link>
        </p>
        <p className="mt-2 text-center text-sm">
          <Link to="/" className="text-gray-400 hover:text-primary-600">← Volver a la tienda</Link>
        </p>
      </div>
    </div>
  )
}
