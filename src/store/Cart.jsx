// src/components/Cart.jsx
import { useRef, useEffect } from "react"
import { 
  X, Plus, Minus, Trash2, ShoppingBag, Truck, CreditCard 
} from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { useAuth } from "../context/AuthContext"
import useCartStore from "../store/cart"
import { Link } from "react-router-dom"

export default function Cart() {
  const { user } = useAuth()
  const cartRef = useRef(null)
  
  const {
    items,
    isOpen,
    close,
    increment,
    decrement,
    remove,
    clear,
    getSubtotal,
    getShipping,
    getTotal,
    getTotalItems,
    isEmpty
  } = useCartStore()

  // Cerrar carrito al hacer click fuera
  useEffect(() => {
    function handleClickOutside(event) {
      if (cartRef.current && !cartRef.current.contains(event.target)) {
        close()
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside)
      document.body.style.overflow = "hidden"
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      document.body.style.overflow = "unset"
    }
  }, [isOpen, close])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Fondo oscuro */}
      <div className="absolute inset-0 bg-black bg-opacity-50" />
      
      {/* Panel del carrito */}
      <div className="absolute right-0 top-0 h-full w-full max-w-md">
        <motion.div
          ref={cartRef}
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ type: "spring", damping: 30, stiffness: 300 }}
          className="h-full flex flex-col bg-white shadow-xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b">
            <div className="flex items-center gap-3">
              <ShoppingBag className="text-sky-600" size={24} />
              <div>
                <h2 className="text-lg font-semibold">Tu Carrito</h2>
                <p className="text-sm text-gray-500">
                  {getTotalItems()} {getTotalItems() === 1 ? 'producto' : 'productos'}
                </p>
              </div>
            </div>
            <button
              onClick={close}
              className="p-2 hover:bg-gray-100 rounded-full transition"
            >
              <X size={20} />
            </button>
          </div>

          {/* Lista de productos */}
          <div className="flex-1 overflow-y-auto">
            <AnimatePresence>
              {isEmpty() ? (
                <div className="flex flex-col items-center justify-center h-full text-center p-8">
                  <ShoppingBag size={64} className="text-gray-300 mb-4" />
                  <h3 className="text-lg font-semibold text-gray-600 mb-2">
                    Tu carrito está vacío
                  </h3>
                  <p className="text-gray-500 mb-6">
                    Agrega algunos productos para continuar
                  </p>
                  <button
                    onClick={close}
                    className="bg-sky-600 text-white px-6 py-2 rounded-lg hover:bg-sky-700 transition"
                  >
                    Seguir Comprando
                  </button>
                </div>
              ) : (
                <div className="p-4 space-y-4">
                  {items.map((item) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      className="flex gap-4 p-4 bg-gray-50 rounded-lg"
                    >
                      {/* Imagen */}
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-16 h-16 object-cover rounded"
                      />

                      {/* Info del producto */}
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-sm line-clamp-2">
                          {item.name}
                        </h3>
                        <p className="text-orange-600 font-semibold mt-1">
                          ${item.price.toLocaleString()}
                        </p>

                        {/* Controles de cantidad */}
                        <div className="flex items-center justify-between mt-2">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => decrement(item.id)}
                              className="w-6 h-6 flex items-center justify-center border border-gray-300 rounded hover:bg-gray-100 transition"
                            >
                              <Minus size={14} />
                            </button>
                            <span className="w-8 text-center text-sm font-medium">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => increment(item.id)}
                              className="w-6 h-6 flex items-center justify-center border border-gray-300 rounded hover:bg-gray-100 transition"
                            >
                              <Plus size={14} />
                            </button>
                          </div>

                          <button
                            onClick={() => remove(item.id)}
                            className="p-1 text-red-500 hover:bg-red-50 rounded transition"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </AnimatePresence>
          </div>

          {/* Resumen y acciones */}
          {!isEmpty() && (
            <div className="border-t p-4 space-y-4">
              {/* Resumen de precios */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Subtotal</span>
                  <span>${getSubtotal().toLocaleString()}</span>
                </div>
                
                <div className="flex justify-between text-sm">
                  <span className="flex items-center gap-1">
                    <Truck size={14} />
                    Envío
                  </span>
                  <span className={getShipping() === 0 ? "text-green-600" : ""}>
                    {getShipping() === 0 ? "GRATIS" : `$${getShipping().toLocaleString()}`}
                  </span>
                </div>

                {getShipping() > 0 && (
                  <div className="text-xs text-green-600 bg-green-50 p-2 rounded">
                    🎉 ¡Faltan ${(20000 - getSubtotal()).toLocaleString()} para envío gratis!
                  </div>
                )}

                <div className="border-t pt-2 flex justify-between font-semibold">
                  <span>Total</span>
                  <span>${getTotal().toLocaleString()}</span>
                </div>
              </div>

              {/* Acciones */}
              <div className="space-y-2">
                {!user ? (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                    <p className="text-sm text-yellow-800 text-center">
                      💡 Inicia sesión para guardar tu carrito
                    </p>
                  </div>
                ) : null}

                <div className="flex gap-2">
                  <button
                    onClick={clear}
                    className="flex-1 border border-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-50 transition font-medium"
                  >
                    Vaciar Carrito
                  </button>
                  
                  <Link
                    to="/checkout"
                    onClick={close}
                    className="flex-1 bg-sky-600 text-white py-2 rounded-lg hover:bg-sky-700 transition font-medium flex items-center justify-center gap-2"
                  >
                    <CreditCard size={18} />
                    Comprar
                  </Link>
                </div>

                <button
                  onClick={close}
                  className="w-full border border-sky-600 text-sky-600 py-2 rounded-lg hover:bg-sky-50 transition font-medium"
                >
                  Seguir Comprando
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  )
}