// src/components/SimpleProductCard.jsx
import { useState } from "react"
import { ShoppingCart } from "lucide-react"
import useCartStore from "../store/cart"

export default function SimpleProductCard({ product }) {
  const [isAdding, setIsAdding] = useState(false)
  const { add, getItem } = useCartStore()
  
  const cartItem = getItem(product.id)
  const isInCart = Boolean(cartItem)

  const handleAddToCart = () => {
    console.log('🟡 SIMPLE CARD: Click detectado en', product.name)
    
    if (isAdding) return
    
    setIsAdding(true)
    
    // Agregar inmediatamente sin delay
    add(product, 1)
    
    console.log('✅ SIMPLE CARD: Producto agregado')
    
    setTimeout(() => {
      setIsAdding(false)
    }, 500)
  }

  return (
    <div className="bg-white rounded-xl shadow p-4">
      <img
        src={product.image}
        alt={product.name}
        className="w-full h-40 object-cover rounded mb-4"
      />
      
      <h3 className="font-semibold mb-2">{product.name}</h3>
      <p className="text-gray-600 text-sm mb-2">{product.description}</p>
      
      <div className="flex justify-between items-center">
        <span className="text-lg font-bold text-orange-600">
          ${product.price.toLocaleString()}
        </span>
        
        <button
          onClick={handleAddToCart}
          disabled={isAdding}
          className="bg-sky-600 text-white px-3 py-2 rounded flex items-center gap-1 text-sm"
        >
          <ShoppingCart size={16} />
          {isAdding ? '...' : isInCart ? `(${cartItem.quantity})` : 'Add'}
        </button>
      </div>
    </div>
  )
}