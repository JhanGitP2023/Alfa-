import { useState } from 'react'
import { NavLink, Link, useNavigate } from 'react-router-dom'
import { Menu, X, LogOut, Home, LayoutGrid, Users, Truck, ShoppingCart, FileBarChart, PackageSearch, Receipt } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const ICONS = { LayoutGrid, Users, Truck, ShoppingCart, FileBarChart, PackageSearch, Receipt, Home }

export default function DashboardLayout({ title, links, children }) {
  const [open, setOpen] = useState(false)
  const { usuario, logout } = useAuth()
  const navigate = useNavigate()

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 transform bg-white shadow-card transition-transform lg:static lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between border-b border-gray-100 p-5">
          <Link to="/" className="flex items-center gap-2">
            <img src="/img/ALFA-remo.png" alt="Alfa" className="h-9 w-auto" onError={(e) => { e.target.src = 'https://placehold.co/100x35?text=ALFA' }} />
          </Link>
          <button onClick={() => setOpen(false)} className="rounded-lg p-1.5 hover:bg-gray-100 lg:hidden"><X size={20} /></button>
        </div>

        <div className="border-b border-gray-100 p-5">
          <p className="text-sm font-semibold text-gray-800">{usuario?.nombre} {usuario?.apellido}</p>
          <span className="badge mt-1 bg-primary-50 text-primary-700 capitalize">{usuario?.rol}</span>
        </div>

        <nav className="flex flex-col gap-1 p-4">
          {links.map((link) => {
            const Icon = ICONS[link.icon] || Home
            return (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                onClick={() => setOpen(false)}
                className={({ isActive }) => `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`}
              >
                <Icon size={18} /> {link.label}
              </NavLink>
            )
          })}
        </nav>

        <div className="absolute bottom-0 w-full border-t border-gray-100 p-4">
          <button onClick={() => { logout(); navigate('/') }} className="sidebar-link w-full text-red-600 hover:bg-red-50">
            <LogOut size={18} /> Cerrar sesión
          </button>
        </div>
      </aside>

      {open && <div onClick={() => setOpen(false)} className="fixed inset-0 z-30 bg-black/40 lg:hidden" />}

      {/* Main */}
      <div className="flex-1">
        <header className="sticky top-0 z-20 flex items-center gap-4 border-b border-gray-100 bg-white/90 px-5 py-4 backdrop-blur-md">
          <button onClick={() => setOpen(true)} className="rounded-lg p-1.5 hover:bg-gray-100 lg:hidden"><Menu size={22} /></button>
          <h1 className="font-display text-xl font-semibold text-primary-900">{title}</h1>
        </header>
        <main className="p-5 md:p-8">{children}</main>
      </div>
    </div>
  )
}
