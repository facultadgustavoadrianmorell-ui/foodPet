// src/store/search.js - OPTIMIZADO
import { create } from "zustand"

// Memoización de funciones costosas
const memoize = (fn) => {
  const cache = new Map();
  return (...args) => {
    const key = JSON.stringify(args);
    if (cache.has(key)) return cache.get(key);
    const result = fn(...args);
    cache.set(key, result);
    return result;
  };
};

const useSearchStore = create((set, get) => ({
  // Estado de búsqueda
  searchQuery: "",
  selectedCategory: "",
  selectedSubcategory: "",
  
  // Filtros
  filters: {
    brands: [],
    minPrice: null,
    maxPrice: null,
    minRating: 0,
    inStock: false,
    onSale: false
  },
  
  // Ordenamiento
  sortBy: "relevance",
  
  // Resultados (cache)
  searchResults: [],
  isSearching: false,
  lastSearchParams: null,
  
  // Actions
  setSearchQuery: (query) => set({ searchQuery: query }),
  
  setCategory: (category) => set({ 
    selectedCategory: category,
    selectedSubcategory: "" // Reset subcategoría
  }),
  
  setSubcategory: (subcategory) => set({ selectedSubcategory: subcategory }),
  
  updateFilters: (newFilters) => set((state) => ({
    filters: { ...state.filters, ...newFilters }
  })),
  
  resetFilters: () => set({
    filters: {
      brands: [],
      minPrice: null,
      maxPrice: null,
      minRating: 0,
      inStock: false,
      onSale: false
    }
  }),
  
  setSortBy: (sortOption) => set({ sortBy: sortOption }),
  
  // Búsqueda optimizada con debounce
  performSearch: (products, searchParams = {}) => {
    const currentState = get();
    const {
      query = currentState.searchQuery,
      category = currentState.selectedCategory,
      subcategory = currentState.selectedSubcategory,
      filters = currentState.filters,
      sortBy = currentState.sortBy
    } = searchParams;
    
    // Verificar si la búsqueda es la misma que la anterior
    const searchKey = JSON.stringify({ query, category, subcategory, filters, sortBy });
    if (currentState.lastSearchParams === searchKey) {
      return currentState.searchResults; // Retornar resultados cacheados
    }
    
    set({ isSearching: true });
    
    // Usar Web Worker o setTimeout para no bloquear el UI
    setTimeout(() => {
      const results = get().applyFiltersAndSort(products, {
        query, category, subcategory, filters, sortBy
      });
      
      set({ 
        searchResults: results,
        isSearching: false,
        lastSearchParams: searchKey
      });
    }, 0);
  },
  
  // Separar la lógica pesada de filtrado
  applyFiltersAndSort: (products, params) => {
    let results = [...products];
    const { query, category, subcategory, filters, sortBy } = params;
    
    // Filtro por texto de búsqueda (optimizado)
    if (query.trim()) {
      const searchTerms = query.toLowerCase().split(' ').filter(term => term.length > 2);
      if (searchTerms.length > 0) {
        results = results.filter(product => 
          searchTerms.some(term =>
            product.name.toLowerCase().includes(term) ||
            product.description.toLowerCase().includes(term) ||
            product.brand?.toLowerCase().includes(term)
          )
        );
      }
    }
    
    // Filtros rápidos primero
    if (category) {
      results = results.filter(product => product.category === category);
    }
    
    if (subcategory) {
      results = results.filter(product => product.subcategory === subcategory);
    }
    
    // Filtros más costosos después de reducir el dataset
    const { brands, minPrice, maxPrice, minRating, inStock, onSale } = filters;
    
    if (brands.length > 0) {
      const brandSet = new Set(brands);
      results = results.filter(product => brandSet.has(product.brand));
    }
    
    if (minPrice !== null) {
      results = results.filter(product => product.price >= minPrice);
    }
    
    if (maxPrice !== null) {
      results = results.filter(product => product.price <= maxPrice);
    }
    
    if (minRating > 0) {
      results = results.filter(product => (product.rating || 0) >= minRating);
    }
    
    if (inStock) {
      results = results.filter(product => product.stock > 0);
    }
    
    if (onSale) {
      results = results.filter(product => 
        product.originalPrice && product.originalPrice > product.price
      );
    }
    
    // Ordenamiento
    return get().sortResults(results, sortBy);
  },
  
  // Función de ordenamiento optimizada
  sortResults: (results, sortBy) => {
    const sorted = [...results];
    
    switch (sortBy) {
      case "price_asc":
        return sorted.sort((a, b) => a.price - b.price);
      
      case "price_desc":
        return sorted.sort((a, b) => b.price - a.price);
      
      case "rating":
        return sorted.sort((a, b) => (b.rating || 0) - (a.rating || 0));
      
      case "name_asc":
        return sorted.sort((a, b) => a.name.localeCompare(b.name));
      
      case "name_desc":
        return sorted.sort((a, b) => b.name.localeCompare(a.name));
      
      case "newest":
        return sorted.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
      
      default: // relevance
        return sorted;
    }
  },
  
  // Memoizar funciones costosas
  getUniqueBrands: memoize((products) => {
    const brands = products
      .map(product => product.brand)
      .filter(brand => brand)
      .filter((brand, index, self) => self.indexOf(brand) === index);
    
    return brands.sort();
  }),
  
  getPriceRange: memoize((products) => {
    if (products.length === 0) return { min: 0, max: 0 };
    
    const prices = products.map(product => product.price);
    return {
      min: Math.min(...prices),
      max: Math.max(...prices)
    };
  }),
  
  resetSearch: () => set({
    searchQuery: "",
    selectedCategory: "",
    selectedSubcategory: "",
    filters: {
      brands: [],
      minPrice: null,
      maxPrice: null,
      minRating: 0,
      inStock: false,
      onSale: false
    },
    sortBy: "relevance",
    searchResults: [],
    lastSearchParams: null
  })
}));

export default useSearchStore;