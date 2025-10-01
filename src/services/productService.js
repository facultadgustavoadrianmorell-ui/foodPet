// src/services/productService.js - VERSIÓN CON FIREBASE REAL
import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  getDocs, 
  query,
  orderBy
} from 'firebase/firestore';
import { db } from '../firebase/config';

// Cache local
let productsCache = null;
let lastCacheUpdate = null;
const CACHE_DURATION = 1 * 60 * 1000; // 1 minuto

const simulateNetworkDelay = () => new Promise(resolve => 
  setTimeout(resolve, Math.random() * 200 + 100)
);

export const productService = {
  // ========== OPERACIONES FIREBASE ==========
  
  async getProducts(filters = {}) {
    await simulateNetworkDelay();
    
    try {
      // Obtener de Firebase
      const productsRef = collection(db, 'products');
      const q = query(productsRef, orderBy('createdAt', 'desc'));
      const querySnapshot = await getDocs(q);
      
      const products = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      // Formatear productos
      const formattedProducts = products.map(product => ({
        id: product.id,
        name: product.name || 'Producto sin nombre',
        description: product.description || '',
        price: product.price || 0,
        originalPrice: product.originalPrice || product.price || 0,
        category: product.category || 'general',
        subcategory: product.subcategory || '',
        brand: product.brand || '',
        image: product.image || 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=300&h=300&fit=crop',
        images: product.images || [],
        tags: product.tags || [],
        sku: product.sku || `SKU-${product.id}`,
        stock: product.stock || 0,
        featured: product.featured || false,
        status: product.status || 'active',
        views: product.views || 0,
        purchases: product.purchases || 0,
        rating: product.rating || 0,
        reviewCount: product.reviewCount || 0,
        createdAt: product.createdAt || new Date().toISOString(),
        updatedAt: product.updatedAt || new Date().toISOString()
      }));

      // Actualizar cache
      productsCache = formattedProducts;
      lastCacheUpdate = Date.now();

      return this.applyFilters(formattedProducts, filters);
    } catch (error) {
      console.error('Error getting products from Firebase:', error);
      // Fallback: array vacío
      return [];
    }
  },

  async getProduct(id) {
    await simulateNetworkDelay();
    
    try {
      if (productsCache) {
        const cachedProduct = productsCache.find(p => p.id === id);
        if (cachedProduct) return cachedProduct;
      }

      const products = await this.getProducts({});
      return products.find(p => p.id === id) || null;
    } catch (error) {
      console.error('Error getting product:', error);
      return null;
    }
  },

  async createProduct(productData) {
    await simulateNetworkDelay();
    
    try {
      const productsRef = collection(db, 'products');
      const productWithTimestamp = {
        ...productData,
        createdAt: new Date(),
        updatedAt: new Date(),
        views: 0,
        purchases: 0,
        rating: 0,
        reviewCount: 0
      };
      
      const docRef = await addDoc(productsRef, productWithTimestamp);
      
      // Invalidar cache
      this.clearCache();
      
      return { id: docRef.id, ...productData };
    } catch (error) {
      console.error('Error creating product:', error);
      throw new Error('No se pudo crear el producto: ' + error.message);
    }
  },

  async updateProduct(productId, productData) {
    await simulateNetworkDelay();
    
    try {
      const productRef = doc(db, 'products', productId);
      const productWithTimestamp = {
        ...productData,
        updatedAt: new Date()
      };
      
      await updateDoc(productRef, productWithTimestamp);
      
      // Invalidar cache
      this.clearCache();
      
      return { id: productId, ...productData };
    } catch (error) {
      console.error('Error updating product:', error);
      throw new Error('No se pudo actualizar el producto: ' + error.message);
    }
  },

  async deleteProduct(productId) {
    await simulateNetworkDelay();
    
    try {
      const productRef = doc(db, 'products', productId);
      await deleteDoc(productRef);
      
      // Invalidar cache
      this.clearCache();
      
      return productId;
    } catch (error) {
      console.error('Error deleting product:', error);
      throw new Error('No se pudo eliminar el producto: ' + error.message);
    }
  },

  // ========== BÚSQUEDA Y FILTRADO ==========
  
  async searchProducts(query, filters = {}) {
    await simulateNetworkDelay();
    
    try {
      let products = await this.getProducts({});
      
      if (query && query.trim().length > 0) {
        const searchTerm = query.toLowerCase().trim();
        products = products.filter(product => {
          const name = (product.name || '').toLowerCase();
          const description = (product.description || '').toLowerCase();
          const category = (product.category || '').toLowerCase();
          const brand = (product.brand || '').toLowerCase();
          const tags = product.tags || [];

          return name.includes(searchTerm) ||
                 description.includes(searchTerm) ||
                 category.includes(searchTerm) ||
                 brand.includes(searchTerm) ||
                 tags.some(tag => 
                   (tag || '').toLowerCase().includes(searchTerm)
                 );
        });
      }

      products = this.applyFilters(products, filters);

      if (query && query.trim().length > 0) {
        products = this.sortByRelevance(products, query);
      }

      return products;
    } catch (error) {
      console.error('Error searching products:', error);
      return [];
    }
  },

  applyFilters(products, filters) {
    let filtered = [...products];

    if (filters.category) {
      filtered = filtered.filter(product => product.category === filters.category);
    }

    if (filters.subcategory) {
      filtered = filtered.filter(product => product.subcategory === filters.subcategory);
    }

    if (filters.brand) {
      filtered = filtered.filter(product => product.brand === filters.brand);
    }

    if (filters.priceRange) {
      filtered = filtered.filter(product => 
        product.price >= filters.priceRange.min && 
        product.price <= filters.priceRange.max
      );
    }

    if (filters.inStock) {
      filtered = filtered.filter(product => (product.stock || 0) > 0);
    }

    if (filters.featured) {
      filtered = filtered.filter(product => product.featured === true);
    }

    if (filters.status) {
      filtered = filtered.filter(product => product.status === filters.status);
    }

    if (filters.sortBy) {
      filtered.sort((a, b) => {
        const order = filters.sortOrder === 'desc' ? -1 : 1;
        
        switch (filters.sortBy) {
          case 'price':
            return (a.price - b.price) * order;
          case 'name':
            return (a.name || '').localeCompare(b.name || '') * order;
          case 'createdAt':
            return (new Date(a.createdAt) - new Date(b.createdAt)) * order;
          case 'popularity':
            const scoreA = (a.views || 0) + (a.purchases || 0) * 2;
            const scoreB = (b.views || 0) + (b.purchases || 0) * 2;
            return (scoreA - scoreB) * order;
          case 'stock':
            return ((a.stock || 0) - (b.stock || 0)) * order;
          default:
            return 0;
        }
      });
    }

    if (filters.limit) {
      filtered = filtered.slice(0, filters.limit);
    }

    return filtered;
  },

  sortByRelevance(products, query) {
    const searchTerm = query.toLowerCase();
    
    return products.sort((a, b) => {
      let scoreA = 0;
      let scoreB = 0;

      if ((a.name || '').toLowerCase().includes(searchTerm)) scoreA += 3;
      if ((b.name || '').toLowerCase().includes(searchTerm)) scoreB += 3;

      if ((a.description || '').toLowerCase().includes(searchTerm)) scoreA += 2;
      if ((b.description || '').toLowerCase().includes(searchTerm)) scoreB += 2;

      if ((a.category || '').toLowerCase().includes(searchTerm)) scoreA += 1;
      if ((b.category || '').toLowerCase().includes(searchTerm)) scoreB += 1;

      if (a.tags) {
        a.tags.forEach(tag => {
          if ((tag || '').toLowerCase().includes(searchTerm)) scoreA += 1;
        });
      }
      if (b.tags) {
        b.tags.forEach(tag => {
          if ((tag || '').toLowerCase().includes(searchTerm)) scoreB += 1;
        });
      }

      return scoreB - scoreA;
    });
  },

  // ========== ESTADÍSTICAS ==========

  async getProductsStats() {
    try {
      const products = await this.getProducts({});
      
      return {
        total: products.length,
        active: products.filter(p => p.status === 'active').length,
        outOfStock: products.filter(p => (p.stock || 0) === 0).length,
        featured: products.filter(p => p.featured).length,
        totalStock: products.reduce((sum, p) => sum + (p.stock || 0), 0),
        totalValue: products.reduce((sum, p) => sum + (p.price || 0) * (p.stock || 0), 0)
      };
    } catch (error) {
      console.error('Error getting products stats:', error);
      return {
        total: 0,
        active: 0,
        outOfStock: 0,
        featured: 0,
        totalStock: 0,
        totalValue: 0
      };
    }
  },

  // ========== CACHE ==========

  clearCache() {
    productsCache = null;
    lastCacheUpdate = null;
  },

  getCacheInfo() {
    return {
      hasCache: !!productsCache,
      cacheSize: productsCache ? productsCache.length : 0,
      lastUpdate: lastCacheUpdate,
      age: lastCacheUpdate ? Date.now() - lastCacheUpdate : null
    };
  }
};

export default productService;