// src/services/emailService.js
// Simulación de servicio de email - En producción integrar con EmailJS, SendGrid, etc.

export const sendOrderConfirmationEmail = async (order, paymentMethod) => {
  try {
    console.log('📧 Enviando email de confirmación:', {
      to: order.user.email,
      orderId: order.id,
      paymentMethod: paymentMethod,
      total: order.totals.total
    });

    // Simular envío de email
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    console.log('✅ Email de confirmación enviado exitosamente');
    return true;
  } catch (error) {
    console.error('❌ Error enviando email de confirmación:', error);
    return false;
  }
};

export const sendStatusUpdateEmail = async (order, newStatus, note = '') => {
  try {
    console.log('📧 Enviando email de actualización:', {
      to: order.user.email,
      orderId: order.id,
      newStatus: newStatus,
      note: note
    });

    // Simular envío de email
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    console.log('✅ Email de actualización enviado exitosamente');
    return true;
  } catch (error) {
    console.error('❌ Error enviando email de actualización:', error);
    return false;
  }
};

export const sendPaymentInstructionsEmail = async (order, bankDetails) => {
  try {
    console.log('📧 Enviando instrucciones de pago:', {
      to: order.user.email,
      orderId: order.id,
      bankDetails: bankDetails
    });

    await new Promise(resolve => setTimeout(resolve, 1000));
    
    console.log('✅ Email de instrucciones de pago enviado exitosamente');
    return true;
  } catch (error) {
    console.error('❌ Error enviando email de instrucciones:', error);
    return false;
  }
};