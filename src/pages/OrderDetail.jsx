// src/pages/OrderDetail.jsx - VERSIÓN CON SEGUIMIENTO
import { useParams, Link } from "react-router-dom";
import { 
  ArrowLeft, Package, Calendar, MapPin, DollarSign, 
  Truck, CheckCircle2, Clock, User, Phone, Mail,
  RefreshCw, ChevronRight
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import useOrdersStore from "../store/orders";

export default function OrderDetail() {
  const { orderId } = useParams();
  const { user } = useAuth();
  const { getOrder, getOrderStatusHistory } = useOrdersStore();
  
  const order = getOrder(orderId);
  const statusHistory = order ? getOrderStatusHistory(orderId) : [];

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-600 mb-2">Pedido no encontrado</h2>
          <p className="text-gray-500 mb-6">El pedido que buscas no existe o no tienes permisos para verlo.</p>
          <Link
            to="/pedidos"
            className="inline-flex items-center gap-2 bg-sky-600 text-white px-6 py-3 rounded-xl hover:bg-sky-700 transition-colors"
          >
            <ArrowLeft size={18} />
            Volver a Mis Pedidos
          </Link>
        </div>
      </div>
    );
  }

  // Verificar que el pedido pertenece al usuario actual
  if (order.user.uid !== user.uid) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-600 mb-2">Acceso denegado</h2>
          <p className="text-gray-500 mb-6">No tienes permisos para ver este pedido.</p>
          <Link
            to="/pedidos"
            className="inline-flex items-center gap-2 bg-sky-600 text-white px-6 py-3 rounded-xl hover:bg-sky-700 transition-colors"
          >
            <ArrowLeft size={18} />
            Volver a Mis Pedidos
          </Link>
        </div>
      </div>
    );
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('es-AR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
      confirmed: "bg-blue-100 text-blue-800 border-blue-200",
      preparing: "bg-orange-100 text-orange-800 border-orange-200",
      shipped: "bg-purple-100 text-purple-800 border-purple-200",
      delivered: "bg-green-100 text-green-800 border-green-200",
      cancelled: "bg-red-100 text-red-800 border-red-200"
    };
    return colors[status] || colors.pending;
  };

  const getStatusText = (status) => {
    const texts = {
      pending: "Pendiente",
      confirmed: "Confirmado",
      preparing: "Preparando",
      shipped: "En camino",
      delivered: "Entregado",
      cancelled: "Cancelado"
    };
    return texts[status] || status;
  };

  const getStatusIcon = (status) => {
    const icons = {
      pending: Clock,
      confirmed: CheckCircle2,
      preparing: Package,
      shipped: Truck,
      delivered: CheckCircle2,
      cancelled: RefreshCw
    };
    return icons[status] || Package;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link
            to="/pedidos"
            className="flex items-center gap-2 text-sky-600 hover:text-sky-700"
          >
            <ArrowLeft size={20} />
            Volver a Mis Pedidos
          </Link>
          <h1 className="text-3xl font-bold text-gray-800">
            Orden #{order.id.slice(-8)}
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Información principal */}
          <div className="lg:col-span-2 space-y-6">
            {/* Seguimiento del pedido */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                <Truck size={24} />
                Seguimiento del Pedido
              </h2>
              
              {/* Estado actual */}
              <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-full ${getStatusColor(order.status).replace('bg-', 'bg-opacity-20 ')}`}>
                      {(() => {
                        const Icon = getStatusIcon(order.status);
                        return <Icon className={`w-6 h-6 ${getStatusColor(order.status).replace('bg-', 'text-').split(' ')[0]}`} />;
                      })()}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-800">Estado actual</p>
                      <p className={`text-sm font-medium ${getStatusColor(order.status).replace('bg-', 'text-').split(' ')[0]}`}>
                        {getStatusText(order.status)}
                      </p>
                    </div>
                  </div>
                  <div className="text-right text-sm text-gray-500">
                    <p>Última actualización</p>
                    <p>{formatDate(order.lastUpdated)}</p>
                  </div>
                </div>
              </div>

              {/* Historial de estados */}
              <div className="space-y-4">
                <h3 className="font-medium text-gray-700">Historial de actualizaciones</h3>
                <div className="space-y-3">
                  {statusHistory.slice().reverse().map((history, index) => {
                    const Icon = getStatusIcon(history.status);
                    return (
                      <div key={index} className="flex items-start gap-4 p-3 border border-gray-200 rounded-lg">
                        <div className={`p-2 rounded-full ${getStatusColor(history.status).replace('bg-', 'bg-opacity-20 ')}`}>
                          <Icon className={`w-5 h-5 ${getStatusColor(history.status).replace('bg-', 'text-').split(' ')[0]}`} />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(history.status)}`}>
                              {getStatusText(history.status)}
                            </span>
                            <ChevronRight size={14} className="text-gray-400" />
                            <span className="text-sm text-gray-500">{formatDate(history.timestamp)}</span>
                          </div>
                          <p className="text-sm text-gray-600">{history.note}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Productos */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-xl font-semibold mb-4">Productos</h2>
              <div className="space-y-4">
                {order.items.map((item, index) => (
                  <div key={index} className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-16 h-16 object-cover rounded-lg border"
                    />
                    <div className="flex-1">
                      <h3 className="font-semibold">{item.name}</h3>
                      <p className="text-gray-600 text-sm">
                        Cantidad: {item.quantity} x ${item.price.toLocaleString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-sky-600">
                        ${(item.price * item.quantity).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Información de envío */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <MapPin size={20} />
                Información de Envío
              </h2>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <User size={16} className="text-gray-500" />
                  <span>{order.shippingAddress.name}</span>
                </div>
                <div className="flex items-center gap-3">
                  <MapPin size={16} className="text-gray-500" />
                  <span>{order.shippingAddress.street}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-gray-500">📍</span>
                  <span>{order.shippingAddress.neighborhood}, Corrientes</span>
                </div>
                {order.shippingAddress.phone && (
                  <div className="flex items-center gap-3">
                    <Phone size={16} className="text-gray-500" />
                    <span>{order.shippingAddress.phone}</span>
                  </div>
                )}
                {order.shippingAddress.email && (
                  <div className="flex items-center gap-3">
                    <Mail size={16} className="text-gray-500" />
                    <span>{order.shippingAddress.email}</span>
                  </div>
                )}
                {order.shippingAddress.notes && (
                  <div className="mt-3 p-3 bg-yellow-50 rounded-lg">
                    <p className="text-sm text-yellow-800">
                      <strong>Notas:</strong> {order.shippingAddress.notes}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Resumen lateral */}
          <div className="space-y-6">
            {/* Tiempo estimado de entrega */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <Clock size={20} />
                Tiempo de Entrega
              </h2>
              <div className="space-y-3">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <p className="text-sm text-blue-600 mb-1">Entrega estimada</p>
                  <p className="text-lg font-bold text-blue-800">
                    {new Date(order.estimatedDelivery).toLocaleDateString('es-AR', {
                      weekday: 'long',
                      day: 'numeric',
                      month: 'long'
                    })}
                  </p>
                  <p className="text-sm text-blue-600 mt-1">
                    {Math.ceil((new Date(order.estimatedDelivery) - new Date()) / (1000 * 60 * 60 * 24))} días
                  </p>
                </div>
                
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600">Pedido realizado</p>
                  <p className="font-medium text-gray-800">
                    {formatDate(order.createdAt)}
                  </p>
                </div>
              </div>
            </div>

            {/* Resumen de pago */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-xl font-semibold mb-4">Resumen</h2>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Subtotal ({order.totals.itemsCount} productos)</span>
                  <span>${order.totals.subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Envío</span>
                  <span>{order.totals.shipping === 0 ? "GRATIS" : `$${order.totals.shipping.toLocaleString()}`}</span>
                </div>
                <div className="border-t pt-2 flex justify-between font-bold text-lg">
                  <span>Total</span>
                  <span className="text-sky-600">${order.totals.total.toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Acciones */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-xl font-semibold mb-4">¿Necesitas ayuda?</h2>
              <p className="text-gray-600 text-sm mb-4">
                Si tienes alguna pregunta sobre tu pedido, contáctanos.
              </p>
              <button className="w-full bg-sky-600 text-white py-3 rounded-xl hover:bg-sky-700 transition-colors font-medium">
                Contactar Soporte
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}