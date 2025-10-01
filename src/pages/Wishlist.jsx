// src/pages/Wishlist.jsx
import { Link } from "react-router-dom";
import { 
  Heart, 
  ShoppingCart, 
  Share2, 
  Trash2, 
  ArrowLeft,
  MessageCircle
} from "lucide-react";
import useWishlistStore from "../store/wishlist";
import useCartStore from "../store/cart";
import { useAuth } from "../context/AuthContext";
import { useState } from "react";

export default function Wishlist() {
  const { user } = useAuth();
  const { 
    items, 
    removeFromWishlist, 
    clearWishlist, 
    shareWishlist,
    getWishlistCount 
  } = useWishlistStore();
  const { add } = useCartStore();
  const [showShareOptions, setShowShareOptions] = useState(false);
  const [shareUrl, setShareUrl] = useState("");
  
  const handleAddToCart = (product) => {
    add(product, 1);
    alert(`${product.name} agregado al carrito`);
  };
  
  const handleShareWishlist = () => {
    const url = shareWishlist();
    setShareUrl(url);
    setShowShareOptions(true);
    
    // Copiar al portapapeles
    navigator.clipboard.writeText(url).then(() => {
      alert("¡Enlace copiado al portapapeles! Comparte tu wishlist con amigos.");
    });
  };
  
  const handleClearWishlist = () => {
    if (window.confirm("¿Estás seguro de que quieres limpiar tu lista de deseos?")) {
      clearWishlist();
    }
  };
  
  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Heart size={64} className="mx-auto text-gray-300 mb-4" />
          <h1 className="text-2xl font-bold text-gray-800 mb-2">Inicia sesión</h1>
          <p className="text-gray-600 mb-4">Para ver tu lista de deseos, necesitas iniciar sesión.</p>
          <Link 
            to="/login" 
            className="bg-sky-600 text-white px-6 py-3 rounded-lg hover:bg-sky-700 transition"
          >
            Iniciar Sesión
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
              Volver
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-800">Mi Lista de Deseos</h1>
              <p className="text-gray-600">
                {getWishlistCount()} {getWishlistCount() === 1 ? 'producto' : 'productos'} guardados
              </p>
            </div>
          </div>
          
          {items.length > 0 && (
            <div className="flex gap-3">
              <button
                onClick={handleShareWishlist}
                className="flex items-center gap-2 bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition"
              >
                <Share2 size={18} />
                Compartir
              </button>
              <button
                onClick={handleClearWishlist}
                className="flex items-center gap-2 bg-white border border-gray-300 text-red-600 px-4 py-2 rounded-lg hover:bg-red-50 transition"
              >
                <Trash2 size={18} />
                Limpiar
              </button>
            </div>
          )}
        </div>
        
        {/* Lista de Productos */}
        {items.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-lg shadow-sm">
            <Heart size={64} className="mx-auto text-gray-300 mb-4" />
            <h2 className="text-xl font-semibold text-gray-600 mb-2">
              Tu lista de deseos está vacía
            </h2>
            <p className="text-gray-500 mb-6">
              Guarda productos que te interesen para verlos después
            </p>
            <Link 
              to="/catalogo" 
              className="bg-sky-600 text-white px-6 py-3 rounded-lg hover:bg-sky-700 transition"
            >
              Explorar Productos
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((product) => (
              <div key={product.id} className="bg-white rounded-lg shadow-sm border overflow-hidden group">
                <div className="relative">
                  <img 
                    src={product.image} 
                    alt={product.name}
                    className="w-full h-48 object-cover group-hover:scale-105 transition duration-300"
                  />
                  <button
                    onClick={() => removeFromWishlist(product.id)}
                    className="absolute top-3 right-3 p-2 bg-white rounded-full shadow-md hover:bg-red-50 hover:text-red-600 transition"
                  >
                    <Heart size={20} className="fill-red-500 text-red-500" />
                  </button>
                </div>
                
                <div className="p-4">
                  <h3 className="font-semibold text-lg mb-2 line-clamp-2">{product.name}</h3>
                  <p className="text-gray-600 text-sm mb-3 line-clamp-2">{product.description}</p>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-xl font-bold text-orange-600">
                      ${product.price.toLocaleString()}
                    </span>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleAddToCart(product)}
                        className="flex items-center gap-1 bg-sky-600 text-white px-3 py-2 rounded-lg hover:bg-sky-700 transition text-sm"
                      >
                        <ShoppingCart size={16} />
                        Comprar
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        
        {/* Modal de Compartir */}
        {showShareOptions && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
              <h3 className="text-xl font-semibold mb-4">Compartir Lista de Deseos</h3>
              <p className="text-gray-600 mb-4">
                Comparte tu lista de deseos con amigos y familiares:
              </p>
              
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Enlace para compartir:
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={shareUrl}
                      readOnly
                      className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm bg-gray-50"
                    />
                    <button
                      onClick={() => navigator.clipboard.writeText(shareUrl)}
                      className="bg-sky-600 text-white px-4 py-2 rounded-lg hover:bg-sky-700 transition"
                    >
                      Copiar
                    </button>
                  </div>
                </div>
                
                <div className="flex gap-2 pt-4">
                  {/* WhatsApp */}
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(`Mira mi lista de deseos de PetFood: ${shareUrl}`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition text-center flex items-center justify-center gap-2"
                  >
                    <MessageCircle size={18} />
                    WhatsApp
                  </a>
                  
                  {/* Email */}
                  <a
                    href={`mailto:?subject=Mi Lista de Deseos PetFood&body=Mira mi lista de deseos: ${shareUrl}`}
                    className="flex-1 bg-gray-600 text-white py-2 px-4 rounded-lg hover:bg-gray-700 transition text-center flex items-center justify-center gap-2"
                  >
                    <Share2 size={18} />
                    Email
                  </a>
                </div>
              </div>
              
              <button
                onClick={() => setShowShareOptions(false)}
                className="w-full mt-4 border border-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-50 transition"
              >
                Cerrar
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}