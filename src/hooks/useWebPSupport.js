// src/hooks/useWebPSupport.js
import { useState, useEffect } from 'react';

export function useWebPSupport() {
  const [supportsWebP, setSupportsWebP] = useState(false);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const checkWebPSupport = () => {
      return new Promise((resolve) => {
        const webP = new Image();
        webP.src = 'data:image/webp;base64,UklGRhoAAABXRUJQVlA4TA0AAAAvAAAAEAcQERGIiP4HAA==';
        webP.onload = webP.onerror = function () {
          resolve(webP.height === 2);
        };
      });
    };

    const determineSupport = async () => {
      const supported = await checkWebPSupport();
      setSupportsWebP(supported);
      setIsChecking(false);
    };

    determineSupport();
  }, []);

  return { supportsWebP, isChecking };
}