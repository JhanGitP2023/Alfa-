import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ShoppingCart, Menu, X, User, LogOut, LayoutDashboard } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'

const NAV_LINKS = [
  { href: '#inicio', label: 'Inicio' },
  { href: '#nosotros', label: 'Quiénes Somos' },
  { href: '#productos', label: 'Productos' },
  { href: '#tabla-precios', label: 'Especificaciones' },
  { href: '#contacto', label: 'Contacto' },
]

export default function Navbar({ onOpenCart }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const { usuario, estaAutenticado, logout } = useAuth()
  const { count } = useCart()
  const navigate = useNavigate()

  const dashboardPath = usuario?.rol === 'admin' ? '/admin' : usuario?.rol === 'empleado' ? '/empleado' : '/cliente'

  return (
    <header className="sticky top-0 z-40 border-b border-gray-100 bg-white/90 backdrop-blur-md">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 md:px-8">
        <Link to="/" className="flex items-center gap-2">
          <img src="/img/ALFA-remo.png" alt="Alfa" className="h-14 w-auto" onError={(e) => { e.target.src = 'https://placehold.co/120x40?text=ALFA' }} />
        </Link>

        <ul className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="text-sm font-medium text-gray-600 transition-colors hover:text-primary-600">{l.label}</a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <button onClick={onOpenCart} className="relative rounded-xl p-2.5 text-gray-600 transition-colors hover:bg-primary-50 hover:text-primary-600" aria-label="Carrito">
            <ShoppingCart size={22} />
            {count > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary-600 text-[11px] font-bold text-white">{count}</span>
            )}
          </button>

          {estaAutenticado ? (
            <div className="relative hidden md:block">
              <button onClick={() => setUserMenuOpen(!userMenuOpen)} className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-gray-700 hover:bg-primary-50">
                <User size={18} /> {usuario.nombre}
              </button>
              {userMenuOpen && (
                <div className="absolute right-0 top-full mt-2 w-48 rounded-xl border border-gray-100 bg-white p-2 shadow-card animate-fade-in">
                  <button onClick={() => { navigate(dashboardPath); setUserMenuOpen(false) }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-primary-50">
                    <LayoutDashboard size={16} /> Mi panel
                  </button>
                  <button onClick={() => { logout(); navigate('/'); setUserMenuOpen(false) }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50">
                    <LogOut size={16} /> Cerrar sesión
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="btn-primary hidden !py-2 !px-4 text-sm md:inline-flex">Iniciar sesión</Link>
          )}

          <button className="rounded-xl p-2.5 text-gray-600 hover:bg-primary-50 md:hidden" onClick={() => setMenuOpen(!menuOpen)} aria-label="Menú">
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div className="border-t border-gray-100 bg-white px-4 py-3 md:hidden animate-slide-up">
          {NAV_LINKS.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setMenuOpen(false)} className="block rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-primary-50">{l.label}</a>
          ))}
          {estaAutenticado ? (
            <>
              <Link to={dashboardPath} onClick={() => setMenuOpen(false)} className="block rounded-lg px-3 py-2.5 text-sm font-medium text-primary-700 hover:bg-primary-50">Mi panel</Link>
              <button onClick={() => { logout(); navigate('/'); setMenuOpen(false) }} className="block w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium text-red-600 hover:bg-red-50">Cerrar sesión</button>
            </>
          ) : (
            <Link to="/login" onClick={() => setMenuOpen(false)} className="mt-1 block rounded-lg bg-primary-600 px-3 py-2.5 text-center text-sm font-medium text-white">Iniciar sesión</Link>
          )}
        </div>
      )}
    </header>
  )
}
