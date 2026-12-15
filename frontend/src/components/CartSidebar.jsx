import { X, Minus, Plus, Trash2, ShoppingBag } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import { imageUrl, PLACEHOLDER } from '../utils/imageUrl'

export default function CartSidebar({ open, onClose }) {
  const { cart, updateQty, removeFromCart, total } = useCart()
  const { estaAutenticado, usuario } = useAuth()
  const navigate = useNavigate()

  function irAPagar() {
    if (!estaAutenticado) {
      toast('Inicia sesión para completar tu compra', { icon: '🔒' })
      onClose()
      navigate('/login')
      return
    }
    if (usuario.rol !== 'cliente') {
      toast.error('Solo los clientes pueden realizar compras desde la tienda.')
      return
    }
    onClose()
    navigate('/cliente/checkout')
  }

  return (
    <>
      <div onClick={onClose} className={`fixed inset-0 z-50 bg-black/40 transition-opacity ${open ? 'opacity-100' : 'pointer-events-none opacity-0'}`} />
      <div className={`fixed right-0 top-0 z-50 h-full w-full max-w-sm transform bg-white shadow-2xl transition-transform duration-300 ${open ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="flex items-center justify-between border-b border-gray-100 p-5">
          <h3 className="flex items-center gap-2 font-display text-xl font-semibold text-primary-900"><ShoppingBag size={22} /> Mi Carrito</h3>
          <button onClick={onClose} className="rounded-lg p-1.5 hover:bg-gray-100"><X size={20} /></button>
        </div>

        <div className="flex h-[calc(100%-180px)] flex-col gap-4 overflow-y-auto p-5">
          {cart.length === 0 ? (
            <p className="mt-10 text-center text-sm text-gray-400">Tu carrito está vacío.</p>
          ) : cart.map((item) => (
            <div key={item.id_producto} className="flex gap-3 rounded-xl border border-gray-100 p-3">
              <img
                src={imageUrl(item.imagen)}
                onError={(e) => { e.target.onerror = null; e.target.src = PLACEHOLDER }}
                alt={item.nombre} className="h-16 w-16 rounded-lg object-cover" />
              <div className="flex-1">
                <p className="line-clamp-1 text-sm font-medium text-gray-800">{item.nombre}</p>
                <p className="text-sm font-semibold text-primary-700">${Number(item.precio_venta).toLocaleString('es-CO')}</p>
                <div className="mt-1 flex items-center gap-2">
                  <button onClick={() => updateQty(item.id_producto, item.qty - 1)} className="rounded-md bg-gray-100 p-1 hover:bg-gray-200"><Minus size={14} /></button>
                  <span className="w-6 text-center text-sm">{item.qty}</span>
                  <button onClick={() => updateQty(item.id_producto, item.qty + 1)} className="rounded-md bg-gray-100 p-1 hover:bg-gray-200"><Plus size={14} /></button>
                  <button onClick={() => removeFromCart(item.id_producto)} className="ml-auto rounded-md p-1 text-red-500 hover:bg-red-50"><Trash2 size={16} /></button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {cart.length > 0 && (
          <div className="absolute bottom-0 w-full border-t border-gray-100 bg-white p-5">
            <div className="mb-3 flex items-center justify-between text-lg font-bold text-primary-900">
              <span>Total:</span>
              <span>${total.toLocaleString('es-CO')}</span>
            </div>
            <button onClick={irAPagar} className="btn-primary w-full">Proceder al pago →</button>
          </div>
        )}
      </div>
    </>
  )
}
