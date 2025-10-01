// src/store/cart.js - VERSIÓN LIMPIA
import { create } from "zustand"
import { persist, createJSONStorage } from "zustand/middleware"

const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      
      // Abrir/cerrar carrito
      open: () => set({ isOpen: true }),
      close: () => set({ isOpen: false }),
      toggle: () => set({ isOpen: !get().isOpen }),

      // Agregar producto al carrito
      add: (product, quantity = 1) => {
        set((state) => {
          const existingItemIndex = state.items.findIndex(item => item.id === product.id);
          
          let newItems;
          
          if (existingItemIndex >= 0) {
            // Producto ya existe, actualizar cantidad
            newItems = state.items.map((item, index) => 
              index === existingItemIndex 
                ? { ...item, quantity: item.quantity + quantity }
                : item
            );
          } else {
            // Producto nuevo, agregar al carrito
            const newItem = {
              ...product,
              quantity: quantity,
              addedAt: new Date().toISOString()
            };
            newItems = [...state.items, newItem];
          }
          
          return { items: newItems };
        });
      },

      // Remover producto del carrito
      remove: (id) => {
        set((state) => ({
          items: state.items.filter((item) => item.id !== id),
        }));
      },

      // Incrementar cantidad
      increment: (id) => {
        set((state) => ({
          items: state.items.map((item) =>
            item.id === id ? { ...item, quantity: item.quantity + 1 } : item
          ),
        }));
      },

      // Decrementar cantidad
      decrement: (id) => {
        set((state) => {
          const item = state.items.find((item) => item.id === id);
          if (item && item.quantity <= 1) {
            return {
              items: state.items.filter((item) => item.id !== id),
            };
          }
          
          return {
            items: state.items.map((item) =>
              item.id === id ? { ...item, quantity: item.quantity - 1 } : item
            ),
          };
        });
      },

      // Limpiar carrito
      clear: () => {
        set({ items: [] });
      },

      // Calcular subtotal
      getSubtotal: () => {
        return get().items.reduce((total, item) => total + (item.price * item.quantity), 0);
      },

      // Calcular total de items
      getTotalItems: () => {
        return get().items.reduce((total, item) => total + item.quantity, 0);
      },

      // Calcular costo de envío (gratis sobre $20,000)
      getShipping: () => {
        const subtotal = get().getSubtotal();
        return subtotal >= 20000 ? 0 : 1500;
      },

      // Calcular total
      getTotal: () => {
        const subtotal = get().getSubtotal();
        const shipping = get().getShipping();
        return subtotal + shipping;
      },

      // Verificar si el carrito está vacío
      isEmpty: () => {
        return get().items.length === 0;
      },

      // Obtener item específico
      getItem: (id) => {
        return get().items.find(item => item.id === id);
      },
    }),
    {
      name: "petfood-cart-v2",
      storage: createJSONStorage(() => localStorage),
      version: 1,
    }
  )
)

export default useCartStore