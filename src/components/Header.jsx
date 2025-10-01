// src/components/Header.jsx - SELECTOR DE CATEGORÍAS CORREGIDO
import { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { 
  Search, ChevronDown, ChevronUp, 
  User, LogOut, Settings, Menu, X,
  MapPin, Truck, Package, Heart
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { categories } from "../data/categories";
import { useAuth } from "../context/AuthContext";
import CartBadge from "./CartBadge";
import useWishlistStore from "../store/wishlist";
import useSearchStore from "../store/search";
import logo from "../assets/pet-shop-logo.webp";

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState(null);
  const [userDropdown, setUserDropdown] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { getWishlistCount } = useWishlistStore();
  const { 
    searchQuery: globalSearchQuery, 
    selectedCategory, 
    setSearchQuery: setGlobalSearchQuery, 
    setCategory 
  } = useSearchStore();
  
  const wishlistCount = getWishlistCount();
  const searchInputRef = useRef(null);
  const categoryDropdownRef = useRef(null);

  // Sugerencias de búsqueda populares
  const popularSearches = [
    "Alimento para perros",
    "Juguetes para gatos", 
    "Arena sanitaria",
    "Correas paseo",
    "Camas mascotas",
    "Snacks saludables",
    "Shampoo mascotas"
  ];

  // Sincronizar el estado local con el global
  useEffect(() => {
    setSearchQuery(globalSearchQuery);
  }, [globalSearchQuery]);

  // Efecto para enfocar el input cuando se abre la búsqueda
  useEffect(() => {
    if (searchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [searchOpen]);

  // Efecto para cerrar dropdowns al hacer clic fuera
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (categoryDropdownRef.current && !categoryDropdownRef.current.contains(event.target)) {
        setShowCategoryDropdown(false);
      }
      setUserDropdown(false);
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const toggleSubmenu = (menu) => {
    setOpenMenu(openMenu === menu ? null : menu);
  };

  const handleLogout = () => {
    logout();
    setUserDropdown(false);
    setMenuOpen(false);
    navigate("/");
  };

  // Manejar búsqueda
  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim() || selectedCategory) {
      setGlobalSearchQuery(searchQuery);
      
      const params = new URLSearchParams();
      if (searchQuery.trim()) params.append('q', searchQuery);
      if (selectedCategory) params.append('cat', selectedCategory);
      
      navigate(`/catalogo?${params.toString()}`);
      setSearchOpen(false);
    }
  };

  // Búsqueda rápida desde sugerencias
  const handleQuickSearch = (term) => {
    setGlobalSearchQuery(term);
    navigate(`/catalogo?q=${encodeURIComponent(term)}`);
    setSearchOpen(false);
    setSearchQuery("");
  };

  // Seleccionar categoría - CORREGIDO
  const handleCategorySelect = (categorySlug) => {
    setCategory(categorySlug);
    setShowCategoryDropdown(false);
    
    // Navegar inmediatamente al seleccionar categoría
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.append('q', searchQuery);
    if (categorySlug) params.append('cat', categorySlug);
    
    navigate(`/catalogo?${params.toString()}`);
  };

  // Obtener nombre de categoría actual
  const getCurrentCategoryName = () => {
    if (!selectedCategory) return "Todas las categorías";
    const category = categories.find(cat => cat.slug === selectedCategory);
    return category?.name || "Todas las categorías";
  };

  // Limpiar búsqueda
  const clearSearch = () => {
    setSearchQuery("");
    setGlobalSearchQuery("");
    setCategory("");
    setSearchOpen(false);
  };

  // Navegar solo por categoría
  const handleCategoryNavigation = (categorySlug) => {
    setCategory(categorySlug);
    navigate(`/catalogo?cat=${categorySlug}`);
    setMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40">
      {/* 🔹 TOPBAR - MEJORADO MÓVIL */}
      <div className="bg-sky-700 text-white text-xs">
        <div className="container mx-auto px-3 py-1 flex justify-between items-center">
          <span className="truncate">🚚 Envíos gratis desde $20.000</span>
          <div className="hidden sm:flex space-x-4">
            <Link to="/ayuda" className="hover:underline">Ayuda</Link>
            <Link to="/seguimiento" className="hover:underline">Seguimiento</Link>
            <Link to="/ofertas" className="hover:underline">Ofertas</Link>
          </div>
        </div>
      </div>

      {/* 🔹 MAIN HEADER - OPTIMIZADO MÓVIL */}
      <div className="bg-sky-500 py-2">
        <div className="container mx-auto px-3 flex items-center justify-between">
          {/* Logo y Menú Hamburguesa */}
          <div className="flex items-center gap-2">
            <button
              className="md:hidden p-2 text-white"
              onClick={() => setMenuOpen(true)}
            >
              <Menu size={20} />
            </button>
            <Link to="/" className="flex items-center space-x-2">
              <img src={logo} alt="PetFood" className="h-8 w-auto" />
              <span className="text-lg font-bold text-white hidden sm:block">PetFood</span>
            </Link>
          </div>

          {/* Search - MEJORADO Y FUNCIONAL */}
          <div className="flex-1 max-w-lg mx-4">
            {/* Desktop Search */}
            <div className="hidden md:flex items-center bg-white rounded-md overflow-hidden shadow-sm">
              {/* Selector de categoría - CORREGIDO */}
              <div className="relative" ref={categoryDropdownRef}>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowCategoryDropdown(!showCategoryDropdown);
                  }}
                  className="flex items-center gap-2 px-3 py-2 border-r border-gray-300 bg-gray-50 text-sm min-w-[140px] justify-between hover:bg-gray-100 transition"
                >
                  <span className="truncate text-gray-700">{getCurrentCategoryName()}</span>
                  <ChevronDown size={16} className="text-gray-500" />
                </button>
                
                <AnimatePresence>
                  {showCategoryDropdown && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="absolute top-full left-0 mt-1 w-56 bg-white border border-gray-300 rounded-lg shadow-lg z-50 max-h-60 overflow-y-auto"
                    >
                      <button
                        type="button"
                        onClick={() => handleCategorySelect("")}
                        className={`w-full text-left px-4 py-2 hover:bg-gray-100 text-sm ${
                          !selectedCategory ? "bg-sky-50 text-sky-600 font-medium" : "text-gray-700"
                        }`}
                      >
                        Todas las categorías
                      </button>
                      {categories.map(category => (
                        <button
                          key={category.slug}
                          type="button"
                          onClick={() => handleCategorySelect(category.slug)}
                          className={`w-full text-left px-4 py-2 hover:bg-gray-100 text-sm ${
                            selectedCategory === category.slug ? "bg-sky-50 text-sky-600 font-medium" : "text-gray-700"
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            {category.icon && <span className="text-sm">{category.icon}</span>}
                            {category.name}
                          </div>
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              
              {/* Campo de búsqueda */}
              <form onSubmit={handleSearch} className="flex-1 flex">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar productos, marcas..."
                  className="flex-1 px-3 py-2 outline-none text-sm text-gray-700 placeholder-gray-500"
                />
                <button
                  type="submit"
                  className="bg-sky-600 text-white px-4 py-2 hover:bg-sky-700 transition"
                >
                  <Search size={18} />
                </button>
              </form>
            </div>

            {/* Mobile Search Button */}
            <button 
              className="md:hidden p-2 text-white hover:bg-sky-600 rounded transition"
              onClick={() => setSearchOpen(true)}
            >
              <Search size={20} />
            </button>
          </div>

          {/* User Menu + Cart + Wishlist */}
          <div className="flex items-center space-x-3 text-white text-sm">
            {/* WISHLIST ICON */}
            {user && (
              <Link 
                to="/wishlist" 
                className="relative p-2 hover:text-red-200 transition rounded hover:bg-sky-600"
                title="Mi lista de deseos"
              >
                <Heart size={20} />
                {wishlistCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {wishlistCount}
                  </span>
                )}
              </Link>
            )}

            {user ? (
              <div className="hidden md:block relative">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setUserDropdown(!userDropdown);
                  }}
                  className="flex items-center gap-2 hover:underline p-1 rounded hover:bg-sky-600 transition"
                >
                  <div className="w-8 h-8 bg-white bg-opacity-20 rounded-full flex items-center justify-center text-xs font-semibold">
                    {user.avatar || user.name.charAt(0)}
                  </div>
                  <span className="hidden lg:block">Hola, {user.name.split(' ')[0]}</span>
                  <ChevronDown size={14} />
                </button>

                <AnimatePresence>
                  {userDropdown && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="absolute right-0 top-full mt-2 w-56 bg-white rounded-lg shadow-lg py-2 z-50 border border-gray-200"
                    >
                      <div className="px-4 py-3 border-b border-gray-100">
                        <p className="font-semibold text-gray-800 text-sm">{user.name}</p>
                        <p className="text-xs text-gray-600 mt-1">{user.email}</p>
                      </div>
                      
                      <Link
                        to="/perfil"
                        className="flex items-center gap-3 px-4 py-2 text-gray-700 hover:bg-gray-50 text-sm"
                        onClick={() => setUserDropdown(false)}
                      >
                        <User size={16} className="text-gray-500" />
                        Mi Perfil
                      </Link>
                      
                      <Link
                        to="/wishlist"
                        className="flex items-center gap-3 px-4 py-2 text-gray-700 hover:bg-gray-50 text-sm"
                        onClick={() => setUserDropdown(false)}
                      >
                        <Heart size={16} className="text-red-500" />
                        Mi Wishlist
                        {wishlistCount > 0 && (
                          <span className="ml-auto bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                            {wishlistCount}
                          </span>
                        )}
                      </Link>
                      
                      <Link
                        to="/pedidos"
                        className="flex items-center gap-3 px-4 py-2 text-gray-700 hover:bg-gray-50 text-sm"
                        onClick={() => setUserDropdown(false)}
                      >
                        <Package size={16} className="text-gray-500" />
                        Mis Pedidos
                      </Link>
                      
                      {isAdmin() && (
                        <Link
                          to="/dashboard"
                          className="flex items-center gap-3 px-4 py-2 text-gray-700 hover:bg-gray-50 text-sm"
                          onClick={() => setUserDropdown(false)}
                        >
                          <Settings size={16} className="text-gray-500" />
                          Dashboard
                        </Link>
                      )}
                      
                      <div className="border-t border-gray-100 mt-2 pt-2">
                        <button
                          onClick={handleLogout}
                          className="flex items-center gap-3 w-full px-4 py-2 text-red-600 hover:bg-red-50 text-sm"
                        >
                          <LogOut size={16} />
                          Cerrar Sesión
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link 
                to="/login" 
                className="hidden md:flex items-center gap-2 p-2 hover:bg-sky-600 rounded transition"
              >
                <User size={16} /> 
                <span className="hidden lg:inline text-sm">Ingresar</span>
              </Link>
            )}

            {/* Cart Badge */}
            <CartBadge />
          </div>
        </div>
      </div>

      {/* 🔹 NAV MENU DESKTOP */}
      <nav className="bg-sky-600 hidden md:block">
        <div className="container mx-auto flex items-center justify-between px-3 text-white font-medium text-sm">
          {/* Dirección */}
          <button className="flex items-center gap-1 hover:underline py-2 text-xs">
            <MapPin size={14} /> 
            <span className="hidden lg:inline">Enviar a:</span>
            <span className="ml-1">Ingresá tu dirección</span>
            <ChevronDown size={12} />
          </button>

          {/* Categorías - CORREGIDO */}
          <div className="flex items-center gap-6">
            {categories.map((cat) => (
              <div key={cat.slug} className="group relative">
                {cat.subcategories.length > 0 ? (
                  <>
                    <button
                      onClick={() => handleCategoryNavigation(cat.slug)}
                      className="py-3 inline-block hover:text-orange-300 flex items-center gap-1 transition"
                    >
                      {cat.icon && <span>{cat.icon}</span>}
                      {cat.name}
                      <ChevronDown size={14} />
                    </button>

                    <div className="absolute left-0 top-full hidden group-hover:block bg-white shadow-lg rounded-md mt-1 min-w-[200px] z-50 border border-gray-200">
                      <ul className="flex flex-col text-gray-700 py-2">
                        {cat.subcategories.map((sub) => (
                          <li key={sub.slug}>
                            <Link
                              to={`/catalogo?cat=${cat.slug}&subcat=${sub.slug}`}
                              className="flex items-center gap-3 px-4 py-2 hover:bg-sky-50 hover:text-sky-600 text-sm transition"
                              onClick={() => setMenuOpen(false)}
                            >
                              <span className="text-sm">{sub.icon}</span> 
                              {sub.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </>
                ) : (
                  <button
                    onClick={() => handleCategoryNavigation(cat.slug)}
                    className="py-3 inline-block hover:text-orange-300 flex items-center gap-2 transition"
                  >
                    {cat.icon && <span>{cat.icon}</span>} 
                    {cat.name}
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Envíos gratis */}
          <div className="hidden lg:flex items-center gap-1 text-xs">
            <Truck size={14} /> Envíos gratis *
          </div>
        </div>
      </nav>

      {/* 🔹 SEARCH OVERLAY MOBILE - MEJORADO */}
      <AnimatePresence>
        {searchOpen && (
          <>
            <motion.div
              className="fixed inset-0 bg-black bg-opacity-50 z-50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSearchOpen(false)}
            />
            <motion.div
              className="fixed top-0 left-0 right-0 bg-white z-50"
              initial={{ y: -100 }}
              animate={{ y: 0 }}
              exit={{ y: -100 }}
            >
              <div className="p-4 border-b">
                <div className="flex items-center gap-2">
                  {/* Selector de categoría móvil - CORREGIDO */}
                  <div className="relative flex-shrink-0" ref={categoryDropdownRef}>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowCategoryDropdown(!showCategoryDropdown);
                      }}
                      className="flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-lg bg-white text-sm min-w-[120px] justify-between"
                    >
                      <span className="truncate">{getCurrentCategoryName()}</span>
                      <ChevronDown size={16} />
                    </button>
                    
                    <AnimatePresence>
                      {showCategoryDropdown && (
                        <motion.div
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="absolute top-full left-0 mt-1 w-48 bg-white border border-gray-300 rounded-lg shadow-lg z-50 max-h-60 overflow-y-auto"
                        >
                          <button
                            type="button"
                            onClick={() => handleCategorySelect("")}
                            className={`w-full text-left px-4 py-2 hover:bg-gray-100 text-sm ${
                              !selectedCategory ? "bg-sky-50 text-sky-600 font-medium" : ""
                            }`}
                          >
                            Todas las categorías
                          </button>
                          {categories.map(category => (
                            <button
                              key={category.slug}
                              type="button"
                              onClick={() => handleCategorySelect(category.slug)}
                              className={`w-full text-left px-4 py-2 hover:bg-gray-100 text-sm ${
                                selectedCategory === category.slug ? "bg-sky-50 text-sky-600 font-medium" : ""
                              }`}
                            >
                              {category.name}
                            </button>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  
                  {/* Campo de búsqueda móvil */}
                  <form onSubmit={handleSearch} className="flex-1 flex items-center">
                    <input
                      ref={searchInputRef}
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Buscar productos..."
                      className="flex-1 border border-gray-300 rounded-l-lg px-3 py-2 outline-none text-sm"
                      autoFocus
                    />
                    <button
                      type="submit"
                      className="bg-sky-600 text-white px-4 py-2 rounded-r-lg"
                    >
                      <Search size={18} />
                    </button>
                  </form>
                  
                  <button
                    onClick={() => setSearchOpen(false)}
                    className="p-2 text-gray-600 hover:bg-gray-100 rounded"
                  >
                    <X size={20} />
                  </button>
                </div>

                {/* Sugerencias de búsqueda móvil */}
                {searchQuery.trim() === "" && (
                  <div className="mt-4">
                    <h3 className="text-sm font-semibold text-gray-600 mb-2">
                      Búsquedas populares
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {popularSearches.map((term, index) => (
                        <button
                          key={index}
                          type="button"
                          onClick={() => handleQuickSearch(term)}
                          className="px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded-full text-xs text-gray-600 transition"
                        >
                          {term}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Resto del menú móvil... (se mantiene igual) */}

    </header>
  );
}