// src/store/userProfile.js - NUEVO STORE PARA PERFIL
import { create } from "zustand"
import { persist, createJSONStorage } from "zustand/middleware"

const useUserProfileStore = create(
  persist(
    (set, get) => ({
      // Datos del perfil del usuario
      profile: {
        name: "",
        email: "",
        phone: "",
        dni: "",
        avatar: ""
      },
      
      // Direcciones guardadas
      addresses: [],
      
      // Métodos de pago guardados
      paymentMethods: [],
      
      // Preferencias de notificación
      notifications: {
        email: true,
        promotions: true,
        orderUpdates: true,
        stockAlerts: false,
        newsletter: true
      },
      
      // Actualizar perfil
      updateProfile: (newProfile) => {
        set((state) => ({
          profile: { ...state.profile, ...newProfile }
        }));
      },
      
      // Direcciones
      addAddress: (address) => {
        const newAddress = {
          ...address,
          id: Date.now(),
          isDefault: get().addresses.length === 0 // Primera dirección es default
        };
        
        set((state) => ({
          addresses: [...state.addresses, newAddress]
        }));
      },
      
      updateAddress: (id, updatedAddress) => {
        set((state) => ({
          addresses: state.addresses.map(addr =>
            addr.id === id ? { ...addr, ...updatedAddress } : addr
          )
        }));
      },
      
      deleteAddress: (id) => {
        set((state) => ({
          addresses: state.addresses.filter(addr => addr.id !== id)
        }));
      },
      
      setDefaultAddress: (id) => {
        set((state) => ({
          addresses: state.addresses.map(addr => ({
            ...addr,
            isDefault: addr.id === id
          }))
        }));
      },
      
      // Métodos de pago
      addPaymentMethod: (paymentMethod) => {
        const newPaymentMethod = {
          ...paymentMethod,
          id: Date.now(),
          isDefault: get().paymentMethods.length === 0
        };
        
        set((state) => ({
          paymentMethods: [...state.paymentMethods, newPaymentMethod]
        }));
      },
      
      deletePaymentMethod: (id) => {
        set((state) => ({
          paymentMethods: state.paymentMethods.filter(pm => pm.id !== id)
        }));
      },
      
      setDefaultPaymentMethod: (id) => {
        set((state) => ({
          paymentMethods: state.paymentMethods.map(pm => ({
            ...pm,
            isDefault: pm.id === id
          }))
        }));
      },
      
      // Notificaciones
      updateNotifications: (newNotifications) => {
        set((state) => ({
          notifications: { ...state.notifications, ...newNotifications }
        }));
      },
      
      // Obtener dirección por defecto
      getDefaultAddress: () => {
        return get().addresses.find(addr => addr.isDefault) || get().addresses[0];
      },
      
      // Obtener método de pago por defecto
      getDefaultPaymentMethod: () => {
        return get().paymentMethods.find(pm => pm.isDefault) || get().paymentMethods[0];
      }
    }),
    {
      name: "petfood-user-profile-v1",
      storage: createJSONStorage(() => localStorage),
    }
  )
)

export default useUserProfileStore;