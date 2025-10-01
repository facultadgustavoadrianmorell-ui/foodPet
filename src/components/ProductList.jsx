// src/components/ProductList.jsx - VERSIÓN CORREGIDA
import { Star, ShoppingCart, Heart } from "lucide-react";
import { useCart } from "../context/CartContext.jsx";
import { SafeImage } from "./SafeImage"; // Asegúrate de tener este componente

export default function ProductList({ products }) {
  const { addToCart } = useCart();

  if (!products || products.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">No hay productos para mostrar</p>
      </div>
    );
  }

  const handleAddToCart = (product) => {
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      stock: product.stock
    });
  };

  return (
    <div className="space-y-4">
      {products.map((product) => (
        <div
          key={product.id}
          className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
        >
          <div className="flex flex-col md:flex-row gap-6">
            {/* Imagen del producto */}
            <div className="flex-shrink-0">
              <SafeImage
                src={product.image}
                alt={product.name || "Producto"}
                className="w-32 h-32 md:w-40 md:h-40 object-cover rounded-lg"
                fallback="https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=300&h=300&fit=crop"
              />
            </div>

            {/* Información del producto */}
            <div className="flex-1">
              <div className="flex flex-col h-full">
                {/* Header */}
                <div className="flex-1">
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-2 mb-3">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-800 mb-1">
                        {product.name || "Producto sin nombre"}
                      </h3>
                      <p className="text-gray-600 text-sm line-clamp-2">
                        {product.description || "Sin descripción"}
                      </p>
                    </div>
                    
                    {/* Precio */}
                    <div className="text-right">
                      <span className="text-2xl font-bold text-gray-900">
                        ${product.price?.toLocaleString() || "0"}
                      </span>
                      {product.originalPrice > product.price && (
                        <span className="text-sm text-gray-500 line-through ml-2">
                          ${product.originalPrice?.toLocaleString()}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Categoría y marca */}
                  <div className="flex flex-wrap gap-2 mb-3">
                    {product.category && (
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded-full">
                        {product.category}
                      </span>
                    )}
                    {product.brand && (
                      <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">
                        {product.brand}
                      </span>
                    )}
                    {product.featured && (
                      <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs font-medium rounded-full">
                        Destacado
                      </span>
                    )}
                  </div>

                  {/* Rating y reviews */}
                  <div className="flex items-center gap-4 mb-3">
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          size={16}
                          className={`${
                            star <= Math.floor(product.rating || 0)
                              ? "text-yellow-400 fill-current"
                              : "text-gray-300"
                          }`}
                        />
                      ))}
                      <span className="text-sm text-gray-600 ml-1">
                        ({product.reviewCount || 0})
                      </span>
                    </div>
                    
                    {/* Stock */}
                    <span className={`text-sm font-medium ${
                      (product.stock || 0) > 10 
                        ? "text-green-600"
                        : (product.stock || 0) > 0
                        ? "text-yellow-600"
                        : "text-red-600"
                    }`}>
                      {product.stock > 0 ? `${product.stock} en stock` : "Agotado"}
                    </span>
                  </div>
                </div>

                {/* Acciones */}
                <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => handleAddToCart(product)}
                      disabled={!product.stock || product.stock === 0}
                      className="flex items-center gap-2 bg-sky-600 text-white px-4 py-2 rounded-lg hover:bg-sky-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      <ShoppingCart size={18} />
                      Agregar al carrito
                    </button>
                    
                    <button className="p-2 text-gray-400 hover:text-red-500 transition-colors">
                      <Heart size={20} />
                    </button>
                  </div>

                  {/* SKU */}
                  {product.sku && (
                    <span className="text-sm text-gray-500">
                      SKU: {product.sku}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}