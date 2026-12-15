import { Plus } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { imageUrl, PLACEHOLDER } from '../utils/imageUrl'

export default function ProductCard({ producto }) {
  const { addToCart } = useCart()
  const sinStock = producto.stock <= 0

  const imgSrc = imageUrl(producto.imagen)

  return (
    <div className="card group relative flex flex-col overflow-hidden !p-0 animate-fade-in">
      {sinStock && (
        <span className="badge absolute left-3 top-3 z-10 bg-gray-800 text-white">Agotado</span>
      )}
      <div className="aspect-square w-full overflow-hidden bg-primary-50">
        <img
          src={imgSrc}
          alt={producto.nombre}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          onError={(e) => { e.target.onerror = null; e.target.src = PLACEHOLDER }}
        />
      </div>
      <div className="flex flex-1 flex-col p-4">
        <span className="text-xs font-semibold uppercase tracking-wide text-primary-600">{producto.categoria_nombre}</span>
        <h3 className="mt-1 line-clamp-1 font-display text-lg font-semibold text-gray-800">{producto.nombre}</h3>
        <p className="mt-1 line-clamp-2 flex-1 text-sm text-gray-500">{producto.descripcion}</p>
        <div className="mt-3 flex items-center justify-between">
          <span className="text-lg font-bold text-primary-900">${Number(producto.precio_venta).toLocaleString('es-CO')}</span>
          <button
            onClick={() => addToCart(producto)}
            disabled={sinStock}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-600 text-white shadow-soft transition-transform hover:scale-110 disabled:cursor-not-allowed disabled:bg-gray-300"
            aria-label="Agregar al carrito"
          >
            <Plus size={20} />
          </button>
        </div>
      </div>
    </div>
  )
}
