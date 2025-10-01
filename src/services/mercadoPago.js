// src/services/mercadoPago.js - VERSIÓN MEJORADA
// Simulación de Mercado Pago - Lista para integración futura

/**
 * Simula la creación de una preferencia de pago en Mercado Pago
 */
export const createPreference = async (orderData) => {
  try {
    console.log('💳 [SIMULACIÓN] Creando preferencia de pago:', {
      orderId: orderData.id,
      total: orderData.totals.total,
      items: orderData.items.length,
      customer: orderData.shippingAddress.name
    });

    // Simular tiempo de API
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // En producción, esto llamaría a:
    // const preference = await mercadopago.preferences.create({...});
    // return preference.body;
    
    const mockPreference = {
      id: 'mock-preference-' + Date.now(),
      init_point: 'https://www.mercadopago.com.ar/checkout/v1/redirect?pref_id=mock123',
      sandbox_init_point: 'https://sandbox.mercadopago.com.ar/checkout/v1/redirect?pref_id=mock123',
      external_reference: orderData.id
    };
    
    console.log('✅ [SIMULACIÓN] Preferencia creada:', mockPreference.id);
    return mockPreference;
  } catch (error) {
    console.error('❌ [SIMULACIÓN] Error creando preferencia:', error);
    throw new Error('No se pudo conectar con el servicio de pagos');
  }
};

/**
 * Simula la consulta del estado de un pago
 */
export const getPaymentStatus = async (paymentId) => {
  try {
    console.log('🔍 [SIMULACIÓN] Consultando estado de pago:', paymentId);
    
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // En producción:
    // const payment = await mercadopago.payment.get(paymentId);
    // return payment.body;
    
    const mockPayment = {
      id: paymentId,
      status: 'approved', // approved, rejected, pending, in_process
      status_detail: 'accredited',
      transaction_amount: 1000,
      order_id: `ORD-${Date.now()}`,
      date_approved: new Date().toISOString()
    };
    
    return mockPayment;
  } catch (error) {
    console.error('❌ [SIMULACIÓN] Error consultando pago:', error);
    throw new Error('No se pudo verificar el estado del pago');
  }
};

/**
 * Simula la cancelación de un pago pendiente
 */
export const cancelPendingPayment = async (paymentId) => {
  try {
    console.log('🚫 [SIMULACIÓN] Cancelando pago:', paymentId);
    
    await new Promise(resolve => setTimeout(resolve, 800));
    
    return { success: true, message: 'Pago cancelado exitosamente' };
  } catch (error) {
    console.error('❌ [SIMULACIÓN] Error cancelando pago:', error);
    throw new Error('No se pudo cancelar el pago');
  }
};

// Función para debug
export const debugMercadoPago = () => {
  console.log('💳 Mercado Pago - Modo Simulación');
  console.log('En producción, este servicio se integrará con:');
  console.log('• Mercado Pago SDK oficial');
  console.log('• API de Mercado Pago');
  console.log('• Webhooks para notificaciones');
};