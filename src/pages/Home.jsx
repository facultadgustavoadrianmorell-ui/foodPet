// src/pages/Home.jsx
import { Link } from "react-router-dom";
import { products } from "../data/products";
import ProductGrid from "../components/ProductGrid";
import OptimizedImage from "../components/OptimizedImage";
import { useSEO } from "../hooks/useSEO";

export default function Home() {
  const destacados = products.slice(0, 4);

  const heroImage = "https://images.unsplash.com/photo-1558788353-f76d92427f16?q=80&w=1600&auto=format&fit=crop";
  const categoryImages = {
    perros: "https://images.unsplash.com/photo-1619980296991-9c4d41e546a3?q=80&w=800&auto=format&fit=crop",
    gatos: "https://images.unsplash.com/photo-1592194996308-7b43878e84a6?q=80&w=800&auto=format&fit=crop",
    ofertas: "https://images.unsplash.com/photo-1606788075761-3dd870d97d10?q=80&w=800&auto=format&fit=crop"
  };

  // Datos estructurados para Home
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "PetStore",
    "name": "PetFood",
    "description": "Tienda online de alimentos premium y accesorios para mascotas. Envíos gratis, cuotas sin interés y los mejores precios.",
    "url": "https://petfood.com",
    "telephone": "+54-11-1234-5678",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "Av. Corrientes 1234",
      "addressLocality": "Buenos Aires",
      "addressRegion": "CABA",
      "postalCode": "C1043",
      "addressCountry": "AR"
    },
    "openingHours": "Mo-Fr 09:00-18:00",
    "priceRange": "$$",
    "image": heroImage,
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": "4.8",
      "reviewCount": "1247"
    }
  };

  // Usar el hook de SEO
  useSEO({
    title: "PetFood - Alimentos Premium para Mascotas | Envío Gratis",
    description: "Tienda online de alimentos premium para perros y gatos. Marcas líderes, envíos gratis desde $20.000 y cuotas sin interés. ¡La mejor calidad para tu mascota!",
    keywords: "alimentos para perros, comida para gatos, mascotas, pet shop, alimento premium, envío gratis",
    image: heroImage,
    url: "https://petfood.com",
    type: "website",
    canonical: "https://petfood.com",
    structuredData: structuredData
  });

  return (
    <main className="flex-1">
      {/* HERO SECTION - MEJORADO SEMÁNTICAMENTE */}
      <header role="banner" className="relative h-[50vh] sm:h-[400px] md:h-[500px] flex items-center justify-center">
        <OptimizedImage
          src={heroImage}
          alt="Mascotas felices - Perro y gato disfrutando de alimentos premium PetFood"
          className="absolute inset-0 w-full h-full object-cover"
          lazy={false}
          quality={85}
        />
        <div className="absolute inset-0 bg-black/40" aria-hidden="true" />
        <div className="relative z-10 text-center text-white px-4 sm:px-6 py-8 sm:py-10 max-w-4xl mx-auto">
          <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold drop-shadow-lg leading-tight">
            Alimentos Premium<br className="hidden sm:block" /> para tus Mascotas
          </h1>
          <p className="mt-3 sm:mt-4 text-sm sm:text-lg drop-shadow max-w-2xl mx-auto">
            Envíos rápidos, cuotas sin interés y descuentos en transferencia.
          </p>
          <Link
            to="/catalogo"
            className="mt-4 sm:mt-6 inline-block bg-orange-500 hover:bg-orange-600 text-white font-semibold px-6 py-3 rounded-md shadow text-sm sm:text-base"
            aria-label="Explorar catálogo completo de productos para mascotas"
          >
            Ver Catálogo
          </Link>
        </div>
      </header>

      {/* CATEGORÍAS DESTACADAS */}
      <section aria-labelledby="categorias-titulo" className="container mx-auto px-3 sm:px-4 py-8 sm:py-12">
        <header className="text-center mb-6 sm:mb-8">
          <h2 id="categorias-titulo" className="text-xl sm:text-2xl font-bold">
            Comprar por categoría
          </h2>
          <p className="text-gray-600 mt-2">Encuentra todo lo que necesita tu mascota</p>
        </header>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6" role="list">
          {/* Perros */}
          <article role="listitem" className="relative group rounded-xl overflow-hidden shadow-lg aspect-[4/3] sm:aspect-auto sm:h-56">
            <Link to="/catalogo?cat=perros" className="block h-full">
              <OptimizedImage
                src={categoryImages.perros}
                alt="Productos para perros - Alimentos, juguetes y accesorios"
                width={400}
                height={300}
                className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                quality={75}
              />
              <div className="absolute inset-0 bg-black/40 group-hover:bg-black/60 flex items-center justify-center">
                <span className="text-white text-lg sm:text-2xl font-bold flex items-center gap-2">
                  🐶 Perros
                </span>
              </div>
            </Link>
          </article>

          {/* Gatos */}
          <article role="listitem" className="relative group rounded-xl overflow-hidden shadow-lg aspect-[4/3] sm:aspect-auto sm:h-56">
            <Link to="/catalogo?cat=gatos" className="block h-full">
              <OptimizedImage
                src={categoryImages.gatos}
                alt="Productos para gatos - Alimentos, arena y rascadores"
                width={400}
                height={300}
                className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                quality={75}
              />
              <div className="absolute inset-0 bg-black/40 group-hover:bg-black/60 flex items-center justify-center">
                <span className="text-white text-lg sm:text-2xl font-bold flex items-center gap-2">
                  🐱 Gatos
                </span>
              </div>
            </Link>
          </article>

          {/* Ofertas */}
          <article role="listitem" className="relative group rounded-xl overflow-hidden shadow-lg aspect-[4/3] sm:aspect-auto sm:h-56">
            <Link to="/catalogo?cat=ofertas" className="block h-full">
              <OptimizedImage
                src={categoryImages.ofertas}
                alt="Ofertas especiales en productos para mascotas"
                width={400}
                height={300}
                className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                quality={75}
              />
              <div className="absolute inset-0 bg-black/40 group-hover:bg-black/60 flex items-center justify-center">
                <span className="text-white text-lg sm:text-2xl font-bold flex items-center gap-2">
                  🔥 Ofertas
                </span>
              </div>
            </Link>
          </article>
        </div>
      </section>

      {/* PRODUCTOS DESTACADOS */}
      <section aria-labelledby="destacados-titulo" className="container mx-auto px-3 sm:px-4 py-8 sm:py-12 bg-gray-50">
        <header className="text-center mb-6 sm:mb-8">
          <h2 id="destacados-titulo" className="text-xl sm:text-2xl font-bold mb-2">
            Productos destacados
          </h2>
          <p className="text-gray-600 text-sm sm:text-base">Los favoritos de nuestros clientes</p>
        </header>
        
        <ProductGrid products={destacados} />
        
        <footer className="text-center mt-8">
          <Link
            to="/catalogo"
            className="inline-block border-2 border-sky-600 text-sky-600 hover:bg-sky-600 hover:text-white font-semibold px-6 py-2 rounded-lg transition text-sm sm:text-base"
            aria-label="Ver todos los productos disponibles en PetFood"
          >
            Ver todos los productos
          </Link>
        </footer>
      </section>

      {/* BENEFICIOS */}
      <section aria-labelledby="beneficios-titulo" className="container mx-auto px-3 sm:px-4 py-8 sm:py-12">
        <header className="text-center mb-6 sm:mb-8">
          <h2 id="beneficios-titulo" className="text-xl sm:text-2xl font-bold">
            ¿Por qué elegir PetFood?
          </h2>
          <p className="text-gray-600 mt-2">La mejor experiencia para ti y tu mascota</p>
        </header>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6" role="list">
          {[
            { 
              icon: "🚚", 
              title: "Envío Gratis", 
              desc: "En compras mayores a $20.000" 
            },
            { 
              icon: "💳", 
              title: "Cuotas", 
              desc: "Hasta 12 cuotas sin interés" 
            },
            { 
              icon: "🔄", 
              title: "Devolución", 
              desc: "30 días para devoluciones" 
            },
            { 
              icon: "📞", 
              title: "Soporte", 
              desc: "Atención 24/7" 
            }
          ].map((benefit, index) => (
            <article 
              key={index} 
              role="listitem"
              className="text-center p-4 bg-white rounded-lg shadow-sm border"
            >
              <div className="text-2xl mb-2" aria-hidden="true">{benefit.icon}</div>
              <h3 className="font-semibold text-sm sm:text-base mb-1">{benefit.title}</h3>
              <p className="text-gray-600 text-xs sm:text-sm">{benefit.desc}</p>
            </article>
          ))}
        </div>
      </section>

      {/* MARCA DE CONFIANZA */}
      <section aria-labelledby="marcas-titulo" className="container mx-auto px-3 sm:px-4 py-8 sm:py-12 bg-white">
        <header className="text-center mb-6 sm:mb-8">
          <h2 id="marcas-titulo" className="text-xl sm:text-2xl font-bold">
            Marcas de Confianza
          </h2>
          <p className="text-gray-600 mt-2">Trabajamos con las mejores marcas del mercado</p>
        </header>
        
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-6 items-center opacity-60">
          {['Royal Canin', 'Purina', 'Eukanuba', 'Hill\'s', 'Pro Plan'].map((marca, index) => (
            <div 
              key={index}
              className="text-center p-4 border rounded-lg bg-gray-50"
            >
              <span className="font-semibold text-gray-700 text-sm">{marca}</span>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}