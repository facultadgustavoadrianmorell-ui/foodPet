// src/utils/imageOptimizer.js
export class ImageOptimizer {
  static supportsWebP = null;

  static async checkWebPSupport() {
    if (this.supportsWebP !== null) return this.supportsWebP;

    return new Promise((resolve) => {
      const webP = new Image();
      webP.src = 'data:image/webp;base64,UklGRhoAAABXRUJQVlA4TA0AAAAvAAAAEAcQERGIiP4HAA==';
      webP.onload = webP.onerror = function () {
        this.supportsWebP = webP.height === 2;
        resolve(this.supportsWebP);
      };
    });
  }

  static optimizeUnsplashURL(url, options = {}) {
    if (!url || !url.includes('unsplash.com')) return url;

    const {
      width,
      height,
      quality = 80,
      format = 'auto'
    } = options;

    try {
      const urlObj = new URL(url);
      const params = new URLSearchParams(urlObj.search);

      // Parámetros de optimización para Unsplash
      params.set('auto', 'format');
      params.set('fit', 'crop');
      params.set('q', quality.toString());

      if (width) params.set('w', width.toString());
      if (height) params.set('h', height.toString());
      
      // Formato preferido
      if (format !== 'auto') {
        params.set('fm', format);
      }

      return `${urlObj.origin}${urlObj.pathname}?${params.toString()}`;
    } catch (error) {
      console.warn('Error optimizing Unsplash URL:', error);
      return url;
    }
  }

  static getOptimalImageSize(containerWidth, devicePixelRatio = 1) {
    const sizes = [
      320,   // móvil pequeño
      640,   // móvil
      768,   // tablet
      1024,  // tablet landscape
      1280,  // laptop
      1536,  // desktop
      1920,  // desktop grande
      2560   // 4K
    ];

    const targetWidth = containerWidth * devicePixelRatio;
    
    // Encontrar el tamaño más cercano que sea mayor o igual al ancho objetivo
    const optimalSize = sizes.find(size => size >= targetWidth) || sizes[sizes.length - 1];
    
    return optimalSize;
  }

  static generateSrcSet(src, sizes = [320, 640, 768, 1024, 1280, 1536, 1920]) {
    if (!src || !src.includes('unsplash.com')) return '';

    return sizes
      .map(size => {
        const optimizedUrl = this.optimizeUnsplashURL(src, { width: size });
        return `${optimizedUrl} ${size}w`;
      })
      .join(', ');
  }
}

// Inicializar soporte WebP
ImageOptimizer.checkWebPSupport();