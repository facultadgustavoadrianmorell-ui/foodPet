// src/pages/PaymentResult.jsx
import { useEffect, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { CheckCircle2, XCircle, Clock, Loader, Mail } from 'lucide-react'
import useOrdersStore from '../store/orders'

export default function PaymentResult() {
  const [searchParams] = useSearchParams()
  const { updateOrderStatus, getOrder, updatePaymentStatus } = useOrdersStore()
  const [paymentStatus, setPaymentStatus] = useState('loading')
  const [order, setOrder] = useState(null)

  const paymentId = searchParams.get('payment_id')
  const status = searchParams.get('status')
  const externalReference = searchParams.get('external_reference')

  useEffect(() => {
    const processPaymentResult = async () => {
      try {
        let orderData = null

        if (externalReference) {
          orderData = getOrder(externalReference)
          setOrder(orderData)
        }

        if (status === 'approved') {
          setPaymentStatus('success')
          if (orderData) {
            updateOrderStatus(orderData.id, 'confirmed', 'Pago aprobado por Mercado Pago')
            updatePaymentStatus(orderData.id, 'approved', {
              paymentId: paymentId,
              transactionId: paymentId
            })
          }
        } else if (status === 'rejected') {
          setPaymentStatus('failure')
          if (orderData) {
            updateOrderStatus(orderData.id, 'cancelled', 'Pago rechazado por Mercado Pago')
            updatePaymentStatus(orderData.id, 'rejected')
          }
        } else if (status === 'pending') {
          setPaymentStatus('pending')
          if (orderData) {
            updateOrderStatus(orderData.id, 'pending', 'Pago pendiente en Mercado Pago')
            updatePaymentStatus(orderData.id, 'pending')
          }
        } else {
          setPaymentStatus('failure')
        }
      } catch (error) {
        console.error('Error processing payment result:', error)
        setPaymentStatus('error')
      }
    }

    processPaymentResult()
  }, [status, externalReference, paymentId, getOrder, updateOrderStatus, updatePaymentStatus])

  const renderContent = () => {
    switch (paymentStatus) {
      case 'success':
        return (
          <div className="text-center">
            <CheckCircle2 className="w-20 h-20 text-green-500 mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-gray-800 mb-2">¡Pago Aprobado!</h1>
            <p className="text-gray-600 mb-6">
              Tu pedido ha sido confirmado y está siendo procesado.
            </p>
            {order && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
                <p className="font-semibold">Orden #{order.id.slice(-8)}</p>
                <p className="text-sm text-green-700">
                  Recibirás un email de confirmación en breve.
                </p>
              </div>
            )}
          </div>
        )
      
      case 'failure':
        return (
          <div className="text-center">
            <XCircle className="w-20 h-20 text-red-500 mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Pago Rechazado</h1>
            <p className="text-gray-600 mb-6">
              No pudimos procesar tu pago. Por favor intenta nuevamente.
            </p>
          </div>
        )
      
      case 'pending':
        return (
          <div className="text-center">
            <Clock className="w-20 h-20 text-yellow-500 mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Pago Pendiente</h1>
            <p className="text-gray-600 mb-6">
              Tu pago está siendo procesado. Te notificaremos cuando se complete.
            </p>
          </div>
        )
      
      default:
        return (
          <div className="text-center">
            <Loader className="w-20 h-20 text-sky-500 animate-spin mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Procesando Pago</h1>
            <p className="text-gray-600 mb-6">
              Estamos verificando el estado de tu transacción...
            </p>
          </div>
        )
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8">
        {renderContent()}
        
        <div className="mt-8 space-y-3">
          {paymentStatus === 'success' && order && (
            <Link
              to={`/pedidos/${order.id}`}
              className="block w-full bg-sky-600 text-white py-3 rounded-lg hover:bg-sky-700 transition text-center font-medium"
            >
              Ver Detalles del Pedido
            </Link>
          )}
          
          <Link
            to="/catalogo"
            className="block w-full border border-gray-300 text-gray-700 py-3 rounded-lg hover:bg-gray-50 transition text-center font-medium"
          >
            Seguir Comprando
          </Link>
          
          {paymentStatus === 'failure' && (
            <Link
              to="/checkout"
              className="block w-full bg-red-600 text-white py-3 rounded-lg hover:bg-red-700 transition text-center font-medium"
            >
              Reintentar Pago
            </Link>
          )}
        </div>

        <div className="mt-6 pt-6 border-t border-gray-200">
          <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
            <Mail size={14} />
            <span>¿Problemas con tu pedido? Contáctanos</span>
          </div>
        </div>
      </div>
    </div>
  )
}