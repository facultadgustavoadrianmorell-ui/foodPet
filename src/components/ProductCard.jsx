// src/components/ProductCard.jsx - VERSIÓN SEGURA
import { Star, ShoppingCart, Heart } from "lucide-react";
import { useCart } from "../context/CartContext.jsx";
import { SafeImage } from "./SafeImage";

export default function ProductCard({ product }) {
  const { addToCart } = useCart();

  const handleAddToCart = () => {
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      stock: product.stock
    });
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
      {/* Imagen */}
      <div className="relative">
        <SafeImage
          src={product.image}
          alt={product.name || "Producto"}
          className="w-full h-48 object-cover"
          fallback="https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=300&h=300&fit=crop"
        />
        
        {/* Badges */}
        <div className="absolute top-2 left-2 flex gap-1">
          {product.featured && (
            <span className="bg-yellow-500 text-white px-2 py-1 rounded text-xs font-medium">
              Destacado
            </span>
          )}
          {!product.stock || product.stock === 0 ? (
            <span className="bg-red-500 text-white px-2 py-1 rounded text-xs font-medium">
              Agotado
            </span>
          ) : null}
        </div>
      </div>

      {/* Contenido */}
      <div className="p-4">
        {/* Categoría */}
        {product.category && (
          <span className="text-xs text-gray-500 uppercase font-medium">
            {product.category}
          </span>
        )}
        
        {/* Nombre */}
        <h3 className="font-semibold text-gray-800 mt-1 mb-2 line-clamp-2">
          {product.name || "Producto sin nombre"}
        </h3>
        
        {/* Descripción */}
        <p className="text-gray-600 text-sm mb-3 line-clamp-2">
          {product.description || "Sin descripción disponible"}
        </p>

        {/* Rating */}
        <div className="flex items-center gap-1 mb-3">
          {[1, 2, 3, 4, 5].map((star) => (
            <Star
              key={star}
              size={14}
              className={`${
                star <= Math.floor(product.rating || 0)
                  ? "text-yellow-400 fill-current"
                  : "text-gray-300"
              }`}
            />
          ))}
          <span className="text-xs text-gray-600 ml-1">
            ({product.reviewCount || 0})
          </span>
        </div>

        {/* Precio y acciones */}
        <div className="flex items-center justify-between">
          <div>
            <span className="text-lg font-bold text-gray-900">
              ${product.price?.toLocaleString() || "0"}
            </span>
            {product.originalPrice > product.price && (
              <span className="text-sm text-gray-500 line-through ml-2">
                ${product.originalPrice?.toLocaleString()}
              </span>
            )}
          </div>
          
          <button
            onClick={handleAddToCart}
            disabled={!product.stock || product.stock === 0}
            className="p-2 bg-sky-600 text-white rounded-lg hover:bg-sky-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <ShoppingCart size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}