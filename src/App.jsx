// src/App.jsx - VERSIÓN CORREGIDA
import { Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Cart from "./components/Cart";
import Home from "./pages/Home";
import Catalog from "./pages/Catalog";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Checkout from "./pages/Checkout";
import Orders from "./pages/Orders";
import OrderDetail from "./pages/OrderDetail";
import Profile from "./pages/Profile";
import ErrorBoundary from "./components/ErrorBoundary";
import Wishlist from "./pages/Wishlist";
import SharedWishlist from "./pages/SharedWishlist";
import PaymentResult from "./pages/PaymentResult";
import { CartProvider } from './context/CartContext.jsx';


function App() {
  return (<CartProvider>
    <AuthProvider>
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/catalogo" element={<Catalog />} />
            <Route path="/login" element={<Login />} />
            <Route 
              path="/dashboard/*" 
              element={
                <ErrorBoundary>
                  <Dashboard />
                </ErrorBoundary>
              } 
            />
            <Route path="/checkout" element={<Checkout />} />
            
            {/* ✅ AGREGAR ESTAS RUTAS DE PAGO */}
            <Route path="/checkout/success" element={<PaymentResult />} />
            <Route path="/checkout/failure" element={<PaymentResult />} />
            <Route path="/checkout/pending" element={<PaymentResult />} />
            
            <Route path="/pedidos" element={<Orders />} />
            <Route path="/pedidos/:orderId" element={<OrderDetail />} />
            <Route path="/perfil" element={<Profile />} />
            <Route path="/wishlist" element={<Wishlist />} />
            <Route path="/wishlist/shared" element={<SharedWishlist />} />
          </Routes>
        </main>
        <Footer />
        <Cart />
      </div>
    </AuthProvider>
    </CartProvider>
  );
}

export default App;