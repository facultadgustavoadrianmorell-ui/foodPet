// src/pages/Dashboard.jsx - VERSIÓN FINAL COMPLETA
import { useState, useEffect } from "react";
import { Routes, Route, Link, useLocation, Navigate } from "react-router-dom";
import { 
  Package, Users, ShoppingCart, BarChart, 
  Settings, Menu, X, Plus, Edit, Trash2,
  Search, Filter, ArrowUp, ArrowDown,
  Home, Calendar, DollarSign, TrendingUp
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import useOrdersStore from "../store/orders";
import useCartStore from "../store/cart";
import DashboardProducts from "./DashboardProducts"; // ✅ ESTA IMPORTACIÓN ES CLAVE

// Componente de carga
function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center p-8">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-sky-600"></div>
    </div>
  );
}

// Helper function segura para formatear números
const safeToLocaleString = (value, defaultValue = '0') => {
  if (value === undefined || value === null) return defaultValue;
  try {
    return Number(value).toLocaleString();
  } catch (error) {
    return defaultValue;
  }
};

// Helper function para obtener valores seguros de objetos
const safeGet = (obj, path, defaultValue = null) => {
  if (!obj) return defaultValue;
  
  const keys = path.split('.');
  let result = obj;
  
  for (const key of keys) {
    if (result === null || result === undefined) return defaultValue;
    result = result[key];
  }
  
  return result !== undefined ? result : defaultValue;
};

