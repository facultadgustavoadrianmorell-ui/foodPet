// src/hooks/useSEO.js
import { useEffect } from 'react';

export function useSEO(metadata) {
  useEffect(() => {
    // Actualizar título
    document.title = metadata.title;

    // Helper function para crear/actualizar meta tags
    const updateMetaTag = (name, content, attribute = 'name') => {
      let metaTag = document.querySelector(`meta[${attribute}="${name}"]`);
      if (!metaTag) {
        metaTag = document.createElement('meta');
        metaTag.setAttribute(attribute, name);
        document.head.appendChild(metaTag);
      }
      metaTag.content = content;
    };

    // Meta tags básicos
    updateMetaTag('description', metadata.description);
    if (metadata.keywords) {
      updateMetaTag('keywords', metadata.keywords);
    }

    // Open Graph
    updateMetaTag('og:title', metadata.title, 'property');
    updateMetaTag('og:description', metadata.description, 'property');
    updateMetaTag('og:image', metadata.image, 'property');
    updateMetaTag('og:url', metadata.url, 'property');
    updateMetaTag('og:type', metadata.type || 'website', 'property');
    updateMetaTag('og:site_name', 'PetFood', 'property');

    // Twitter Card
    updateMetaTag('twitter:card', 'summary_large_image');
    updateMetaTag('twitter:title', metadata.title);
    updateMetaTag('twitter:description', metadata.description);
    updateMetaTag('twitter:image', metadata.image);

    // Robots
    updateMetaTag('robots', metadata.robots || 'index, follow');

    // Canonical URL
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = metadata.canonical;

    // Structured Data
    let structuredDataScript = document.querySelector('script[type="application/ld+json"]');
    if (metadata.structuredData) {
      if (!structuredDataScript) {
        structuredDataScript = document.createElement('script');
        structuredDataScript.type = 'application/ld+json';
        document.head.appendChild(structuredDataScript);
      }
      structuredDataScript.textContent = JSON.stringify(metadata.structuredData);
    } else if (structuredDataScript) {
      structuredDataScript.remove();
    }

    // Cleanup function - no hacemos cleanup para mantener los meta tags entre navegaciones
  }, [metadata]);
}