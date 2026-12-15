import { createContext, useContext, useState, useEffect } from 'react'
import api from '../api/axios'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(() => {
    const stored = localStorage.getItem('alfa_user')
    return stored ? JSON.parse(stored) : null
  })
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('alfa_token')
    if (token) {
      api.get('/auth/perfil')
        .then((res) => {
          setUsuario((prev) => ({ ...prev, ...res.data.usuario, permisos: res.data.permisos }))
        })
        .catch(() => {
          localStorage.removeItem('alfa_token')
          localStorage.removeItem('alfa_user')
          setUsuario(null)
        })
        .finally(() => setCargando(false))
    } else {
      setCargando(false)
    }
  }, [])

  function login(token, datosUsuario) {
    localStorage.setItem('alfa_token', token)
    localStorage.setItem('alfa_user', JSON.stringify(datosUsuario))
    setUsuario(datosUsuario)
  }

  function logout() {
    localStorage.removeItem('alfa_token')
    localStorage.removeItem('alfa_user')
    setUsuario(null)
  }

  function tienePermiso(permiso) {
    return usuario?.permisos?.includes(permiso) ?? false
  }

  return (
    <AuthContext.Provider value={{ usuario, login, logout, cargando, tienePermiso, estaAutenticado: !!usuario }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
