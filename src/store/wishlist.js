// src/store/wishlist.js
import { create } from "zustand"
import { persist, createJSONStorage } from "zustand/middleware"

const useWishlistStore = create(
  persist(
    (set, get) => ({
      // Productos en la wishlist
      items: [],
      
      // Agregar producto a la wishlist
      addToWishlist: (product) => {
        set((state) => {
          // Verificar si el producto ya está en la wishlist
          const exists = state.items.find(item => item.id === product.id);
          if (exists) {
            return state; // No agregar duplicados
          }
          
          return {
            items: [...state.items, { 
              ...product, 
              addedAt: new Date().toISOString() 
            }]
          };
        });
      },
      
      // Remover producto de la wishlist
      removeFromWishlist: (productId) => {
        set((state) => ({
          items: state.items.filter(item => item.id !== productId)
        }));
      },
      
      // Verificar si un producto está en la wishlist
      isInWishlist: (productId) => {
        return get().items.some(item => item.id === productId);
      },
      
      // Limpiar toda la wishlist
      clearWishlist: () => {
        set({ items: [] });
      },
      
      // Obtener cantidad de productos en wishlist
      getWishlistCount: () => {
        return get().items.length;
      },
      
      // Compartir wishlist (generar URL)
      shareWishlist: () => {
        const items = get().items;
        const wishlistData = {
          items: items.map(item => ({
            id: item.id,
            name: item.name,
            price: item.price
          })),
          sharedAt: new Date().toISOString()
        };
        
        // Codificar datos para URL
        const encodedData = btoa(JSON.stringify(wishlistData));
        const shareUrl = `${window.location.origin}/wishlist/shared?data=${encodedData}`;
        
        return shareUrl;
      },
      
      // Cargar wishlist compartida
      loadSharedWishlist: (encodedData) => {
        try {
          const wishlistData = JSON.parse(atob(encodedData));
          return wishlistData.items || [];
        } catch (error) {
          console.error('Error cargando wishlist compartida:', error);
          return [];
        }
      }
    }),
    {
      name: "petfood-wishlist-v1",
      storage: createJSONStorage(() => localStorage),
    }
  )
)

export default useWishlistStore;