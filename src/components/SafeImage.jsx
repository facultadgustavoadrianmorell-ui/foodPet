// src/components/SafeImage.jsx
import { useState } from "react";

export const SafeImage = ({ 
  src, 
  alt, 
  className, 
  fallback = "https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=300&h=300&fit=crop" 
}) => {
  const [imgSrc, setImgSrc] = useState(src);
  const [hasError, setHasError] = useState(false);

  const handleError = () => {
    if (!hasError) {
      setImgSrc(fallback);
      setHasError(true);
    }
  };

  return (
    <img
      src={imgSrc || fallback}
      alt={alt}
      className={className}
      onError={handleError}
    />
  );
};

export default SafeImage;