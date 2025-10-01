// src/pages/Checkout.jsx - VERSIÓN CON MERCADO PAGO Y EMAILS
import { useState, useEffect } from "react"
import { Link, useNavigate } from "react-router-dom"
import { 
  ArrowLeft, CreditCard, MapPin, User, Shield, 
  Truck, CheckCircle2, AlertCircle, FileText,
  Clock, Mail, Navigation, Map, Loader
} from "lucide-react"
import { useAuth } from "../context/AuthContext"
import useCartStore from "../store/cart"
import useOrdersStore from "../store/orders"
import ProtectedRoute from "../components/ProtectedRoute"
import { createPreference } from "../services/mercadoPago"
import { sendOrderConfirmationEmail } from "../services/emailService"

// Helper para validar teléfono de Corrientes
const validatePhone = (phone) => {
  const cleaned = phone.replace(/\s/g, '')
  const phoneRegex = /^(\+?54?\s?)?379[\s-]?\d{6,7}$/
  return phoneRegex.test(cleaned)
}

// Barrios de Ciudad de Corrientes agrupados por zonas (mantener igual)
const neighborhoodsByZone = {
  "Zona Centro": [
    "Centro",
    "Barrio la Cruz",
    "Barrio Libertad",
    "Barrio Deportes", 
    "Barrio La Rosada",
    "Barrio Belgrano",
    "Barrio Banc.",
    "Barrio C. de Arequipa",
    "Barrio Juan de Vera",
    "Barrio Pío X",
    "Barrio Luz y Fuerza",
    "Barrio Santa María",
    "Barrio Ex Aeroclub",
    "Barrio San Marcos",
    "Barrio Progreso",
    "Barrio 9 de Julio",
    "Barrio Rep. de Venezuela",
    "Barrio San Marcelo",
    "Barrio Juan XXIII",
    "Barrio Colón",
    "Barrio Dr. Nicolini",
    "Barrio Gral. San Martín",
    "Barrio Ongay",
    "Barrio Concepción",
    "Barrio San Antonio",
    "Barrio Ntra. Sra. de Guadalupe",
    "Barrio San Roque",
    "Barrio Río Paraná",
    "Barrio 3 de Abril",
    "Barrio Paysandú",
    "Barrio Alta Gracia",
    "Barrio Ayuda Mutua",
    "Barrio Primera Junta",
    "Barrio Unión",
    "Barrio Ciudades Correntinas",
    "Barrio Pirayú",
    "Barrio Ntra. Sra. de la Asunción",
    "Barrio Fray José de la Quintana",
    "Barrio San Gerónimo"
  ],
  "Zona Norte": [
    "Barrio Universitario",
    "Barrio Aldana",
    "Barrio Cichero",
    "Barrio Bañado Norte",
    "Barrio Ntra. Sra. de Pompeya",
    "Barrio Yapeyú",
    "Barrio Plácido Martínez",
    "Barrio Pujol",
    "Barrio Quinta Ferré",
    "Barrio Itatí",
    "Barrio Anahí",
    "Barrio Popular",
    "Barrio Madariaga",
    "Barrio Hipódromo",
    "Barrio Arazatí",
    "Barrio San Benito",
    "Barrio San Martín",
    "Barrio Verón de Astrada",
    "Barrio Santa Rosa",
    "Barrio Resid. Sta. Rosa",
    "Barrio T. de Tacuary",
    "Barrio Granaderos",
    "Barrio Santa Teresita",
    "Barrio Villa Chiquita",
    "Barrio Gral. Güemes",
    "Barrio 17 de Agosto",
    "Barrio Galván",
    "Barrio Virgen de los Dolores",
    "Barrio Sgto. Cabral",
    "Barrio Codepro",
    "Barrio Cacique Canindeyú",
    "Barrio Las Rosas",
    "Barrio Villa Raquel",
    "Barrio Patono",
    "Barrio Ciudad de Estepa",
    "Barrio Islas Malvinas",
    "Barrio Paloma de La Paz",
    "Barrio Irupé",
    "Barrio Parque Ingeniero Serantes",
    "Barrio Víctor Colas",
    "Barrio Apipé",
    "Barrio Lomas del Mirador",
    "Barrio Collantes",
    "Barrio Molina Puntas",
    "Barrio Ciudad de Valencia",
    "Barrio Sor Maria Assunta Pittaro",
    "Barrio Parque Balneario Molina Punta",
    "Barrio UNNE - Eragia",
    "Barrio Cremonte",
    "Barrio San Ignacio",
    "Barrio Flier",
    "Barrio José M. Ponce",
    "Barrio Lomas",
    "Barrio Parque Cadenas",
    "Barrio Sapucay",
    "Barrio Laguna Brava",
    "Barrio Dr. Montaña",
    "Barrio Santa Rita",
    "Barrio Esperanza"
  ],
  "Zona Oeste": [
    "Barrio Ferré",
    "Barrio Camba Cuá",
    "Barrio Villa Celia",
    "Barrio Villa Garcia",
    "Barrio San José",
    "Barrio Sur",
    "Barrio Antartida Argentina",
    "Barrio Industrial",
    "Barrio UNNE - Campus Universitario"
  ]
}

function CheckoutPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  
  const {
    items,
    getSubtotal,
    getShipping,
    getTotal,
    getTotalItems,
    clear
  } = useCartStore()

  const { createOrder, updateOrderStatus } = useOrdersStore()

  const [isProcessing, setIsProcessing] = useState(false)
  const [isCreatingPayment, setIsCreatingPayment] = useState(false)
  const [orderComplete, setOrderComplete] = useState(false)
  const [createdOrder, setCreatedOrder] = useState(null)
  const [errors, setErrors] = useState({})
  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [selectedZone, setSelectedZone] = useState("")
  const [paymentMethod, setPaymentMethod] = useState('mercadopago') // Nuevo estado para método de pago
  
  const [shippingAddress, setShippingAddress] = useState({
    name: user?.displayName || "",
    street: "",
    neighborhood: "",
    reference: "",
    phone: "",
    email: user?.email || "",
    notes: ""
  })

  // Cargar dirección guardada
  useEffect(() => {
    const savedAddress = localStorage.getItem('etfood-corrientes-address')
    if (savedAddress) {
      try {
        const address = JSON.parse(savedAddress)
        setShippingAddress(address)
        if (address.neighborhood) {
          for (const [zone, barrios] of Object.entries(neighborhoodsByZone)) {
            if (barrios.includes(address.neighborhood)) {
              setSelectedZone(zone)
              break
            }
          }
        }
      } catch (error) {
        console.log('Error cargando dirección guardada:', error)
      }
    }
  }, [])

  // Guardar dirección cuando cambie
  useEffect(() => {
    if (shippingAddress.street || shippingAddress.neighborhood) {
      localStorage.setItem('etfood-corrientes-address', JSON.stringify(shippingAddress))
    }
  }, [shippingAddress])

  // Determinar zona cuando cambie el barrio
  useEffect(() => {
    if (shippingAddress.neighborhood) {
      for (const [zone, barrios] of Object.entries(neighborhoodsByZone)) {
        if (barrios.includes(shippingAddress.neighborhood)) {
          setSelectedZone(zone)
          return
        }
      }
      setSelectedZone("")
    } else {
      setSelectedZone("")
    }
  }, [shippingAddress.neighborhood])

  // Validación específica para Corrientes
  const validateForm = () => {
    const newErrors = {}
    
    if (!shippingAddress.email.trim()) {
      newErrors.email = "El email es obligatorio"
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(shippingAddress.email)) {
      newErrors.email = "Ingresa un email válido"
    }
    
    if (!shippingAddress.phone.trim()) {
      newErrors.phone = "El teléfono es obligatorio"
    } else if (!validatePhone(shippingAddress.phone)) {
      newErrors.phone = "Ingresa un teléfono válido de Corrientes (ej: 379 4123456)"
    }
    
    if (!shippingAddress.name.trim()) {
      newErrors.name = "El nombre completo es obligatorio"
    }
    
    if (!shippingAddress.street.trim()) {
      newErrors.street = "La dirección es obligatoria"
    }
    
    if (!shippingAddress.neighborhood.trim()) {
      newErrors.neighborhood = "El barrio es obligatorio"
    }
    
    if (!acceptedTerms) {
      newErrors.terms = "Debes aceptar los términos y condiciones"
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleCheckout = async () => {
    if (!validateForm()) {
      const firstError = Object.keys(errors)[0]
      const element = document.querySelector(`[name="${firstError}"]`) || 
                     document.querySelector(`[data-field="${firstError}"]`)
      element?.scrollIntoView({ 
        behavior: 'smooth',
        block: 'center'
      })
      return
    }
    
    if (items.length === 0) {
      alert("Tu carrito está vacío")
      return
    }

    setIsCreatingPayment(true)

    try {
      // Crear la orden primero
      const orderData = {
        ...shippingAddress,
        city: "Ciudad de Corrientes",
        province: "Corrientes",
        postalCode: "3400",
        zone: selectedZone
      }
      
      const order = createOrder(
        items,
        user,
        orderData,
        {
          subtotal: getSubtotal(),
          shipping: getShipping(),
          total: getTotal(),
          itemsCount: getTotalItems()
        }
      )

      // Para transferencia bancaria o efectivo
      if (paymentMethod === 'transfer' || paymentMethod === 'cash') {
        await handleOfflinePayment(order)
        return
      }

      // Para Mercado Pago
      await handleMercadoPagoPayment(order)
      
    } catch (error) {
      console.error('Error en checkout:', error)
      alert('Hubo un error al procesar tu pedido. Por favor intenta nuevamente.')
    } finally {
      setIsCreatingPayment(false)
    }
  }

  const handleMercadoPagoPayment = async (order) => {
    try {
      const preference = await createPreference({
        ...order,
        shippingAddress,
        user
      })

      // Redirigir a Mercado Pago
      window.location.href = preference.init_point;
      
    } catch (error) {
      console.error('Error creating payment preference:', error)
      alert('Error al conectar con Mercado Pago. Por favor intenta con otro método de pago.')
    }
  }

  const handleOfflinePayment = async (order) => {
    setIsProcessing(true)
    
    try {
      // Simular procesamiento para métodos offline
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      // Actualizar estado según método de pago
      const status = paymentMethod === 'transfer' ? 'confirmed' : 'pending'
      const note = paymentMethod === 'transfer' 
        ? 'Pedido confirmado - Esperando transferencia' 
        : 'Pedido recibido - Pago en efectivo al recibir'
      
      updateOrderStatus(order.id, status, note)
      
      // Enviar email de confirmación
      await sendOrderConfirmationEmail(order, paymentMethod)
      
      // Mostrar pantalla de éxito
      setOrderComplete(true)
      setCreatedOrder(order)
      clear()
      
      localStorage.removeItem('etfood-corrientes-address')
      
    } catch (error) {
      console.error('Error in offline payment:', error)
      alert('Hubo un error al procesar tu pedido.')
    } finally {
      setIsProcessing(false)
    }
  }

  const handleInputChange = (field, value) => {
    setShippingAddress(prev => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: "" }))
    }
  }

  const handlePaymentMethodChange = (method) => {
    setPaymentMethod(method)
  }

  // Pantalla de éxito
  if (orderComplete && createdOrder) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-sky-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center transform hover:scale-[1.02] transition-all duration-300">
          <div className="relative inline-block mb-4">
            <CheckCircle2 className="w-20 h-20 text-green-500 mx-auto" />
            <div className="absolute inset-0 bg-green-500 rounded-full animate-ping opacity-20"></div>
          </div>
          
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            {paymentMethod === 'mercadopago' ? '¡Redirigiendo a Pago!' : '¡Pedido Confirmado!'}
          </h1>
          
          {paymentMethod === 'mercadopago' ? (
            <>
              <p className="text-gray-600 mb-6">
                Serás redirigido a Mercado Pago para completar tu pago de forma segura.
              </p>
              <div className="animate-pulse bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                <Loader className="w-8 h-8 text-blue-600 mx-auto mb-2 animate-spin" />
                <p className="text-sm text-blue-700">Redirigiendo...</p>
              </div>
            </>
          ) : (
            <>
              <p className="text-gray-600 mb-6">
                Tu pedido en ETFOOD Corrientes ha sido procesado exitosamente
              </p>
              
              {/* Tarjeta de resumen del pedido */}
              <div className="bg-gradient-to-r from-sky-50 to-green-50 rounded-xl p-6 mb-6 text-left border border-sky-100">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-gray-800 text-lg">Orden #{createdOrder.id?.slice(-6) || 'NUEVA'}</h3>
                  <span className="bg-green-100 text-green-800 text-sm px-3 py-1 rounded-full font-medium">
                    {paymentMethod === 'transfer' ? 'Confirmado' : 'Pendiente'}
                  </span>
                </div>
                
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total:</span>
                    <span className="font-bold text-lg text-sky-600">
                      ${createdOrder.total?.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Productos:</span>
                    <span className="font-semibold">{createdOrder.items?.length || 0} items</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Envío a:</span>
                    <span className="font-semibold text-right">
                      {shippingAddress.neighborhood}
                      {selectedZone && ` (${selectedZone})`}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600 mt-3 pt-3 border-t border-gray-200">
                    <Mail size={14} />
                    <span className="text-xs">
                      {paymentMethod === 'transfer' 
                        ? 'Recibirás un email con los datos para la transferencia'
                        : 'Recibirás un email con los detalles de envío'
                      }
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <button
                  onClick={() => navigate("/catalogo")}
                  className="w-full bg-gradient-to-r from-sky-600 to-blue-600 text-white py-4 rounded-xl hover:from-sky-700 hover:to-blue-700 transition-all duration-200 font-bold shadow-lg hover:shadow-xl transform hover:scale-[1.02]"
                >
                  Seguir Comprando
                </button>
                <button
                  onClick={() => navigate("/pedidos")}
                  className="w-full border-2 border-gray-300 text-gray-700 py-3 rounded-xl hover:border-sky-400 hover:text-sky-600 transition-all duration-200 font-semibold flex items-center justify-center gap-2"
                >
                  <FileText size={18} />
                  Ver Mis Pedidos
                </button>
              </div>
            </>
          )}
          
          <p className="text-xs text-gray-500 mt-6 flex items-center justify-center gap-2">
            <Clock size={12} />
            Entrega en Ciudad de Corrientes en 24-48 horas
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header con indicación de ubicación */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link
              to="/catalogo"
              className="flex items-center gap-2 text-sky-600 hover:text-sky-700 transition-colors duration-200"
            >
              <ArrowLeft size={20} />
              <span className="font-medium">Volver al catálogo</span>
            </Link>
          </div>
          <div className="flex items-center gap-2 text-sky-600 bg-sky-50 px-3 py-2 rounded-lg">
            <Navigation size={18} />
            <span className="font-medium">Ciudad de Corrientes</span>
          </div>
        </div>

        <h1 className="text-3xl font-bold text-gray-800 mb-2 text-center">
          Finalizar Compra
        </h1>
        <p className="text-gray-600 text-center mb-8">
          Entregamos en toda Ciudad de Corrientes
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
          {/* Columna izquierda - Formulario */}
          <div className="space-y-6">
            {/* Información de contacto */}
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-3">
                <User className="text-sky-600" size={24} />
                Información de Contacto
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email *
                  </label>
                  <input
                    name="email"
                    type="email"
                    value={shippingAddress.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    className={`w-full border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-sky-500 transition-all duration-200 ${
                      errors.email ? 'border-red-500 bg-red-50' : 'border-gray-300 hover:border-gray-400'
                    }`}
                    placeholder="tu@email.com"
                    required
                  />
                  {errors.email && (
                    <p className="text-red-500 text-sm mt-2 flex items-center gap-2">
                      <AlertCircle size={16} />
                      {errors.email}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Teléfono (Corrientes) *
                  </label>
                  <input
                    name="phone"
                    type="tel"
                    placeholder="Ej: 379 4123456"
                    value={shippingAddress.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    className={`w-full border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-sky-500 transition-all duration-200 ${
                      errors.phone ? 'border-red-500 bg-red-50' : 'border-gray-300 hover:border-gray-400'
                    }`}
                    required
                  />
                  {errors.phone && (
                    <p className="text-red-500 text-sm mt-2 flex items-center gap-2">
                      <AlertCircle size={16} />
                      {errors.phone}
                    </p>
                  )}
                  <p className="text-xs text-gray-500 mt-1">
                    Código de área: 379
                  </p>
                </div>
              </div>
            </div>

            {/* Dirección de envío - Específico para Corrientes */}
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-3">
                <MapPin className="text-sky-600" size={24} />
                Dirección de Envío - Corrientes
              </h2>
              
              {selectedZone && (
                <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg flex items-center gap-2">
                  <Map size={16} className="text-blue-600" />
                  <span className="text-blue-700 font-medium">
                    Zona seleccionada: <strong>{selectedZone}</strong>
                  </span>
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nombre Completo *
                  </label>
                  <input
                    name="name"
                    type="text"
                    value={shippingAddress.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    className={`w-full border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-sky-500 transition-all duration-200 ${
                      errors.name ? 'border-red-500 bg-red-50' : 'border-gray-300 hover:border-gray-400'
                    }`}
                    placeholder="Juan Pérez"
                    required
                  />
                  {errors.name && (
                    <p className="text-red-500 text-sm mt-2 flex items-center gap-2">
                      <AlertCircle size={16} />
                      {errors.name}
                    </p>
                  )}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Barrio *
                  </label>
                  <select
                    name="neighborhood"
                    value={shippingAddress.neighborhood}
                    onChange={(e) => handleInputChange('neighborhood', e.target.value)}
                    className={`w-full border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-sky-500 transition-all duration-200 ${
                      errors.neighborhood ? 'border-red-500 bg-red-50' : 'border-gray-300 hover:border-gray-400'
                    }`}
                    required
                  >
                    <option value="">Selecciona tu barrio</option>
                    {Object.entries(neighborhoodsByZone).map(([zone, barrios]) => (
                      <optgroup key={zone} label={`${zone} (${barrios.length} barrios)`}>
                        {barrios.map(barrio => (
                          <option key={barrio} value={barrio}>
                            {barrio.replace('Barrio ', '')}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                    <option value="Otro">Otro (especificar en notas)</option>
                  </select>
                  {errors.neighborhood && (
                    <p className="text-red-500 text-sm mt-2 flex items-center gap-2">
                      <AlertCircle size={16} />
                      {errors.neighborhood}
                    </p>
                  )}
                  <p className="text-xs text-gray-500 mt-1">
                    Los barrios están agrupados por zonas para facilitar la búsqueda
                  </p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Dirección Completa *
                  </label>
                  <input
                    name="street"
                    type="text"
                    placeholder="Calle, número, piso, departamento"
                    value={shippingAddress.street}
                    onChange={(e) => handleInputChange('street', e.target.value)}
                    className={`w-full border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-sky-500 transition-all duration-200 ${
                      errors.street ? 'border-red-500 bg-red-50' : 'border-gray-300 hover:border-gray-400'
                    }`}
                    required
                  />
                  {errors.street && (
                    <p className="text-red-500 text-sm mt-2 flex items-center gap-2">
                      <AlertCircle size={16} />
                      {errors.street}
                    </p>
                  )}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Referencia (opcional)
                  </label>
                  <input
                    name="reference"
                    type="text"
                    placeholder="Ej: Esquina con calle... Casa de color..."
                    value={shippingAddress.reference}
                    onChange={(e) => handleInputChange('reference', e.target.value)}
                    className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-sky-500 transition-all duration-200 hover:border-gray-400"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Notas para la entrega (opcional)
                  </label>
                  <textarea
                    value={shippingAddress.notes}
                    onChange={(e) => handleInputChange('notes', e.target.value)}
                    className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-sky-500 transition-all duration-200 hover:border-gray-400 resize-none"
                    placeholder="Indicaciones especiales para el delivery, horario preferido, etc."
                    rows="3"
                  />
                </div>
              </div>
            </div>

            {/* Método de pago ACTUALIZADO */}
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-3">
                <CreditCard className="text-sky-600" size={24} />
                Método de Pago
              </h2>
              <div className="space-y-3">
                <label className={`flex items-center gap-4 p-4 border-2 rounded-xl cursor-pointer transition-all duration-200 ${
                  paymentMethod === 'mercadopago' 
                    ? 'border-sky-400 bg-sky-50' 
                    : 'border-gray-200 hover:border-sky-400 hover:bg-sky-50'
                }`}>
                  <input 
                    type="radio" 
                    name="payment" 
                    value="mercadopago"
                    checked={paymentMethod === 'mercadopago'}
                    onChange={(e) => handlePaymentMethodChange(e.target.value)}
                    className="text-sky-600 w-5 h-5" 
                  />
                  <CreditCard size={24} className="text-gray-600" />
                  <div>
                    <span className="font-semibold">Tarjeta de Crédito/Débito</span>
                    <p className="text-sm text-gray-600">Pago seguro con Mercado Pago</p>
                  </div>
                </label>
                
                <label className={`flex items-center gap-4 p-4 border-2 rounded-xl cursor-pointer transition-all duration-200 ${
                  paymentMethod === 'transfer' 
                    ? 'border-green-400 bg-green-50' 
                    : 'border-gray-200 hover:border-green-400 hover:bg-green-50'
                }`}>
                  <input 
                    type="radio" 
                    name="payment" 
                    value="transfer"
                    checked={paymentMethod === 'transfer'}
                    onChange={(e) => handlePaymentMethodChange(e.target.value)}
                    className="text-green-600 w-5 h-5" 
                  />
                  <div className="w-6 h-6 text-center">💰</div>
                  <div>
                    <span className="font-semibold">Transferencia Bancaria</span>
                    <p className="text-sm text-gray-600">10% de descuento - Confirmación inmediata</p>
                  </div>
                </label>
                
                <label className={`flex items-center gap-4 p-4 border-2 rounded-xl cursor-pointer transition-all duration-200 ${
                  paymentMethod === 'cash' 
                    ? 'border-orange-400 bg-orange-50' 
                    : 'border-gray-200 hover:border-orange-400 hover:bg-orange-50'
                }`}>
                  <input 
                    type="radio" 
                    name="payment" 
                    value="cash"
                    checked={paymentMethod === 'cash'}
                    onChange={(e) => handlePaymentMethodChange(e.target.value)}
                    className="text-orange-600 w-5 h-5" 
                  />
                  <div className="w-6 h-6 text-center">💵</div>
                  <div>
                    <span className="font-semibold">Efectivo</span>
                    <p className="text-sm text-gray-600">Pago al recibir el pedido</p>
                  </div>
                </label>
              </div>

              {/* Información adicional según método de pago */}
              {paymentMethod === 'transfer' && (
                <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-sm text-green-700">
                    <strong>10% DE DESCUENTO</strong> - Recibirás los datos bancarios por email después de confirmar tu pedido.
                  </p>
                </div>
              )}

              {paymentMethod === 'cash' && (
                <div className="mt-4 p-4 bg-orange-50 border border-orange-200 rounded-lg">
                  <p className="text-sm text-orange-700">
                    <strong>PAGO AL RECIBIR</strong> - El delivery traerá posnet para pagar con tarjeta o podrás abonar en efectivo.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Columna derecha - Resumen */}
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200 sticky top-6">
              <h2 className="text-xl font-semibold mb-6">Resumen del Pedido</h2>
              
              {/* Productos */}
              <div className="space-y-4 mb-6 max-h-80 overflow-y-auto pr-2">
                {items.map((item) => (
                  <div key={item.id} className="flex gap-4 p-3 bg-gray-50 rounded-lg">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-14 h-14 object-cover rounded-lg flex-shrink-0 border"
                      onError={(e) => {
                        e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHZpZXdCb3g9IjAgMCA2NCA2NCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjY0IiBoZWlnaHQ9IjY0IiBmaWxsPSIjRjNGNEY2Ii8+Cjx0ZXh0IHg9IjMyIiB5PSIzMiIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjEyIiBmaWxsPSIjOUKBN0FGIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iMC4zZW0iPsOXPC90ZXh0Pgo8L3N2Zz4K';
                      }}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm line-clamp-2 mb-1">{item.name}</p>
                      <p className="text-gray-600 text-sm">
                        ${item.price.toLocaleString()} x {item.quantity}
                      </p>
                    </div>
                    <span className="font-bold text-sky-600 whitespace-nowrap">
                      ${(item.price * item.quantity).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>

              {/* Totales con descuento para transferencia */}
              <div className="border-t border-gray-200 pt-4 space-y-3">
                <div className="flex justify-between text-sm">
                  <span>Subtotal ({getTotalItems()} productos)</span>
                  <span>${getSubtotal().toLocaleString()}</span>
                </div>
                
                {paymentMethod === 'transfer' && (
                  <div className="flex justify-between text-sm text-green-600">
                    <span>Descuento por transferencia (10%)</span>
                    <span>-${(getSubtotal() * 0.1).toLocaleString()}</span>
                  </div>
                )}
                
                <div className="flex justify-between text-sm">
                  <span className="flex items-center gap-2">
                    <Truck size={16} className="text-gray-500" />
                    Envío en Corrientes
                  </span>
                  <span className={getShipping() === 0 ? "text-green-600 font-semibold" : ""}>
                    {getShipping() === 0 ? "¡GRATIS!" : `$${getShipping().toLocaleString()}`}
                  </span>
                </div>
                
                {getShipping() === 0 && (
                  <p className="text-xs text-green-600 text-center bg-green-50 py-2 rounded-lg">
                    🎉 ¡Envío gratis en Ciudad de Corrientes!
                  </p>
                )}
                
                <div className="border-t border-gray-200 pt-3 flex justify-between font-bold text-lg">
                  <span>Total</span>
                  <span className="text-sky-600">
                    ${paymentMethod === 'transfer' 
                      ? (getTotal() - (getSubtotal() * 0.1)).toLocaleString()
                      : getTotal().toLocaleString()
                    }
                  </span>
                </div>

                {paymentMethod === 'transfer' && (
                  <p className="text-xs text-green-600 text-center">
                    💰 Ahorras ${(getSubtotal() * 0.1).toLocaleString()} con transferencia
                  </p>
                )}
              </div>

              {/* Términos y condiciones */}
              <div className="mt-6">
                <label className="flex items-start gap-3 text-sm" data-field="terms">
                  <input 
                    type="checkbox" 
                    checked={acceptedTerms}
                    onChange={(e) => {
                      setAcceptedTerms(e.target.checked)
                      if (errors.terms) {
                        setErrors(prev => ({ ...prev, terms: "" }))
                      }
                    }}
                    className="mt-1 text-sky-600 w-4 h-4" 
                  />
                  <span className="text-gray-700">
                    Acepto los{' '}
                    <Link to="/terminos" className="text-sky-600 hover:underline font-medium">
                      términos y condiciones
                    </Link>{' '}
                    y las{' '}
                    <Link to="/privacidad" className="text-sky-600 hover:underline font-medium">
                      políticas de privacidad
                    </Link>
                  </span>
                </label>
                {errors.terms && (
                  <p className="text-red-500 text-sm mt-2 flex items-center gap-2">
                    <AlertCircle size={16} />
                    {errors.terms}
                  </p>
                )}
              </div>

              {/* Botón de compra ACTUALIZADO */}
              <button
                onClick={handleCheckout}
                disabled={isProcessing || isCreatingPayment || items.length === 0}
                className="w-full mt-6 bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-700 hover:to-blue-700 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-3 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transform hover:scale-[1.02]"
              >
                {isCreatingPayment ? (
                  <>
                    <Loader className="animate-spin w-6 h-6" />
                    Conectando con {paymentMethod === 'mercadopago' ? 'Mercado Pago' : 'sistema de pago'}...
                  </>
                ) : isProcessing ? (
                  <>
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                    Procesando tu pedido...
                  </>
                ) : (
                  <>
                    <Shield size={24} />
                    {paymentMethod === 'mercadopago' ? 'Pagar con Mercado Pago' : 'Confirmar Pedido'} - $
                    {paymentMethod === 'transfer' 
                      ? (getTotal() - (getSubtotal() * 0.1)).toLocaleString()
                      : getTotal().toLocaleString()
                    }
                  </>
                )}
              </button>

              <p className="text-xs text-gray-500 text-center mt-4 flex items-center justify-center gap-2">
                <Shield size={14} />
                {paymentMethod === 'mercadopago' 
                  ? 'Transacción 100% segura con Mercado Pago' 
                  : 'Datos protegidos y encriptados'
                } • Entregas en Corrientes
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Checkout() {
  return (
    <ProtectedRoute>
      <CheckoutPage />
    </ProtectedRoute>
  )
}