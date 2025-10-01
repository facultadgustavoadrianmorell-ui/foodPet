// src/components/WishlistButton.jsx
import { useState } from "react";
import { Heart } from "lucide-react";
import useWishlistStore from "../store/wishlist";
import { useAuth } from "../context/AuthContext";

export default function WishlistButton({ product, size = "md", showText = false }) {
  const [isAnimating, setIsAnimating] = useState(false);
  const { user } = useAuth();
  const { 
    addToWishlist, 
    removeFromWishlist, 
    isInWishlist 
  } = useWishlistStore();
  
  const isInWishlistState = isInWishlist(product.id);
  
  const iconSizes = {
    sm: 16,
    md: 20,
    lg: 24
  };
  
  const handleWishlistToggle = () => {
    if (!user) {
      alert("Inicia sesión para guardar productos en tu wishlist");
      return;
    }
    
    setIsAnimating(true);
    
    if (isInWishlistState) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product);
      // Animación de "like"
      setTimeout(() => setIsAnimating(false), 600);
    }
  };
  
  return (
    <button
      onClick={handleWishlistToggle}
      className={`flex items-center gap-2 transition-all ${
        isInWishlistState 
          ? "text-red-500 hover:text-red-600" 
          : "text-gray-400 hover:text-red-500"
      } ${isAnimating ? "scale-110" : "scale-100"}`}
      aria-label={isInWishlistState ? "Remover de favoritos" : "Agregar a favoritos"}
    >
      <Heart 
        size={iconSizes[size]} 
        className={`transition-all ${
          isInWishlistState ? "fill-current" : ""
        } ${isAnimating ? "animate-pulse" : ""}`}
      />
      {showText && (
        <span className="text-sm">
          {isInWishlistState ? "En favoritos" : "Agregar a favoritos"}
        </span>
      )}
    </button>
  );
}