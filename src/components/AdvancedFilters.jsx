// src/components/AdvancedFilters.jsx
import { useState } from "react";
import { 
  Filter, 
  X, 
  Star, 
  DollarSign, 
  Package,
  Tag
} from "lucide-react";
import useSearchStore from "../store/search";

export default function AdvancedFilters({ 
  products = [], 
  isOpen, 
  onClose 
}) {
  const { 
    filters, 
    updateFilters, 
    resetFilters,
    getUniqueBrands,
    getPriceRange 
  } = useSearchStore();
  
  const [localFilters, setLocalFilters] = useState(filters);
  
  const brands = getUniqueBrands(products);
  const priceRange = getPriceRange(products);
  
  const handleApplyFilters = () => {
    updateFilters(localFilters);
  };
  
  const handleReset = () => {
    setLocalFilters({
      brands: [],
      minPrice: null,
      maxPrice: null,
      minRating: 0,
      inStock: false,
      onSale: false
    });
    resetFilters();
  };
  
  const handleBrandToggle = (brand) => {
    setLocalFilters(prev => ({
      ...prev,
      brands: prev.brands.includes(brand)
        ? prev.brands.filter(b => b !== brand)
        : [...prev.brands, brand]
    }));
  };
  
  if (!isOpen) return null;
  
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-end">
      <div className="bg-white w-full max-w-md h-full overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <div className="flex items-center gap-2">
            <Filter size={20} />
            <h2 className="text-lg font-semibold">Filtros Avanzados</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded"
          >
            <X size={20} />
          </button>
        </div>
        
        <div className="p-4 space-y-6">
          {/* Filtro por Marca */}
          <div>
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <Tag size={16} />
              Marca
            </h3>
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {brands.map(brand => (
                <label key={brand} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={localFilters.brands.includes(brand)}
                    onChange={() => handleBrandToggle(brand)}
                    className="rounded text-sky-600"
                  />
                  <span className="text-sm">{brand}</span>
                </label>
              ))}
            </div>
          </div>
          
          {/* Filtro por Precio */}
          <div>
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <DollarSign size={16} />
              Rango de Precio
            </h3>
            <div className="space-y-3">
              <div className="flex gap-2">
                <div className="flex-1">
                  <label className="block text-xs text-gray-600 mb-1">Mínimo</label>
                  <input
                    type="number"
                    placeholder="$0"
                    value={localFilters.minPrice || ""}
                    onChange={(e) => setLocalFilters(prev => ({
                      ...prev,
                      minPrice: e.target.value ? Number(e.target.value) : null
                    }))}
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-xs text-gray-600 mb-1">Máximo</label>
                  <input
                    type="number"
                    placeholder={`$${priceRange.max}`}
                    value={localFilters.maxPrice || ""}
                    onChange={(e) => setLocalFilters(prev => ({
                      ...prev,
                      maxPrice: e.target.value ? Number(e.target.value) : null
                    }))}
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div className="text-xs text-gray-500 text-center">
                Rango: ${priceRange.min.toLocaleString()} - ${priceRange.max.toLocaleString()}
              </div>
            </div>
          </div>
          
          {/* Filtro por Rating */}
          <div>
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <Star size={16} />
              Calificación Mínima
            </h3>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map(rating => (
                <button
                  key={rating}
                  onClick={() => setLocalFilters(prev => ({
                    ...prev,
                    minRating: prev.minRating === rating ? 0 : rating
                  }))}
                  className={`flex items-center gap-1 px-3 py-2 rounded-lg border text-sm ${
                    localFilters.minRating >= rating
                      ? "bg-yellow-100 border-yellow-400 text-yellow-700"
                      : "bg-gray-100 border-gray-300 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  <Star 
                    size={14} 
                    className={localFilters.minRating >= rating ? "fill-yellow-400" : ""}
                  />
                  {rating}+
                </button>
              ))}
            </div>
          </div>
          
          {/* Filtros de Disponibilidad */}
          <div>
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <Package size={16} />
              Disponibilidad
            </h3>
            <div className="space-y-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={localFilters.inStock}
                  onChange={(e) => setLocalFilters(prev => ({
                    ...prev,
                    inStock: e.target.checked
                  }))}
                  className="rounded text-sky-600"
                />
                <span className="text-sm">Solo productos en stock</span>
              </label>
              
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={localFilters.onSale}
                  onChange={(e) => setLocalFilters(prev => ({
                    ...prev,
                    onSale: e.target.checked
                  }))}
                  className="rounded text-sky-600"
                />
                <span className="text-sm">Solo productos en oferta</span>
              </label>
            </div>
          </div>
          
          {/* Botones de Acción */}
          <div className="flex gap-2 pt-4 border-t">
            <button
              onClick={handleReset}
              className="flex-1 border border-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-50 transition"
            >
              Limpiar
            </button>
            <button
              onClick={handleApplyFilters}
              className="flex-1 bg-sky-600 text-white py-2 rounded-lg hover:bg-sky-700 transition"
            >
              Aplicar Filtros
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}