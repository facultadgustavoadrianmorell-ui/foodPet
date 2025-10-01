// src/components/CartBadge.jsx
import { ShoppingCart } from "lucide-react"
import { motion } from "framer-motion"
import useCartStore from "../store/cart"

export default function CartBadge() {
  const { toggle, getTotalItems } = useCartStore()
  const totalItems = getTotalItems()

  return (
    <button 
      onClick={toggle}
      className="relative p-2 hover:bg-white hover:bg-opacity-10 rounded-full transition"
    >
      <ShoppingCart size={22} />
      
      {totalItems > 0 && (
        <motion.span
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute -top-1 -right-1 bg-orange-500 text-white text-xs rounded-full min-w-[18px] h-[18px] flex items-center justify-center font-medium"
        >
          {totalItems > 99 ? "99+" : totalItems}
        </motion.span>
      )}
    </button>
  )
}