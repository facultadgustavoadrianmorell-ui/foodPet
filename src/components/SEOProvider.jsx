// src/components/SEOProvider.jsx
import { Helmet } from 'react-helmet';

// No necesitamos HelmetProvider con react-helmet normal
export function SEOProvider({ children }) {
  return (
    <>
      {children}
    </>
  );
}

// Hook personalizado para SEO
export function useSEO() {
  const setSEO = (metadata) => {
    return (
      <Helmet>
        {/* Meta Tags Básicos */}
        <title>{metadata.title}</title>
        <meta name="description" content={metadata.description} />
        <meta name="keywords" content={metadata.keywords} />
        
        {/* Open Graph */}
        <meta property="og:title" content={metadata.title} />
        <meta property="og:description" content={metadata.description} />
        <meta property="og:image" content={metadata.image} />
        <meta property="og:url" content={metadata.url} />
        <meta property="og:type" content={metadata.type || 'website'} />
        <meta property="og:site_name" content="PetFood" />
        
        {/* Twitter Card */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={metadata.title} />
        <meta name="twitter:description" content={metadata.description} />
        <meta name="twitter:image" content={metadata.image} />
        
        {/* Robots */}
        <meta name="robots" content={metadata.robots || 'index, follow'} />
        
        {/* Canonical URL */}
        <link rel="canonical" href={metadata.canonical} />
        
        {/* Structured Data */}
        {metadata.structuredData && (
          <script type="application/ld+json">
            {JSON.stringify(metadata.structuredData)}
          </script>
        )}
      </Helmet>
    );
  };

  return { setSEO };
}