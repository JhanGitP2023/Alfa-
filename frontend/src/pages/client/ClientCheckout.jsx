import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { CreditCard, Wallet, Banknote, Truck, CheckCircle2 } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../api/axios'
import Navbar from '../../components/Navbar'
import Footer from '../../components/Footer'
import { useCart } from '../../context/CartContext'

const METODOS = [
  { value: 'efectivo', label: 'Efectivo', icon: Banknote },
  { value: 'tarjeta', label: 'Tarjeta', icon: CreditCard },
  { value: 'transferencia', label: 'Transferencia', icon: Wallet },
  { value: 'contraentrega', label: 'Contraentrega', icon: Truck },
]

export default function ClientCheckout() {
  const { cart, total, clearCart } = useCart()
  const [metodoPago, setMetodoPago] = useState('efectivo')
  const [procesando, setProcesando] = useState(false)
  const [facturaGenerada, setFacturaGenerada] = useState(null)
  const navigate = useNavigate()

  async function confirmarCompra() {
    if (cart.length === 0) return
    setProcesando(true)
    try {
      const items = cart.map((c) => ({ id_producto: c.id_producto, cantidad: c.qty, precio_unitario: c.precio_venta }))
      const { data } = await api.post('/ventas', { items, metodo_pago: metodoPago })
      toast.success(data.msg)
      setFacturaGenerada(data)
      clearCart()
    } catch (err) {
      toast.error(err.response?.data?.msg || 'Error al procesar la compra.')
    } finally {
      setProcesando(false)
    }
  }

  function imprimirFactura(id) {
    const token = localStorage.getItem('alfa_token')
    const url = `${(import.meta.env.VITE_API_URL || 'http://localhost:4000/api')}/ventas/${id}/factura`
    fetch(url, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => res.blob())
      .then((blob) => window.open(URL.createObjectURL(blob), '_blank'))
      .catch(() => toast.error('Error al generar la factura.'))
  }

  if (facturaGenerada) {
    return (
      <div>
        <Navbar onOpenCart={() => {}} />
        <div className="mx-auto flex min-h-[70vh] max-w-lg flex-col items-center justify-center px-6 text-center">
          <CheckCircle2 size={64} className="text-green-500" />
          <h1 className="mt-4 font-display text-2xl font-bold text-gray-800">¡Compra realizada con éxito!</h1>
          <p className="mt-2 text-gray-500">Tu factura N° <strong>{facturaGenerada.numero_factura}</strong> ha sido generada.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button onClick={() => imprimirFactura(facturaGenerada.id_venta)} className="btn-primary">Imprimir factura</button>
            <Link to="/cliente/pedidos" className="btn-outline">Ver mis pedidos</Link>
            <Link to="/" className="btn-ghost bg-gray-100">Volver a la tienda</Link>
          </div>
        </div>
        <Footer />
      </div>
    )
  }

  return (
    <div>
      <Navbar onOpenCart={() => {}} />
      <div className="mx-auto max-w-4xl px-6 py-14">
        <h1 className="font-display text-3xl font-bold text-primary-900">Finalizar Compra</h1>
        <p className="mt-1 text-gray-500">Revisa tu pedido y elige el método de pago.</p>

        {cart.length === 0 ? (
          <div className="card mt-8 text-center text-gray-400">Tu carrito está vacío. <Link to="/" className="text-primary-600 hover:underline">Ir a la tienda</Link></div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <div className="table-wrap">
                <table className="table-base">
                  <thead><tr><th>Producto</th><th>Cant.</th><th>Precio</th><th>Subtotal</th></tr></thead>
                  <tbody>
                    {cart.map((item) => (
                      <tr key={item.id_producto}>
                        <td>{item.nombre}</td><td>{item.qty}</td>
                        <td>${Number(item.precio_venta).toLocaleString('es-CO')}</td>
                        <td>${(item.precio_venta * item.qty).toLocaleString('es-CO')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <h3 className="mb-3 mt-8 font-display text-lg font-semibold text-primary-900">Método de pago</h3>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {METODOS.map((m) => (
                  <button key={m.value} onClick={() => setMetodoPago(m.value)}
                    className={`flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all ${metodoPago === m.value ? 'border-primary-600 bg-primary-50' : 'border-gray-200 hover:border-primary-200'}`}>
                    <m.icon size={22} className={metodoPago === m.value ? 'text-primary-600' : 'text-gray-400'} />
                    <span className="text-sm font-medium">{m.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="card h-fit">
              <h3 className="mb-4 font-display text-lg font-semibold text-primary-900">Resumen</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-gray-500">Subtotal</span><span>${total.toLocaleString('es-CO')}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">IVA (19%)</span><span>${Math.round(total * 0.19).toLocaleString('es-CO')}</span></div>
                <div className="flex justify-between border-t border-gray-100 pt-2 text-lg font-bold text-primary-900"><span>Total</span><span>${Math.round(total * 1.19).toLocaleString('es-CO')}</span></div>
              </div>
              <button onClick={confirmarCompra} disabled={procesando} className="btn-primary mt-5 w-full">
                {procesando ? 'Procesando...' : 'Confirmar Compra'}
              </button>
            </div>
          </div>
        )}
      </div>
      <Footer />
    </div>
  )
}
