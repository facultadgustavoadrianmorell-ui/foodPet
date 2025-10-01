// src/pages/Orders.jsx - VERSIÓN CORREGIDA
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { 
  Package, Calendar, MapPin, DollarSign, 
  Search, Filter, ArrowRight, Clock,
  CheckCircle2, Truck, XCircle, RefreshCw
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import useOrdersStore from "../store/orders";
import ProtectedRoute from "../components/ProtectedRoute";

function OrdersPage() {
  const { user } = useAuth();
  const { getUserOrders } = useOrdersStore();
  
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Estados de los pedidos
  const statusConfig = {
    pending: { label: "Pendiente", color: "bg-yellow-100 text-yellow-800", icon: Clock },
    confirmed: { label: "Confirmado", color: "bg-blue-100 text-blue-800", icon: CheckCircle2 },
    preparing: { label: "Preparando", color: "bg-orange-100 text-orange-800", icon: Package },
    shipped: { label: "En camino", color: "bg-purple-100 text-purple-800", icon: Truck },
    delivered: { label: "Entregado", color: "bg-green-100 text-green-800", icon: CheckCircle2 },
    cancelled: { label: "Cancelado", color: "bg-red-100 text-red-800", icon: XCircle }
  };

  // Cargar pedidos del usuario
  useEffect(() => {
    const loadUserOrders = () => {
      try {
        setIsLoading(true);
        
        if (!user || !getUserOrders) {
          console.error("Usuario no autenticado o función getUserOrders no disponible");
          setOrders([]);
          return;
        }

        const userOrders = getUserOrders(user.uid);
        console.log("Pedidos cargados:", userOrders); // Para debug
        
        setOrders(userOrders || []);
        setFilteredOrders(userOrders || []);
      } catch (error) {
        console.error("Error cargando pedidos:", error);
        setOrders([]);
        setFilteredOrders([]);
      } finally {
        setIsLoading(false);
      }
    };

    loadUserOrders();
  }, [user, getUserOrders]);

  // Filtrar pedidos
  useEffect(() => {
    let filtered = orders;

    // Filtrar por término de búsqueda
    if (searchTerm) {
      filtered = filtered.filter(order => 
        order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.items.some(item => 
          item.name.toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
    }

    // Filtrar por estado
    if (statusFilter !== "all") {
      filtered = filtered.filter(order => order.status === statusFilter);
    }

    setFilteredOrders(filtered);
  }, [searchTerm, statusFilter, orders]);

  // Formatear fecha
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('es-AR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Calcular días hasta la entrega
  const getDaysUntilDelivery = (estimatedDate) => {
    const today = new Date();
    const deliveryDate = new Date(estimatedDate);
    const diffTime = deliveryDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="w-12 h-12 text-sky-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Cargando tus pedidos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Mis Pedidos</h1>
          <p className="text-gray-600">
            Gestiona y revisa el estado de tus compras
          </p>
        </div>

        {/* Filtros y búsqueda */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Búsqueda */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Buscar por número de orden o producto..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
              />
            </div>

            {/* Filtro por estado */}
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent appearance-none"
              >
                <option value="all">Todos los estados</option>
                <option value="pending">Pendiente</option>
                <option value="confirmed">Confirmado</option>
                <option value="preparing">Preparando</option>
                <option value="shipped">En camino</option>
                <option value="delivered">Entregado</option>
                <option value="cancelled">Cancelado</option>
              </select>
            </div>
          </div>
        </div>

        {/* Estadísticas rápidas */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-xl shadow-sm p-4 text-center">
            <div className="text-2xl font-bold text-sky-600">{orders.length}</div>
            <div className="text-sm text-gray-600">Total</div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4 text-center">
            <div className="text-2xl font-bold text-blue-600">
              {orders.filter(o => o.status === 'confirmed' || o.status === 'preparing').length}
            </div>
            <div className="text-sm text-gray-600">Activos</div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4 text-center">
            <div className="text-2xl font-bold text-green-600">
              {orders.filter(o => o.status === 'delivered').length}
            </div>
            <div className="text-sm text-gray-600">Entregados</div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4 text-center">
            <div className="text-2xl font-bold text-orange-600">
              {orders.filter(o => o.status === 'shipped').length}
            </div>
            <div className="text-sm text-gray-600">En camino</div>
          </div>
        </div>

        {/* Lista de pedidos */}
        <div className="space-y-4">
          {filteredOrders.length === 0 ? (
            <div className="bg-white rounded-xl shadow-sm p-12 text-center">
              <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-600 mb-2">
                {orders.length === 0 ? "Aún no tienes pedidos" : "No se encontraron pedidos"}
              </h3>
              <p className="text-gray-500 mb-6">
                {orders.length === 0 
                  ? "Realiza tu primera compra y tus pedidos aparecerán aquí"
                  : "Intenta con otros filtros o términos de búsqueda"
                }
              </p>
              {orders.length === 0 && (
                <Link
                  to="/catalogo"
                  className="inline-flex items-center gap-2 bg-sky-600 text-white px-6 py-3 rounded-xl hover:bg-sky-700 transition-colors font-medium"
                >
                  Comenzar a Comprar
                  <ArrowRight size={18} />
                </Link>
              )}
            </div>
          ) : (
            filteredOrders.map((order) => {
              const StatusIcon = statusConfig[order.status]?.icon || Package;
              const statusInfo = statusConfig[order.status] || statusConfig.pending;
              const daysUntilDelivery = getDaysUntilDelivery(order.estimatedDelivery);

              return (
                <div key={order.id} className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow">
                  {/* Header del pedido */}
                  <div className="p-6 border-b border-gray-200">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg font-semibold text-gray-800">
                            Orden #{order.id.slice(-8)}
                          </h3>
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusInfo.color}`}>
                            <StatusIcon size={14} className="inline mr-1" />
                            {statusInfo.label}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                          <div className="flex items-center gap-1">
                            <Calendar size={14} />
                            <span>{formatDate(order.createdAt)}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <MapPin size={14} />
                            <span>{order.shippingAddress?.neighborhood || 'Corrientes'}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <DollarSign size={14} />
                            <span>${order.totals?.total?.toLocaleString()}</span>
                          </div>
                        </div>
                      </div>
                      
                      <Link
                        to={`/pedidos/${order.id}`}
                        className="flex items-center gap-2 text-sky-600 hover:text-sky-700 font-medium"
                      >
                        Ver Detalles
                        <ArrowRight size={16} />
                      </Link>
                    </div>
                  </div>

                  {/* Productos del pedido */}
                  <div className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Lista de productos */}
                      <div>
                        <h4 className="font-medium text-gray-700 mb-3">Productos</h4>
                        <div className="space-y-3">
                          {order.items?.slice(0, 3).map((item, index) => (
                            <div key={index} className="flex items-center gap-3">
                              <img
                                src={item.image}
                                alt={item.name}
                                className="w-12 h-12 object-cover rounded-lg border"
                                onError={(e) => {
                                  e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHZpZXdCb3g9IjAgMCA2NCA2NCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjY0IiBoZWlnaHQ9IjY0IiBmaWxsPSIjRjNGNEY2Ii8+Cjx0ZXh0IHg9IjMyIiB5PSIzMiIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjEyIiBmaWxsPSIjOUKBN0FGIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iMC4zZW0iPsOXPC90ZXh0Pgo8L3N2Zz4K';
                                }}
                              />
                              <div className="flex-1 min-w-0">
                                <p className="font-medium text-sm line-clamp-1">{item.name}</p>
                                <p className="text-gray-500 text-sm">
                                  {item.quantity} x ${item.price.toLocaleString()}
                                </p>
                              </div>
                            </div>
                          ))}
                          {order.items?.length > 3 && (
                            <p className="text-sm text-gray-500">
                              +{order.items.length - 3} productos más
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Información de entrega */}
                      <div>
                        <h4 className="font-medium text-gray-700 mb-3">Entrega</h4>
                        <div className="space-y-2 text-sm">
                          <div>
                            <span className="text-gray-600">Dirección:</span>
                            <p className="font-medium">
                              {order.shippingAddress?.street || 'Dirección no especificada'}
                            </p>
                            <p className="text-gray-500">
                              {order.shippingAddress?.neighborhood}, Corrientes
                            </p>
                          </div>
                          
                          {daysUntilDelivery > 0 && (
                            <div className="flex items-center gap-2 text-orange-600 bg-orange-50 px-3 py-2 rounded-lg">
                              <Clock size={14} />
                              <span>
                                Entrega estimada: {daysUntilDelivery} día{daysUntilDelivery !== 1 ? 's' : ''}
                              </span>
                            </div>
                          )}
                          
                          {order.status === 'delivered' && (
                            <div className="flex items-center gap-2 text-green-600 bg-green-50 px-3 py-2 rounded-lg">
                              <CheckCircle2 size={14} />
                              <span>Entregado el {formatDate(order.estimatedDelivery)}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

export default function Orders() {
  return (
    <ProtectedRoute>
      <OrdersPage />
    </ProtectedRoute>
  );
}