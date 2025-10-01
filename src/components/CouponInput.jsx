// src/components/CouponInput.jsx
import { useState } from 'react';
import { useDiscountsStore } from '../store/discounts';
import { Tag, X, CheckCircle, AlertCircle } from 'lucide-react';

export default function CouponInput() {
  const [code, setCode] = useState('');
  const [message, setMessage] = useState('');
  const { applyCoupon, removeCoupon, activeCoupon } = useDiscountsStore();

  const handleApply = () => {
    if (!code.trim()) {
      setMessage('Por favor ingresa un código');
      return;
    }

    const result = applyCoupon(code);
    if (result.success) {
      setMessage({
        type: 'success',
        text: `¡Cupón aplicado! Descuento: ${result.coupon.discount}%`
      });
      setCode('');
    } else {
      setMessage({
        type: 'error',
        text: result.error
      });
    }
  };

  const handleRemove = () => {
    removeCoupon();
    setMessage('');
    setCode('');
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleApply();
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm p-4">
      <h3 className="font-semibold mb-3 flex items-center gap-2">
        <Tag size={18} />
        ¿Tienes un cupón de descuento?
      </h3>
      
      {activeCoupon ? (
        <div className="flex items-center justify-between bg-green-50 border border-green-200 p-3 rounded-lg">
          <div className="flex items-center gap-2">
            <CheckCircle className="text-green-600" size={18} />
            <div>
              <p className="font-medium text-green-800 text-sm">
                Cupón: {activeCoupon.code}
              </p>
              <p className="text-green-600 text-xs">
                {activeCoupon.discount}% de descuento aplicado
              </p>
            </div>
          </div>
          <button
            onClick={handleRemove}
            className="text-red-600 hover:text-red-800 p-1"
            title="Remover cupón"
          >
            <X size={16} />
          </button>
        </div>
      ) : (
        <div className="flex gap-2">
          <div className="flex-1">
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ingresa tu código de cupón"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500 text-sm"
            />
          </div>
          <button
            onClick={handleApply}
            className="bg-sky-600 text-white px-4 py-2 rounded-lg hover:bg-sky-700 transition font-medium text-sm whitespace-nowrap"
          >
            Aplicar
          </button>
        </div>
      )}
      
      {message && (
        <p className={`mt-2 text-sm flex items-center gap-1 ${
          message.type === 'success' ? 'text-green-600' : 'text-red-600'
        }`}>
          <AlertCircle size={14} />
          {message.text || message}
        </p>
      )}
    </div>
  );
}