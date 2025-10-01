// src/components/TestCatalog.jsx
import { products } from "../data/products"

export default function TestCatalog() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Catálogo de Prueba</h1>
      <p className="text-green-600 mb-4">✅ El catálogo está funcionando</p>
      
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {products.map((product) => (
          <div key={product.id} className="border rounded-lg p-4">
            <img 
              src={product.image} 
              alt={product.name}
              className="w-full h-32 object-cover mb-2 rounded"
            />
            <h3 className="font-semibold">{product.name}</h3>
            <p className="text-gray-600 text-sm">{product.description}</p>
            <p className="text-orange-600 font-bold mt-2">${product.price}</p>
          </div>
        ))}
      </div>
    </div>
  )
}