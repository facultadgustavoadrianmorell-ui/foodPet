import { Link, NavLink } from "react-router-dom"
import useCartStore from "../store/cart"
import { ShoppingCart, User, MapPin, ChevronDown, Truck, Search } from "lucide-react"

export default function Navbar() {
  const items = useCartStore((s) => s.items)
  const toggle = useCartStore((s) => s.toggle)

  return (
    <header className="bg-sky-500 text-white shadow-md">
      {/* TOP BAR */}
      <div className="container-app flex items-center justify-between py-3 gap-6">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 text-xl font-bold">
          <img src="/logo-petfood.png" alt="PetFood" className="h-9 w-auto" />
        </Link>

        {/* Search */}
        <div className="flex-1 max-w-xl relative">
          <input
            type="text"
            placeholder="Busca tu marca preferida.."
            className="w-full rounded-lg pl-10 pr-4 py-2 text-gray-800 focus:outline-none focus:ring-2 focus:ring-sky-400"
          />
          <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-6">
          <Link to="/login" className="flex items-center gap-1 hover:underline">
            <User size={18} /> <span>Ingresar / Crear cuenta</span>
          </Link>

          <button onClick={toggle} className="relative flex items-center gap-1">
            <ShoppingCart size={20} />
            {items.length > 0 && (
              <span className="absolute -top-2 -right-3 bg-red-500 text-xs rounded-full px-2">
                {items.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* NAV LINKS */}
      <nav className="bg-sky-600">
        <div className="container-app flex items-center justify-between py-2 text-sm font-medium">
          {/* Dirección */}
          <button className="flex items-center gap-1 hover:underline">
            <MapPin size={16} /> Enviar a: <span className="ml-1">Ingresá tu dirección</span>
            <ChevronDown size={14} />
          </button>

          {/* Categorías */}
          <div className="flex items-center gap-6">
            <NavLink to="/catalogo?cat=perros" className="flex items-center gap-1 hover:underline">
              Perros <ChevronDown size={14} />
            </NavLink>
            <NavLink to="/catalogo?cat=gatos" className="flex items-center gap-1 hover:underline">
              Gatos <ChevronDown size={14} />
            </NavLink>
            <NavLink to="/catalogo?cat=ofertas" className="hover:underline">
              Ofertas
            </NavLink>
          </div>

          {/* Envíos gratis */}
          <div className="hidden sm:flex items-center gap-1">
            <Truck size={16} /> Envíos gratis *
          </div>
        </div>
      </nav>
    </header>
  )
}
