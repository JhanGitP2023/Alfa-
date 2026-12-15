import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import api from '../api/axios'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import WhatsAppButton from '../components/WhatsAppButton'
import CartSidebar from '../components/CartSidebar'
import ProductCard from '../components/ProductCard'

const SLIDES = [
  { img: '/img/Ambientador de lenceria.jpeg', alt: 'Limpieza del hogar' },
  { img: '/img/Jabon corporal.jpeg', alt: 'Aseo personal' },
  { img: '/img/Limpia juntas.jpeg', alt: 'Productos de limpieza' },
  { img: '/img/Detergente_liquido.jpeg', alt: 'Lavandería' },
]

const BENEFICIOS = [
  { titulo: 'Formulaciones Concentradas', desc: 'Mayor rendimiento y ahorro económico.' },
  { titulo: 'Aromas Duraderos', desc: 'Fragancias frescas de larga duración.' },
  { titulo: 'Efecto Antibacterial', desc: 'Elimina hasta el 99.9% de los gérmenes.' },
  { titulo: 'Ingredientes Amigables', desc: 'Fórmulas cuidando tu piel y superficies.' },
  { titulo: 'Envío Exprés', desc: 'Entregas rápidas garantizadas en tu ciudad.' },
]

const CATEGORIAS = [
  { nombre: 'Hogar', img: '/img/Ambientador de lenceria.jpeg', desc: 'Desinfectantes, cocina y limpieza.' },
  { nombre: 'Mascotas', img: '/img/Esfera blanqueadoras.jpeg', desc: 'Perfumes y cuidado especializado.' },
  { nombre: 'Aseo Personal', img: '/img/Blanqueador desinfectante.jpeg', desc: 'Jabones y productos de higiene.' },
  { nombre: 'Lavandería', img: '/img/Suavizante_textil.jpeg', desc: 'Suavizantes y detergentes.' },
  { nombre: 'Industriales', img: '/img/Desengrasante Multiusos.jpeg', desc: 'Soluciones para uso industrial.' },
]

