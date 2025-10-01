// src/pages/Catalog.jsx - ACTUALIZADO PARA FIREBASE
import { useState, useEffect } from "react";
import { Search, Filter, Grid, List } from "lucide-react";
import ProductGrid from "../components/ProductGrid";
import ProductList from "../components/ProductList";
import SearchBar from "../components/SearchBar";
import SortOptions from "../components/SortOptions";
import AdvancedFilters from "../components/AdvancedFilters";
import productService from "../services/productService";

export default function Catalog() {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState("grid");
  const [sortBy, setSortBy] = useState("name");
  const [sortOrder, setSortOrder] = useState("asc");
  const [filters, setFilters] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Cargar productos desde Firebase
  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const productsData = await productService.getProducts();
      setProducts(productsData);
      setFilteredProducts(productsData);
    } catch (err) {
      console.error('Error loading products:', err);
      setError('Error al cargar los productos');
      setProducts([]);
      setFilteredProducts([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Aplicar búsqueda y filtros
  useEffect(() => {
    const applyFiltersAndSearch = async () => {
      try {
        if (searchTerm) {
          // Usar el servicio de búsqueda
          const searchedProducts = await productService.searchProducts(searchTerm, {
            ...filters,
            sortBy,
            sortOrder
          });
          setFilteredProducts(searchedProducts);
        } else {
          // Aplicar solo filtros a todos los productos
          const filtered = await productService.getProducts({
            ...filters,
            sortBy,
            sortOrder
          });
          setFilteredProducts(filtered);
        }
      } catch (err) {
        console.error('Error applying filters:', err);
        setFilteredProducts([]);
      }
    };

    applyFiltersAndSearch();
  }, [searchTerm, filters, sortBy, sortOrder, products]);

  const handleSearch = (term) => {
    setSearchTerm(term);
  };

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
  };

  const handleSortChange = (newSortBy, newSortOrder) => {
    setSortBy(newSortBy);
    setSortOrder(newSortOrder);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 pt-20">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-sky-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Cargando productos...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 pt-20">
        <div className="container mx-auto px-4 py-8">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
            <p className="text-red-800 mb-4">{error}</p>
            <button
              onClick={loadProducts}
              className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
            >
              Reintentar
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Catálogo de Productos</h1>
          <p className="text-gray-600">
            {filteredProducts.length} {filteredProducts.length === 1 ? 'producto encontrado' : 'productos encontrados'}
          </p>
        </div>

        {/* Controles */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
            {/* Búsqueda */}
            <div className="flex-1 w-full lg:max-w-md">
              <SearchBar onSearch={handleSearch} placeholder="Buscar productos..." />
            </div>

            {/* Controles de vista y ordenamiento */}
            <div className="flex items-center gap-4 w-full lg:w-auto">
              {/* Vista */}
              <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1">
                <button
                  onClick={() => setViewMode("grid")}
                  className={`p-2 rounded-md transition-colors ${
                    viewMode === "grid" ? "bg-white shadow-sm" : "hover:bg-gray-200"
                  }`}
                >
                  <Grid size={20} className={viewMode === "grid" ? "text-sky-600" : "text-gray-600"} />
                </button>
                <button
                  onClick={() => setViewMode("list")}
                  className={`p-2 rounded-md transition-colors ${
                    viewMode === "list" ? "bg-white shadow-sm" : "hover:bg-gray-200"
                  }`}
                >
                  <List size={20} className={viewMode === "list" ? "text-sky-600" : "text-gray-600"} />
                </button>
              </div>

              {/* Ordenamiento */}
              <SortOptions
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSortChange={handleSortChange}
              />
            </div>
          </div>

          {/* Filtros avanzados */}
          <div className="mt-4">
            <AdvancedFilters onFilterChange={handleFilterChange} />
          </div>
        </div>

        {/* Resultados */}
        <div className="mb-8">
          {filteredProducts.length === 0 ? (
            <div className="text-center py-12">
              <Search className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No se encontraron productos</h3>
              <p className="text-gray-500">
                {searchTerm || Object.keys(filters).length > 0
                  ? "Intenta con otros términos de búsqueda o ajusta los filtros"
                  : "No hay productos disponibles en este momento"
                }
              </p>
            </div>
          ) : viewMode === "grid" ? (
            <ProductGrid products={filteredProducts} />
          ) : (
            <ProductList products={filteredProducts} />
          )}
        </div>
      </div>
    </div>
  );
}