import { createContext, useContext, useState, useEffect } from 'react'
import toast from 'react-hot-toast'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => {
    const stored = localStorage.getItem('alfa_cart')
    return stored ? JSON.parse(stored) : []
  })

  useEffect(() => {
    localStorage.setItem('alfa_cart', JSON.stringify(cart))
  }, [cart])

  function addToCart(producto) {
    setCart((prev) => {
      const existente = prev.find((p) => p.id_producto === producto.id_producto)
      if (existente) {
        if (existente.qty >= producto.stock) {
          toast.error('No hay más stock disponible de este producto.')
          return prev
        }
        return prev.map((p) => p.id_producto === producto.id_producto ? { ...p, qty: p.qty + 1 } : p)
      }
      return [...prev, { ...producto, qty: 1 }]
    })
    toast.success(`${producto.nombre} agregado al carrito`)
  }

  function updateQty(id_producto, qty) {
    if (qty <= 0) return removeFromCart(id_producto)
    setCart((prev) => prev.map((p) => p.id_producto === id_producto ? { ...p, qty } : p))
  }

  function removeFromCart(id_producto) {
    setCart((prev) => prev.filter((p) => p.id_producto !== id_producto))
  }

  function clearCart() {
    setCart([])
  }

  const total = cart.reduce((sum, p) => sum + p.precio_venta * p.qty, 0)
  const count = cart.reduce((sum, p) => sum + p.qty, 0)

  return (
    <CartContext.Provider value={{ cart, addToCart, updateQty, removeFromCart, clearCart, total, count }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  return useContext(CartContext)
}