export default function Home() {
  const [productos, setProductos] = useState([])
  const [filtro, setFiltro] = useState('Todos')
  const [slide, setSlide] = useState(0)
  const [cartOpen, setCartOpen] = useState(false)
  const [cargando, setCargando] = useState(true)
  const [contactForm, setContactForm] = useState({ nombre: '', correo: '', telefono: '', mensaje: '' })

  useEffect(() => {
    api.get('/productos?estado=1').then((res) => setProductos(res.data.productos)).catch(() => {}).finally(() => setCargando(false))
  }, [])

  useEffect(() => {
    const timer = setInterval(() => setSlide((s) => (s + 1) % SLIDES.length), 5000)
    return () => clearInterval(timer)
  }, [])

  const productosFiltrados = filtro === 'Todos' ? productos : productos.filter((p) => p.categoria_nombre === filtro)

  function handleContactSubmit(e) {
    e.preventDefault()
    toast.success('¡Mensaje enviado! Te contactaremos pronto.')
    setContactForm({ nombre: '', correo: '', telefono: '', mensaje: '' })
  }

  return (
    <div>
      <Navbar onOpenCart={() => setCartOpen(true)} />
      <CartSidebar open={cartOpen} onClose={() => setCartOpen(false)} />

      {/* HERO */}
      <section id="inicio" className="relative flex min-h-[85vh] items-center overflow-hidden">
        {SLIDES.map((s, i) => (
          <img key={i} src={s.img} alt={s.alt} onError={(e) => { e.target.style.display = 'none' }}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${i === slide ? 'opacity-100' : 'opacity-0'}`} />
        ))}
        <div className="absolute inset-0 bg-gradient-to-r from-primary-950/90 via-primary-900/70 to-primary-900/40" />

        <div className="relative z-10 mx-auto max-w-3xl px-6 py-24 text-white md:px-12">
          <span className="badge bg-white/15 text-white backdrop-blur">✨ El poder de la limpieza en tu hogar</span>
          <h1 className="mt-5 font-display text-4xl font-bold leading-tight md:text-6xl">
            Tu hogar, siempre <span className="text-primary-300">impecable</span> y fresco
          </h1>
          <p className="mt-5 max-w-xl text-lg text-gray-200">
            Ofrecemos <strong>soluciones integrales de aseo</strong> de alta calidad para el cuidado de tu hogar y tus mascotas.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <a href="#productos" className="btn-primary">Ver Productos</a>
            <a href="#contacto" className="btn-outline !border-white !text-white hover:!bg-white/10">Contáctanos</a>
          </div>
        </div>

        <div className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 gap-2">
          {SLIDES.map((_, i) => (
            <button key={i} onClick={() => setSlide(i)} className={`h-2 rounded-full transition-all ${i === slide ? 'w-6 bg-white' : 'w-2 bg-white/50'}`} />
          ))}
        </div>
      </section>

      {/* ESTADÍSTICAS */}
      <div className="grid grid-cols-2 gap-6 bg-primary-900 px-6 py-10 text-center text-white md:grid-cols-4">
        {[['+50', 'Productos disponibles'], ['+3,000', 'Clientes satisfechos'], ['24h', 'Entrega rápida'], ['100%', 'Garantía de calidad']].map(([num, label]) => (
          <div key={label}>
            <div className="font-display text-3xl font-bold text-primary-300">{num}</div>
            <div className="mt-1 text-sm text-gray-300">{label}</div>
          </div>
        ))}
      </div>

      {/* QUIÉNES SOMOS */}
      <section id="nosotros" className="mx-auto max-w-7xl px-6 py-20 md:px-8">
        <div className="mb-10 text-center">
          <span className="badge bg-primary-50 text-primary-700">Conócenos</span>
          <h2 className="mt-3 font-display text-3xl font-bold text-primary-900 md:text-4xl">Quiénes Somos y Nuestros Beneficios</h2>
        </div>
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
          <div>
            <p className="leading-relaxed text-gray-600">
              En <strong>Alfa – El Poder de la Limpieza</strong> nos dedicamos a la formulación y comercialización de
              productos de limpieza para el hogar y la industria. Buscamos ser tu aliado estratégico garantizando ambientes
              <em> saludables y relucientes</em>.
            </p>
            <h3 className="mt-6 mb-3 font-display text-lg font-semibold text-primary-900">5 Beneficios de Elegir Alfa:</h3>
            <ol className="space-y-3">
              {BENEFICIOS.map((b, i) => (
                <li key={i} className="flex gap-3">
                  <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-primary-600 text-xs font-bold text-white">{i + 1}</span>
                  <span className="text-gray-600"><strong className="text-gray-800">{b.titulo}:</strong> {b.desc}</span>
                </li>
              ))}
            </ol>
          </div>
          <div className="card !p-3">
            <h3 className="mb-3 px-2 font-display text-lg font-semibold text-primary-900">Video Alfa</h3>
            <video controls className="w-full rounded-xl">
              <source src="/video/video-alfa.mp4.mp4" type="video/mp4" />
              Tu navegador no soporta el video.
            </video>
          </div>
        </div>
      </section>

      {/* CATEGORÍAS */}
      <section id="categorias" className="bg-primary-50/50 py-20">
        <div className="mx-auto max-w-7xl px-6 md:px-8">
          <div className="mb-10 text-center">
            <span className="badge bg-primary-100 text-primary-700">Explora</span>
            <h2 className="mt-3 font-display text-3xl font-bold text-primary-900 md:text-4xl">Nuestras Categorías</h2>
            <p className="mt-2 text-gray-500">Encuentra los mejores productos para cada necesidad.</p>
          </div>
          <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-5">
            {CATEGORIAS.map((c) => (
              <a key={c.nombre} href="#productos" onClick={() => setFiltro(c.nombre)} className="card group !p-0 overflow-hidden text-center">
                <div className="aspect-square overflow-hidden">
                  <img src={c.img} alt={c.nombre} className="h-full w-full object-cover transition-transform group-hover:scale-110" onError={(e) => { e.target.src = 'https://placehold.co/200?text=Alfa' }} />
                </div>
                <div className="p-3">
                  <h3 className="font-display font-semibold text-primary-900">{c.nombre}</h3>
                  <p className="text-xs text-gray-500">{c.desc}</p>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* PRODUCTOS */}
      <section id="productos" className="mx-auto max-w-7xl px-6 py-20 md:px-8">
        <div className="mb-8 text-center">
          <span className="badge bg-primary-50 text-primary-700">Catálogo</span>
          <h2 className="mt-3 font-display text-3xl font-bold text-primary-900 md:text-4xl">Nuestros Productos</h2>
        </div>

        <div className="mb-8 flex flex-wrap justify-center gap-2">
          {['Todos', 'Hogar', 'Mascotas', 'Aseo Personal', 'Lavandería', 'Industriales'].map((cat) => (
            <button key={cat} onClick={() => setFiltro(cat)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-all ${filtro === cat ? 'bg-primary-600 text-white shadow-soft' : 'bg-white text-gray-600 hover:bg-primary-50'}`}>
              {cat}
            </button>
          ))}
        </div>

        {cargando ? (
          <p className="text-center text-gray-400">Cargando productos...</p>
        ) : productosFiltrados.length === 0 ? (
          <p className="text-center text-gray-400">No hay productos en esta categoría por el momento.</p>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {productosFiltrados.map((p) => <ProductCard key={p.id_producto} producto={p} />)}
          </div>
        )}
      </section>

      {/* ESPECIFICACIONES */}
      <section id="tabla-precios" className="bg-primary-50/50 py-20">
        <div className="mx-auto max-w-6xl px-6 md:px-8">
          <div className="mb-8 text-center">
            <span className="badge bg-primary-100 text-primary-700">Detalles</span>
            <h2 className="mt-3 font-display text-3xl font-bold text-primary-900">Tabla de Especificaciones</h2>
          </div>
          <div className="table-wrap">
            <table className="table-base">
              <thead>
                <tr><th>Código</th><th>Producto</th><th>Categoría</th><th>Presentación</th><th>Precio</th></tr>
              </thead>
              <tbody>
                {productos.map((p) => (
                  <tr key={p.id_producto}>
                    <td className="font-medium text-primary-700">{p.codigo}</td>
                    <td>{p.nombre}</td>
                    <td>{p.categoria_nombre}</td>
                    <td>{p.presentacion}</td>
                    <td>${Number(p.precio_venta).toLocaleString('es-CO')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* CONTACTO */}
      <section id="contacto" className="mx-auto max-w-7xl px-6 py-20 md:px-8">
        <div className="mb-10 text-center">
          <span className="badge bg-primary-50 text-primary-700">Atención</span>
          <h2 className="mt-3 font-display text-3xl font-bold text-primary-900">Contáctanos y Encuéntranos</h2>
        </div>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          <form onSubmit={handleContactSubmit} className="card space-y-4">
            <h3 className="font-display text-lg font-semibold text-primary-900">Envíanos un Mensaje</h3>
            <div>
              <label className="label">Nombre Completo</label>
              <input required className="input" placeholder="Ej: Juan Pérez" value={contactForm.nombre} onChange={(e) => setContactForm({ ...contactForm, nombre: e.target.value })} />
            </div>
            <div>
              <label className="label">Correo Electrónico</label>
              <input type="email" required className="input" placeholder="ejemplo@correo.com" value={contactForm.correo} onChange={(e) => setContactForm({ ...contactForm, correo: e.target.value })} />
            </div>
            <div>
              <label className="label">Teléfono</label>
              <input className="input" placeholder="Ej: 3001234567" value={contactForm.telefono} onChange={(e) => setContactForm({ ...contactForm, telefono: e.target.value })} />
            </div>
            <div>
              <label className="label">Mensaje</label>
              <textarea rows={3} className="input" placeholder="Tu mensaje..." value={contactForm.mensaje} onChange={(e) => setContactForm({ ...contactForm, mensaje: e.target.value })} />
            </div>
            <button type="submit" className="btn-primary w-full">Enviar Mensaje</button>
          </form>

          <div className="card !p-3">
            <h3 className="mb-3 px-2 font-display text-lg font-semibold text-primary-900">Ubicación</h3>
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d126916.73711932976!2d-75.64273634125732!3d6.244203173003058!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x8e4428dfb80fad05%3A0x42137cf92b5b13d0!2sMedell%C3%ADn%2C%20Antioquia!5e0!3m2!1ses!2sco!4v1700000000000!5m2!1ses!2sco"
              className="h-72 w-full rounded-xl border-0" loading="lazy" title="Mapa Medellín" />
          </div>
        </div>
      </section>

      <Footer />
      <WhatsAppButton />
    </div>
  )
}