// Página de inicio del dashboard
function DashboardHome() {
  const { getAllOrders } = useOrdersStore();
  const { items: cartItems, getTotalItems, getTotal } = useCartStore();
  
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    pendingOrders: 0,
    totalProducts: 0
  });
  
  const [recentOrders, setRecentOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadDashboardData = () => {
      try {
        setIsLoading(true);
        
        // Obtener órdenes de forma segura
        const orders = getAllOrders ? getAllOrders() : [];
        
        // Calcular estadísticas de forma segura
        const totalOrders = orders.length;
        const totalRevenue = orders.reduce((sum, order) => {
          const total = safeGet(order, 'totals.total', 0);
          return sum + (Number(total) || 0);
        }, 0);
        
        const pendingOrders = orders.filter(order => 
          ['pending', 'confirmed', 'preparing'].includes(safeGet(order, 'status', ''))
        ).length;
        
        // Calcular productos únicos de todas las órdenes
        const allProducts = orders.flatMap(order => safeGet(order, 'items', []));
        const totalProducts = [...new Set(allProducts.map(item => safeGet(item, 'id')))].length;

        setStats({
          totalOrders,
          totalRevenue,
          pendingOrders,
          totalProducts
        });

        // Órdenes recientes (últimas 5)
        const recent = orders
          .slice(0, 5)
          .map(order => ({
            id: safeGet(order, 'id', 'N/A'),
            customer: safeGet(order, 'shippingAddress.name', 'Cliente'),
            amount: safeGet(order, 'totals.total', 0),
            status: safeGet(order, 'status', 'pending'),
            date: safeGet(order, 'createdAt', new Date().toISOString())
          }));

        setRecentOrders(recent);
        
      } catch (error) {
        console.error('Error loading dashboard data:', error);
        setStats({ totalOrders: 0, totalRevenue: 0, pendingOrders: 0, totalProducts: 0 });
        setRecentOrders([]);
      } finally {
        setIsLoading(false);
      }
    };

    loadDashboardData();
  }, [getAllOrders]);

  if (isLoading) {
    return <LoadingSpinner />;
  }

  const statCards = [
    {
      title: "Total Ventas",
      value: `$${safeToLocaleString(stats.totalRevenue)}`,
      change: "+12%",
      trend: "up",
      icon: DollarSign,
      color: "bg-green-500"
    },
    {
      title: "Órdenes Totales",
      value: safeToLocaleString(stats.totalOrders),
      change: "+8%",
      trend: "up",
      icon: ShoppingCart,
      color: "bg-blue-500"
    },
    {
      title: "Órdenes Pendientes",
      value: safeToLocaleString(stats.pendingOrders),
      change: "-3%",
      trend: "down",
      icon: Package,
      color: "bg-orange-500"
    },
    {
      title: "Productos Vendidos",
      value: safeToLocaleString(stats.totalProducts),
      change: "+15%",
      trend: "up",
      icon: BarChart,
      color: "bg-purple-500"
    }
  ];

  const getStatusColor = (status) => {
    const colors = {
      pending: "bg-yellow-100 text-yellow-800",
      confirmed: "bg-blue-100 text-blue-800",
      preparing: "bg-orange-100 text-orange-800",
      shipped: "bg-purple-100 text-purple-800",
      delivered: "bg-green-100 text-green-800",
      cancelled: "bg-red-100 text-red-800"
    };
    return colors[status] || colors.pending;
  };

  const formatDate = (dateString) => {
    try {
      return new Date(dateString).toLocaleDateString('es-AR');
    } catch {
      return 'Fecha inválida';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
          <p className="text-gray-600">Resumen general de tu negocio</p>
        </div>
        <div className="text-sm text-gray-500">
          {new Date().toLocaleDateString('es-AR', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          })}
        </div>
      </div>

      {/* Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          const TrendIcon = stat.trend === "up" ? ArrowUp : ArrowDown;
          
          return (
            <div key={index} className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-800 mt-1">{stat.value}</p>
                  <div className={`flex items-center gap-1 mt-2 text-sm ${
                    stat.trend === "up" ? "text-green-600" : "text-red-600"
                  }`}>
                    <TrendIcon size={14} />
                    <span>{stat.change}</span>
                    <span className="text-gray-500">vs último mes</span>
                  </div>
                </div>
                <div className={`p-3 rounded-full ${stat.color} bg-opacity-10`}>
                  <Icon className={`w-6 h-6 ${stat.color.replace('bg-', 'text-')}`} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Órdenes Recientes */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-800">Órdenes Recientes</h2>
            <Link 
              to="/dashboard/orders" 
              className="text-sky-600 hover:text-sky-700 text-sm font-medium"
            >
              Ver todas
            </Link>
          </div>
          
          <div className="space-y-4">
            {recentOrders.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p>No hay órdenes recientes</p>
              </div>
            ) : (
              recentOrders.map((order) => (
                <div key={order.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                      <p className="font-medium text-gray-800">#{order.id.slice(-6)}</p>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                        {order.status}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">{order.customer}</p>
                    <p className="text-xs text-gray-500">{formatDate(order.date)}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-800">
                      ${safeToLocaleString(order.amount)}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Resumen Rápido */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-6">Resumen Rápido</h2>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
              <div className="flex items-center gap-3">
                <ShoppingCart className="w-8 h-8 text-blue-600" />
                <div>
                  <p className="font-medium text-blue-800">Carrito Actual</p>
                  <p className="text-sm text-blue-600">
                    {getTotalItems()} productos - ${safeToLocaleString(getTotal())}
                  </p>
                </div>
              </div>
              <Link 
                to="/catalogo"
                className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700"
              >
                Comprar
              </Link>
            </div>

            <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
              <div className="flex items-center gap-3">
                <TrendingUp className="w-8 h-8 text-green-600" />
                <div>
                  <p className="font-medium text-green-800">Rendimiento</p>
                  <p className="text-sm text-green-600">Ventas del mes en crecimiento</p>
                </div>
              </div>
              <div className="text-green-600 font-semibold">+12%</div>
            </div>

            <div className="flex items-center justify-between p-4 bg-purple-50 rounded-lg">
              <div className="flex items-center gap-3">
                <Users className="w-8 h-8 text-purple-600" />
                <div>
                  <p className="font-medium text-purple-800">Clientes</p>
                  <p className="text-sm text-purple-600">Nuevos clientes este mes</p>
                </div>
              </div>
              <div className="text-purple-600 font-semibold">+8</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Página de órdenes
function DashboardOrders() {
  const { getAllOrders } = useOrdersStore();
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadOrders = () => {
      try {
        const allOrders = getAllOrders ? getAllOrders() : [];
        setOrders(allOrders);
      } catch (error) {
        console.error('Error loading orders:', error);
        setOrders([]);
      } finally {
        setIsLoading(false);
      }
    };

    loadOrders();
  }, [getAllOrders]);

  if (isLoading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Órdenes</h1>
          <p className="text-gray-600">Gestiona todas las órdenes de tu tienda</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm">
        <div className="p-6 border-b border-gray-200">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Buscar órdenes..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>
            <select className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500">
              <option value="all">Todos los estados</option>
              <option value="pending">Pendiente</option>
              <option value="confirmed">Confirmado</option>
              <option value="preparing">Preparando</option>
              <option value="shipped">En camino</option>
              <option value="delivered">Entregado</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Orden
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Cliente
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Fecha
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Estado
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    #{safeGet(order, 'id', '').slice(-8)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {safeGet(order, 'shippingAddress.name', 'Cliente')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {new Date(safeGet(order, 'createdAt', '')).toLocaleDateString('es-AR')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    ${safeToLocaleString(safeGet(order, 'totals.total', 0))}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      safeGet(order, 'status', 'pending') === 'delivered' 
                        ? 'bg-green-100 text-green-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {safeGet(order, 'status', 'pending')}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button className="text-sky-600 hover:text-sky-900 mr-3">
                      Ver
                    </button>
                    <button className="text-red-600 hover:text-red-900">
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {orders.length === 0 && (
          <div className="text-center py-12">
            <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No hay órdenes</h3>
            <p className="text-gray-500">Todavía no se han realizado órdenes en tu tienda.</p>
          </div>
        )}
      </div>
    </div>
  );
}

// Componente principal del Dashboard
export default function Dashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const { user, logout } = useAuth();

  const navigation = [
    { name: "Inicio", href: "/dashboard", icon: Home },
    { name: "Órdenes", href: "/dashboard/orders", icon: Package },
    { name: "Productos", href: "/dashboard/products", icon: ShoppingCart },
    { name: "Clientes", href: "/dashboard/customers", icon: Users },
    { name: "Reportes", href: "/dashboard/reports", icon: BarChart },
    { name: "Configuración", href: "/dashboard/settings", icon: Settings },
  ];

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar para móviles */}
      <div className={`fixed inset-0 flex z-40 lg:hidden ${sidebarOpen ? '' : 'hidden'}`}>
        <div className="fixed inset-0 bg-gray-600 bg-opacity-75" onClick={() => setSidebarOpen(false)} />
        <div className="relative flex-1 flex flex-col max-w-xs w-full bg-white">
          <div className="absolute top-0 right-0 -mr-12 pt-2">
            <button
              className="ml-1 flex items-center justify-center h-10 w-10 rounded-full focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="h-6 w-6 text-white" />
            </button>
          </div>
          <div className="flex-1 h-0 pt-5 pb-4 overflow-y-auto">
            <div className="flex-shrink-0 flex items-center px-4">
              <h1 className="text-xl font-bold text-gray-800">PetFood Admin</h1>
            </div>
            <nav className="mt-5 px-2 space-y-1">
              {navigation.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.href;
                
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={`group flex items-center px-2 py-2 text-base font-medium rounded-md ${
                      isActive
                        ? 'bg-sky-100 text-sky-600'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                    onClick={() => setSidebarOpen(false)}
                  >
                    <Icon className={`mr-4 flex-shrink-0 h-6 w-6 ${
                      isActive ? 'text-sky-600' : 'text-gray-400 group-hover:text-gray-500'
                    }`} />
                    {item.name}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      </div>

      {/* Sidebar para desktop */}
      <div className="hidden lg:flex lg:flex-shrink-0">
        <div className="flex flex-col w-64">
          <div className="flex flex-col flex-1 bg-white border-r border-gray-200">
            <div className="flex-1 flex flex-col pt-5 pb-4 overflow-y-auto">
              <div className="flex items-center flex-shrink-0 px-4">
                <h1 className="text-xl font-bold text-gray-800">PetFood Admin</h1>
              </div>
              <nav className="mt-5 flex-1 px-2 bg-white space-y-1">
                {navigation.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.href;
                  
                  return (
                    <Link
                      key={item.name}
                      to={item.href}
                      className={`group flex items-center px-2 py-2 text-sm font-medium rounded-md ${
                        isActive
                          ? 'bg-sky-100 text-sky-600'
                          : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <Icon className={`mr-3 flex-shrink-0 h-6 w-6 ${
                        isActive ? 'text-sky-600' : 'text-gray-400 group-hover:text-gray-500'
                      }`} />
                      {item.name}
                    </Link>
                  );
                })}
              </nav>
            </div>
            <div className="flex-shrink-0 flex border-t border-gray-200 p-4">
              <div className="flex items-center">
                <div>
                  <p className="text-sm font-medium text-gray-900">{user?.email}</p>
                  <button
                    onClick={logout}
                    className="text-xs font-medium text-gray-500 hover:text-gray-700"
                  >
                    Cerrar sesión
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Contenido principal */}
      <div className="flex flex-col w-0 flex-1 overflow-hidden">
        <div className="lg:hidden">
          <div className="flex items-center justify-between bg-white border-b border-gray-200 px-4 py-2">
            <button
              onClick={() => setSidebarOpen(true)}
              className="text-gray-500 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-sky-500"
            >
              <Menu className="h-6 w-6" />
            </button>
            <h1 className="text-lg font-semibold text-gray-800">PetFood</h1>
            <div className="w-6" /> {/* Espacio para balance */}
          </div>
        </div>

        <main className="flex-1 relative overflow-y-auto focus:outline-none p-6">
          <Routes>
            <Route index element={<DashboardHome />} />
            <Route path="orders" element={<DashboardOrders />} />
            <Route path="products" element={<DashboardProducts />} />
            <Route path="customers" element={<div>Clientes - En desarrollo</div>} />
            <Route path="reports" element={<div>Reportes - En desarrollo</div>} />
            <Route path="settings" element={<div>Configuración - En desarrollo</div>} />
          </Routes>
        </main>
      </div>
    </div>
  );
}