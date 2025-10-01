// src/store/discounts.js - CORREGIDO
import { create } from 'zustand';

// CORRECCIÓN: Exportar el hook directamente sin default
export const useDiscountsStore = create((set, get) => ({
  coupons: [
    {
      code: 'BIENVENIDA10',
      discount: 10,
      type: 'percentage',
      minAmount: 5000,
      validUntil: '2024-12-31',
      used: false
    },
    {
      code: 'ENVIOGRATIS',
      discount: 0,
      type: 'free_shipping',
      minAmount: 20000,
      validUntil: '2024-12-31',
      used: false
    },
    {
      code: 'PETLOVER15',
      discount: 15,
      type: 'percentage',
      minAmount: 10000,
      validUntil: '2024-12-31',
      used: false
    }
  ],
  activeCoupon: null,

  applyCoupon: (code) => {
    const { coupons } = get();
    const coupon = coupons.find(c => 
      c.code === code.toUpperCase() && 
      !c.used && 
      new Date(c.validUntil) > new Date()
    );

    if (coupon) {
      set({ activeCoupon: coupon });
      return { success: true, coupon };
    }
    return { success: false, error: 'Cupón inválido o expirado' };
  },

  removeCoupon: () => set({ activeCoupon: null }),

  calculateDiscount: (subtotal) => {
    const { activeCoupon } = get();
    if (!activeCoupon) return 0;

    if (activeCoupon.type === 'percentage') {
      return (subtotal * activeCoupon.discount) / 100;
    } else if (activeCoupon.type === 'fixed') {
      return activeCoupon.discount;
    } else if (activeCoupon.type === 'free_shipping') {
      // Para envío gratis, el descuento sería el costo de envío
      // Esto se manejaría en el cálculo de envío
      return 0;
    }
    return 0;
  },

  // Nuevos métodos para gestión de cupones
  markCouponAsUsed: (code) => {
    set(state => ({
      coupons: state.coupons.map(coupon =>
        coupon.code === code ? { ...coupon, used: true } : coupon
      )
    }));
  },

  addCoupon: (newCoupon) => {
    set(state => ({
      coupons: [...state.coupons, newCoupon]
    }));
  },

  getAvailableCoupons: () => {
    const { coupons } = get();
    return coupons.filter(coupon => 
      !coupon.used && new Date(coupon.validUntil) > new Date()
    );
  }
}));

// Si necesitas exportar por defecto también, puedes agregar:
// export default useDiscountsStore;