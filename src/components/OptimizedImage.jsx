// src/components/OptimizedImage.jsx
import { useState, useRef, useEffect } from 'react';

export default function OptimizedImage({
  src,
  alt,
  width,
  height,
  className = '',
  lazy = true,
  quality = 80,
  ...props
}) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState(false);
  const imgRef = useRef(null);
  const observerRef = useRef(null);

  // Verificar si el navegador soporta WebP
  const supportsWebP = () => {
    if (typeof window === 'undefined') return false;
    
    const elem = document.createElement('canvas');
    if (elem.getContext && elem.getContext('2d')) {
      return elem.toDataURL('image/webp').indexOf('data:image/webp') === 0;
    }
    return false;
  };

  // Optimizar URL de imagen
  const getOptimizedSrc = (imageSrc) => {
    if (!imageSrc) return '';
    
    // Si es una imagen de Unsplash, podemos optimizar los parámetros
    if (imageSrc.includes('unsplash.com')) {
      const url = new URL(imageSrc);
      const params = new URLSearchParams(url.search);
      
      // Optimizar parámetros para Unsplash
      params.set('auto', 'format');
      params.set('fit', 'crop');
      params.set('q', quality.toString());
      
      if (width) params.set('w', width.toString());
      if (height) params.set('h', height.toString());
      
      if (supportsWebP()) {
        params.set('fm', 'webp');
      }
      
      return `${url.origin}${url.pathname}?${params.toString()}`;
    }
    
    // Para otras imágenes, intentar convertir a WebP si es posible
    if (supportsWebP() && !imageSrc.includes('.webp') && !imageSrc.includes('.gif')) {
      // En un entorno real, aquí procesarías la imagen con un servicio como Cloudinary
      // Por ahora, mantenemos la imagen original
      return imageSrc;
    }
    
    return imageSrc;
  };

  const optimizedSrc = getOptimizedSrc(src);
  const blurSrc = getOptimizedSrc(src) + '&blur=50&q=10'; // Imagen de baja calidad para placeholder

  useEffect(() => {
    if (!lazy || !imgRef.current) {
      setIsLoaded(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsLoaded(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { 
        rootMargin: '50px', // Cargar 50px antes de que sea visible
        threshold: 0.1 
      }
    );

    observer.observe(imgRef.current);
    observerRef.current = observer;

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [lazy]);

  const handleLoad = () => {
    setIsLoaded(true);
    setError(false);
  };

  const handleError = () => {
    setError(true);
    setIsLoaded(false);
  };

  if (error) {
    return (
      <div 
        className={`bg-gray-200 flex items-center justify-center ${className}`}
        style={{ width, height }}
        {...props}
      >
        <span className="text-gray-500 text-sm">📷</span>
      </div>
    );
  }

  return (
    <div 
      ref={imgRef}
      className={`relative overflow-hidden ${className}`}
      style={{ width, height }}
      {...props}
    >
      {/* Placeholder de carga */}
      {!isLoaded && (
        <div className="absolute inset-0 bg-gray-200 animate-pulse flex items-center justify-center">
          <div className="w-6 h-6 border-2 border-gray-400 border-t-sky-600 rounded-full animate-spin" />
        </div>
      )}

      {/* Imagen principal */}
      <img
        src={isLoaded ? optimizedSrc : blurSrc}
        alt={alt}
        className={`w-full h-full object-cover transition-opacity duration-300 ${
          isLoaded ? 'opacity-100' : 'opacity-0'
        }`}
        onLoad={handleLoad}
        onError={handleError}
        loading={lazy ? 'lazy' : 'eager'}
        decoding="async"
        sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
      />
    </div>
  );
}