// src/services/paymentService.js
import axios from 'axios';

const MERCADOPAGO_API_URL = 'http://localhost:3001/api/mercadopago'; // Tu backend

export const paymentService = {
  async createPreference(cartItems, user) {
    const preference = {
      items: cartItems.map(item => ({
        title: item.name,
        unit_price: item.price,
        quantity: item.quantity,
        currency_id: 'ARS'
      })),
      payer: {
        name: user.name,
        email: user.email,
      },
      back_urls: {
        success: `${window.location.origin}/checkout/success`,
        failure: `${window.location.origin}/checkout/failure`,
        pending: `${window.location.origin}/checkout/pending`
      },
      auto_return: 'approved',
      notification_url: `${window.location.origin}/api/webhooks/mercadopago`
    };

    const response = await axios.post(`${MERCADOPAGO_API_URL}/create_preference`, preference);
    return response.data;
  },

  async getPaymentStatus(paymentId) {
    const response = await axios.get(`${MERCADOPAGO_API_URL}/payment/${paymentId}`);
    return response.data;
  }
};