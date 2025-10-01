// src/components/Cart.jsx - VERSIÓN MEJORADA ESTÉTICAMENTE
import { useEffect } from "react";
import { 
  ShoppingCart, X, Plus, Minus, Trash2, 
  ArrowRight, Package, Heart, Truck
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import useCartStore from "../store/cart";
import useWishlistStore from "../store/wishlist";

export default function Cart() {
  const { 
    items, 
    isOpen, 
    open, 
    close, 
    updateQuantity, 
    remove, 
    clear,
    getSubtotal,
    getTotalItems,
    getShipping,
    getTotal
  } = useCartStore();
  
  const addToWishlist = useWishlistStore(state => state.add);
  const navigate = useNavigate();

  // Controlar scroll del body
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      document.body.style.position = 'fixed';
      document.body.style.width = '100%';
    } else {
      document.body.style.overflow = 'unset';
      document.body.style.position = 'static';
    }
    
    return () => {
      document.body.style.overflow = 'unset';
      document.body.style.position = 'static';
    };
  }, [isOpen]);

  const handleUpdateQuantity = (productId, newQuantity) => {
    if (newQuantity < 1) {
      remove(productId);
      return;
    }
    updateQuantity(productId, newQuantity);
  };

  const handleRemove = (productId) => {
    remove(productId);
  };

  const handleMoveToWishlist = (product) => {
    addToWishlist(product);
    remove(product.id);
  };

  const handleCheckout = () => {
    close();
    setTimeout(() => navigate("/checkout"), 300);
  };

  const handleContinueShopping = () => {
    close();
    setTimeout(() => navigate("/catalogo"), 300);
  };

  // Si no está abierto, no renderizar nada
  if (!isOpen) return null;

  return (
    <>
      {/* Overlay con animación */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 z-50 transition-opacity duration-300"
        onClick={close}
      />

      {/* Panel del carrito con animación */}
      <div className="fixed top-0 right-0 h-full w-full max-w-md bg-white shadow-2xl z-50 transform transition-transform duration-300">
        
        {/* Header mejorado */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-white">
          <div className="flex items-center gap-3">
            <div className="relative">
              <ShoppingCart size={28} className="text-sky-600" />
              {getTotalItems() > 0 && (
                <span className="absolute -top-2 -right-2 bg-sky-600 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center font-semibold">
                  {getTotalItems()}
                </span>
              )}
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-800">
                Tu Carrito
              </h2>
              <p className="text-sm text-gray-500">
                {getTotalItems()} {getTotalItems() === 1 ? 'producto' : 'productos'}
              </p>
            </div>
          </div>
          <button
            onClick={close}
            className="p-2 hover:bg-gray-100 rounded-full transition-all duration-200"
          >
            <X size={24} className="text-gray-500" />
          </button>
        </div>

        {/* Contenido del carrito */}
        <div className="flex flex-col h-[calc(100vh-80px)]">
          {/* Lista de productos */}
          <div className="flex-1 overflow-y-auto">
            {items.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full p-8 text-center">
                <Package size={80} className="text-gray-300 mb-4" />
                <h3 className="text-xl font-semibold text-gray-600 mb-2">
                  Tu carrito está vacío
                </h3>
                <p className="text-gray-500 mb-6 max-w-sm">
                  Descubre nuestros productos y agrega tus favoritos al carrito
                </p>
                <button
                  onClick={handleContinueShopping}
                  className="bg-sky-600 text-white px-8 py-3 rounded-lg hover:bg-sky-700 transition-all duration-200 font-semibold shadow-lg hover:shadow-xl"
                >
                  Explorar Productos
                </button>
              </div>
            ) : (
              <div className="p-4 space-y-4">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex gap-4 p-4 bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-20 h-20 object-cover rounded-lg flex-shrink-0 border"
                      onError={(e) => {
                        e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHZpZXdCb3g9IjAgMCA2NCA2NCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjY0IiBoZWlnaHQ9IjY0IiBmaWxsPSIjRjNGNEY2Ii8+Cjx0ZXh0IHg9IjMyIiB5PSIzMiIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjEyIiBmaWxsPSIjOUKBN0FGIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iMC4zZW0iPsOXPC90ZXh0Pgo8L3N2Zz4K';
                      }}
                    />
                    
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-800 text-sm line-clamp-2 mb-1">
                        {item.name}
                      </h3>
                      {item.category && (
                        <p className="text-xs text-gray-500 mb-2 capitalize">
                          {item.category}
                        </p>
                      )}
                      <p className="text-sky-600 font-bold text-lg mb-3">
                        ${item.price.toLocaleString()}
                      </p>
                      
                      <div className="flex items-center justify-between">
                        {/* Contador de cantidad */}
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                            className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-all duration-200 active:scale-95"
                          >
                            <Minus size={14} className="text-gray-600" />
                          </button>
                          <span className="w-8 text-center font-bold text-gray-800">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                            className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-all duration-200 active:scale-95"
                          >
                            <Plus size={14} className="text-gray-600" />
                          </button>
                        </div>

                        {/* Acciones */}
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleMoveToWishlist(item)}
                            className="p-2 text-gray-400 hover:text-red-500 transition-all duration-200 hover:bg-red-50 rounded-lg"
                            title="Mover a lista de deseos"
                          >
                            <Heart size={16} />
                          </button>
                          <button
                            onClick={() => handleRemove(item.id)}
                            className="p-2 text-gray-400 hover:text-red-500 transition-all duration-200 hover:bg-red-50 rounded-lg"
                            title="Eliminar producto"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Resumen y acciones - Solo mostrar si hay productos */}
          {items.length > 0 && (
            <div className="border-t border-gray-200 bg-white p-6 space-y-6">
              {/* Resumen de compra */}
              <div className="space-y-3">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-semibold">${getSubtotal().toLocaleString()}</span>
                </div>
                
                <div className="flex justify-between items-center text-sm">
                  <div className="flex items-center gap-2">
                    <Truck size={16} className="text-gray-500" />
                    <span className="text-gray-600">Envío</span>
                  </div>
                  <span className={getShipping() === 0 ? "text-green-600 font-semibold" : "font-semibold"}>
                    {getShipping() === 0 ? "¡GRATIS!" : `$${getShipping().toLocaleString()}`}
                  </span>
                </div>
                
                {getShipping() === 0 && getSubtotal() < 20000 && (
                  <p className="text-xs text-green-600 text-center bg-green-50 py-1 rounded">
                    ¡Envío gratis aplicado!
                  </p>
                )}
                
                <div className="flex justify-between items-center text-lg font-bold border-t border-gray-200 pt-3">
                  <span className="text-gray-800">Total</span>
                  <span className="text-sky-600">${getTotal().toLocaleString()}</span>
                </div>
              </div>

              {/* Botones de acción */}
              <div className="space-y-3">
                <button
                  onClick={handleCheckout}
                  className="w-full bg-gradient-to-r from-sky-600 to-blue-600 text-white py-4 rounded-xl hover:from-sky-700 hover:to-blue-700 transition-all duration-200 font-bold shadow-lg hover:shadow-xl transform hover:scale-[1.02] flex items-center justify-center gap-3"
                >
                  Proceder al Pago
                  <ArrowRight size={20} />
                </button>
                
                <button
                  onClick={handleContinueShopping}
                  className="w-full border-2 border-gray-300 text-gray-700 py-3 rounded-xl hover:border-sky-400 hover:text-sky-600 transition-all duration-200 font-semibold"
                >
                  Seguir Comprando
                </button>
                
                <button
                  onClick={() => {
                    if (window.confirm('¿Estás seguro de que quieres vaciar el carrito?')) {
                      clear();
                    }
                  }}
                  className="w-full text-red-500 py-2 hover:text-red-700 transition-all duration-200 font-medium text-sm"
                >
                  Vaciar Carrito
                </button>
              </div>

              {/* Link a wishlist */}
              <div className="pt-4 border-t border-gray-100">
                <Link 
                  to="/wishlist" 
                  className="flex items-center gap-2 text-sky-600 hover:text-sky-700 transition-all duration-200 font-medium justify-center"
                  onClick={close}
                >
                  <Heart size={18} />
                  Ver mi lista de deseos
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}