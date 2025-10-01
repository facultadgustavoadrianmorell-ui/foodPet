// src/pages/SharedWishlist.jsx
import { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { Heart, ShoppingCart, ArrowLeft, User } from "lucide-react";
import useWishlistStore from "../store/wishlist";
import useCartStore from "../store/cart";

export default function SharedWishlist() {
  const [searchParams] = useSearchParams();
  const [wishlistItems, setWishlistItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { loadSharedWishlist } = useWishlistStore();
  const { add } = useCartStore();
  
  useEffect(() => {
    const encodedData = searchParams.get('data');
    
    if (!encodedData) {
      setError("Enlace de lista de deseos inválido");
      setLoading(false);
      return;
    }
    
    try {
      const items = loadSharedWishlist(encodedData);
      setWishlistItems(items);
      setLoading(false);
    } catch (err) {
      setError("Error al cargar la lista de deseos compartida");
      setLoading(false);
    }
  }, [searchParams, loadSharedWishlist]);
  
  const handleAddToCart = (product) => {
    add(product, 1);
    alert(`${product.name} agregado al carrito`);
  };
  
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Heart size={48} className="mx-auto text-sky-600 mb-4 animate-pulse" />
          <p className="text-gray-600">Cargando lista de deseos...</p>
        </div>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Heart size={48} className="mx-auto text-red-600 mb-4" />
          <h1 className="text-2xl font-bold text-gray-800 mb-2">Error</h1>
          <p className="text-gray-600 mb-4">{error}</p>
          <Link 
            to="/" 
            className="bg-sky-600 text-white px-6 py-3 rounded-lg hover:bg-sky-700 transition"
          >
            Volver al Inicio
          </Link>
        </div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link 
              to="/" 
              className="flex items-center gap-2 text-gray-600 hover:text-gray-800"
            >
              <ArrowLeft size={20} />
              Volver al Inicio
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-800">Lista de Deseos Compartida</h1>
              <p className="text-gray-600 flex items-center gap-2">
                <User size={16} />
                Lista compartida por un usuario
              </p>
            </div>
          </div>
        </div>
        
        {/* Productos */}
        {wishlistItems.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-lg shadow-sm">
            <Heart size={64} className="mx-auto text-gray-300 mb-4" />
            <h2 className="text-xl font-semibold text-gray-600 mb-2">
              Lista de deseos vacía
            </h2>
            <p className="text-gray-500">
              Esta lista de deseos no contiene productos
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {wishlistItems.map((product) => (
              <div key={product.id} className="bg-white rounded-lg shadow-sm border overflow-hidden">
                <div className="p-4">
                  <h3 className="font-semibold text-lg mb-2">{product.name}</h3>
                  <p className="text-gray-600 text-sm mb-3">Precio: ${product.price.toLocaleString()}</p>
                  
                  <button
                    onClick={() => handleAddToCart(product)}
                    className="w-full flex items-center justify-center gap-2 bg-sky-600 text-white py-2 px-4 rounded-lg hover:bg-sky-700 transition"
                  >
                    <ShoppingCart size={18} />
                    Agregar al Carrito
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}