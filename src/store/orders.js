// store/orders.js - VERSIÓN COMPLETA CON PAGOS Y EMAILS
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { sendOrderConfirmationEmail, sendStatusUpdateEmail } from "../services/emailService";

const useOrdersStore = create(
  persist(
    (set, get) => ({
      orders: [],
      
      // Crear nuevo pedido - MEJORADO
      createOrder: (items, user, shippingAddress, totals, paymentMethod = 'mercadopago') => {
        const now = new Date().toISOString();
        
        // Calcular total con descuento si es transferencia
        let finalTotal = totals.total;
        let discount = 0;
        
        if (paymentMethod === 'transfer') {
          discount = totals.subtotal * 0.1; // 10% de descuento
          finalTotal = totals.total - discount;
        }
        
        const order = {
          id: `ORD-${Date.now()}`,
          items: items.map(item => ({
            id: item.id,
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            image: item.image || '',
            category: item.category || ''
          })),
          user: {
            uid: user?.uid,
            email: user?.email,
            name: user?.displayName || shippingAddress.name
          },
          shippingAddress: {
            ...shippingAddress,
            city: "Ciudad de Corrientes",
            province: "Corrientes",
            postalCode: "3400"
          },
          totals: {
            subtotal: totals.subtotal,
            shipping: totals.shipping,
            total: finalTotal, // Usar el total con descuento si aplica
            itemsCount: totals.itemsCount,
            discount: discount // Nuevo campo para el descuento
          },
          payment: {
            method: paymentMethod,
            status: paymentMethod === 'mercadopago' ? 'pending' : 'pending_offline',
            discountApplied: paymentMethod === 'transfer'
          },
          status: paymentMethod === 'transfer' ? 'confirmed' : 'pending', // Confirmado inmediato para transferencia
          statusHistory: [
            {
              status: paymentMethod === 'transfer' ? 'confirmed' : 'pending',
              timestamp: now,
              note: paymentMethod === 'transfer' 
                ? 'Pedido confirmado - Esperando transferencia' 
                : 'Pedido recibido'
            }
          ],
          createdAt: now,
          estimatedDelivery: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
          lastUpdated: now
        };
        
        set(state => ({ 
          orders: [order, ...state.orders] 
        }));

        // Enviar email de confirmación (no bloquear el proceso principal)
        setTimeout(() => {
          sendOrderConfirmationEmail(order, paymentMethod).catch(error => {
            console.error('Error enviando email de confirmación:', error);
          });
        }, 1000);
        
        return order;
      },
      
      // Obtener pedido por ID
      getOrder: (orderId) => {
        return get().orders.find(order => order.id === orderId);
      },
      
      // Obtener pedidos del usuario actual
      getUserOrders: (userId) => {
        return get().orders
          .filter(order => order.user.uid === userId)
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      },
      
      // Obtener todos los pedidos (para admin)
      getAllOrders: () => {
        return get().orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      },
      
      // Actualizar estado del pedido con historial - MEJORADO
      updateOrderStatus: (orderId, newStatus, note = '') => {
        const now = new Date().toISOString();
        
        const statusNotes = {
          pending: 'Pedido recibido',
          confirmed: 'Pedido confirmado',
          preparing: 'Preparando tu pedido',
          shipped: 'Pedido en camino',
          delivered: 'Pedido entregado',
          cancelled: 'Pedido cancelado'
        };

        let updatedOrders = [];
        
        set(state => {
          updatedOrders = state.orders.map(order =>
            order.id === orderId 
              ? { 
                  ...order, 
                  status: newStatus,
                  lastUpdated: now,
                  statusHistory: [
                    ...order.statusHistory,
                    {
                      status: newStatus,
                      timestamp: now,
                      note: note || statusNotes[newStatus] || `Estado actualizado a ${newStatus}`
                    }
                  ]
                }
              : order
          );
          
          return { orders: updatedOrders };
        });

        // Enviar email de actualización (no bloquear el proceso principal)
        const updatedOrder = updatedOrders.find(order => order.id === orderId);
        if (updatedOrder && newStatus !== 'pending') {
          setTimeout(() => {
            sendStatusUpdateEmail(updatedOrder, newStatus, note).catch(error => {
              console.error('Error enviando email de actualización:', error);
            });
          }, 1000);
        }
        
        return true;
      },
      
      // NUEVO: Actualizar estado de pago
      updatePaymentStatus: (orderId, paymentStatus, paymentData = {}) => {
        const now = new Date().toISOString();
        
        set(state => ({
          orders: state.orders.map(order =>
            order.id === orderId 
              ? { 
                  ...order, 
                  payment: {
                    ...order.payment,
                    status: paymentStatus,
                    ...paymentData,
                    updatedAt: now
                  },
                  lastUpdated: now
                }
              : order
          )
        }));

        // Si el pago es aprobado, actualizar estado del pedido
        if (paymentStatus === 'approved') {
          get().updateOrderStatus(orderId, 'confirmed', 'Pago aprobado exitosamente');
        }
        
        return true;
      },
      
      // Obtener historial de estados de un pedido
      getOrderStatusHistory: (orderId) => {
        const order = get().orders.find(order => order.id === orderId);
        return order ? order.statusHistory : [];
      },
      
      // NUEVO: Obtener pedidos por estado
      getOrdersByStatus: (status) => {
        return get().orders.filter(order => order.status === status);
      },
      
      // NUEVO: Obtener estadísticas
      getOrderStats: () => {
        const orders = get().orders;
        const now = new Date();
        const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
        
        return {
          total: orders.length,
          pending: orders.filter(o => o.status === 'pending').length,
          confirmed: orders.filter(o => o.status === 'confirmed').length,
          preparing: orders.filter(o => o.status === 'preparing').length,
          shipped: orders.filter(o => o.status === 'shipped').length,
          delivered: orders.filter(o => o.status === 'delivered').length,
          cancelled: orders.filter(o => o.status === 'cancelled').length,
          revenue: orders.reduce((sum, order) => sum + order.totals.total, 0),
          recentOrders: orders.filter(o => new Date(o.createdAt) > lastMonth).length
        };
      },
      
      // NUEVO: Buscar pedidos
      searchOrders: (query) => {
        const orders = get().orders;
        const searchTerm = query.toLowerCase();
        
        return orders.filter(order => 
          order.id.toLowerCase().includes(searchTerm) ||
          order.user.name.toLowerCase().includes(searchTerm) ||
          order.user.email.toLowerCase().includes(searchTerm) ||
          order.shippingAddress.name.toLowerCase().includes(searchTerm) ||
          order.shippingAddress.neighborhood.toLowerCase().includes(searchTerm) ||
          order.items.some(item => item.name.toLowerCase().includes(searchTerm))
        );
      },
      
      // Eliminar pedido
      deleteOrder: (orderId) => {
        set(state => ({
          orders: state.orders.filter(order => order.id !== orderId)
        }));
      },
      
      // Verificar si hay pedidos
      hasOrders: () => {
        return get().orders.length > 0;
      },
      
      // NUEVO: Limpiar todos los pedidos (útil para testing)
      clearAllOrders: () => {
        set({ orders: [] });
      }
    }),
    {
      name: "etfood-orders",
      version: 3, // Incrementar versión por los nuevos campos
      migrate: (persistedState, version) => {
        // Migración de versiones anteriores
        if (version === 0 || version === 1) {
          // Si viene de versión antigua, agregar campos nuevos
          return {
            ...persistedState,
            orders: persistedState.orders?.map(order => ({
              ...order,
              payment: order.payment || {
                method: 'mercadopago',
                status: 'pending'
              },
              totals: {
                ...order.totals,
                discount: order.totals?.discount || 0
              }
            })) || []
          };
        }
        return persistedState;
      }
    }
  )
);

export default useOrdersStore;