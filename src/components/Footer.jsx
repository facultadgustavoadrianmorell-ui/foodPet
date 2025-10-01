// src/components/Footer.jsx - OPTIMIZADO MÓVIL
export default function Footer() {
  return (
    <footer className="bg-sky-900 text-white">
      {/* Newsletter */}
      <div className="border-b border-sky-700">
        <div className="container mx-auto px-3 sm:px-4 py-6 sm:py-8">
          <div className="text-center max-w-2xl mx-auto">
            <h3 className="text-lg sm:text-xl font-bold mb-2">¡No te pierdas las ofertas!</h3>
            <p className="text-sky-200 text-sm sm:text-base mb-4">Suscríbete para recibir descuentos exclusivos</p>
            <div className="flex flex-col sm:flex-row gap-2 max-w-md mx-auto">
              <input
                type="email"
                placeholder="Tu email"
                className="flex-1 px-3 py-2 rounded text-gray-800 text-sm"
              />
              <button className="bg-orange-500 hover:bg-orange-600 px-4 py-2 rounded font-semibold text-sm whitespace-nowrap">
                Suscribirse
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer */}
      <div className="container mx-auto px-3 sm:px-4 py-6 sm:py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          {/* Logo y descripción */}
          <div className="sm:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xl font-bold">PetFood</span>
            </div>
            <p className="text-sky-200 text-sm mb-4">
              Tu tienda de confianza para alimentos y accesorios premium para mascotas.
            </p>
            <div className="flex space-x-3">
              {/* Iconos de redes sociales */}
              {['📘', '📷', '🐦', '📺'].map((icon, index) => (
                <button key={index} className="text-lg hover:text-orange-400 transition">
                  {icon}
                </button>
              ))}
            </div>
          </div>

          {/* Enlaces rápidos */}
          <div>
            <h4 className="font-semibold mb-3 text-sm sm:text-base">Enlaces Rápidos</h4>
            <ul className="space-y-2 text-sm">
              {['Inicio', 'Catálogo', 'Ofertas', 'Nosotros'].map((item) => (
                <li key={item}>
                  <a href="#" className="text-sky-200 hover:text-white transition text-xs sm:text-sm">
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Soporte */}
          <div>
            <h4 className="font-semibold mb-3 text-sm sm:text-base">Soporte</h4>
            <ul className="space-y-2 text-sm">
              {['Centro de ayuda', 'Contacto', 'Envíos', 'Devoluciones'].map((item) => (
                <li key={item}>
                  <a href="#" className="text-sky-200 hover:text-white transition text-xs sm:text-sm">
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contacto */}
          <div>
            <h4 className="font-semibold mb-3 text-sm sm:text-base">Contacto</h4>
            <div className="space-y-2 text-sm">
              <p className="text-sky-200 text-xs sm:text-sm">📞 0800-123-4567</p>
              <p className="text-sky-200 text-xs sm:text-sm">✉️ hola@petfood.com</p>
              <p className="text-sky-200 text-xs sm:text-sm">🕒 Lun a Vie: 9-18hs</p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom */}
      <div className="border-t border-sky-700">
        <div className="container mx-auto px-3 sm:px-4 py-4">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-2 text-center sm:text-left">
            <p className="text-sky-200 text-xs sm:text-sm">
              © 2024 PetFood. Todos los derechos reservados.
            </p>
            <div className="flex flex-wrap justify-center gap-3 sm:gap-4 text-xs sm:text-sm">
              <a href="#" className="text-sky-200 hover:text-white transition">Política de privacidad</a>
              <a href="#" className="text-sky-200 hover:text-white transition">Términos y condiciones</a>
              <a href="#" className="text-sky-200 hover:text-white transition">Contacto</a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}