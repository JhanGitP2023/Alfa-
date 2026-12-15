const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api'
const API_ORIGIN = API_URL.replace(/\/api\/?$/, '')

const PLACEHOLDER = 'https://placehold.co/300x300?text=Alfa'

/**
 * Devuelve la URL correcta de la imagen de un producto, según cómo esté guardada en la BD:
 *  - "https://...blob.vercel-storage.com/..."  -> imagen subida en producción (Vercel Blob): se usa tal cual
 *  - "/uploads/archivo.png"                    -> imagen subida en desarrollo local: se sirve desde el backend
 *  - "Jabon corporal.jpeg"                     -> imagen del catálogo base: está en frontend/public/img
 */
export function imageUrl(imagen) {
  if (!imagen) return PLACEHOLDER
  if (/^https?:\/\//i.test(imagen)) return imagen
  if (imagen.startsWith('/uploads/')) return `${API_ORIGIN}${imagen}`
  return `/img/${encodeURIComponent(imagen)}`
}

export { PLACEHOLDER }
