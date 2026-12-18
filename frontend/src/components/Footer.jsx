export default function Footer() {
  return (
    <footer className="bg-primary-950 text-gray-300">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-6 py-14 md:grid-cols-4 md:px-8">
        <div>
          <img src="/img/Alfaa-remo.png"    alt="Alfa" className="h-24 w-auto object-contain" onError={(e) => {
              e.target.src = "https://placehold.co"; }} />
          <p className="mt-4 text-sm leading-relaxed">
            Tu aliado de confianza en productos de aseo para el hogar, mascotas
            y la industria.
          </p>
        </div>
        <div>
          <h4 className="mb-4 font-display text-lg font-semibold text-white">
            Navegación
          </h4>
          <ul className="space-y-2 text-sm">
            <li>
              <a href="#inicio" className="hover:text-primary-300">
                Inicio
              </a>
            </li>
            <li>
              <a href="#nosotros" className="hover:text-primary-300">
                Sobre Nosotros
              </a>
            </li>
            <li>
              <a href="#productos" className="hover:text-primary-300">
                Productos
              </a>
            </li>
            <li>
              <a href="#contacto" className="hover:text-primary-300">
                Contacto
              </a>
            </li>
          </ul>
        </div>
        <div>
          <h4 className="mb-4 font-display text-lg font-semibold text-white">
            Contacto
          </h4>
          <ul className="space-y-2 text-sm">
            <li>📞 +57 301 899 9860</li>
            <li>📧 ventas@alfalimpieza.co</li>
            <li>📍 Medellín, Colombia</li>
          </ul>
        </div>
        <div>
          <h4 className="mb-4 font-display text-lg font-semibold text-white">
            Suscríbete
          </h4>
          <form
            className="flex overflow-hidden rounded-xl"
            onSubmit={(e) => e.preventDefault()}
          >
            <input
              type="email"
              placeholder="Tu correo"
              className="w-full bg-white/10 px-3 py-2 text-sm text-white placeholder-gray-400 outline-none"
            />
            <button
              type="submit"
              className="bg-primary-600 px-4 text-sm font-semibold text-white hover:bg-primary-500"
            >
              OK
            </button>
          </form>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-gray-400">
        © {new Date().getFullYear()} Alfa – El Poder de la Limpieza. Todos los
        derechos reservados.
      </div>
    </footer>
  );
}
