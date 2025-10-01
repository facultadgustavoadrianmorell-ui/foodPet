// src/pages/DashboardProducts.jsx - VERSIÓN COMPLETA
import { useState, useEffect, useRef } from "react";
import { 
  Plus, Search, Edit, Trash2, Save, X, Package, 
  Tag, DollarSign, BarChart3, RefreshCw, Users,
  TrendingUp, AlertCircle, Image, Upload, ExternalLink,
  Loader, Check, Trash
} from "lucide-react";
import productService from "../services/productService";
import storageService from "../services/storageService";
import { SafeImage } from "../components/SafeImage";

// Galería de imágenes simple
const productImageGallery = {
  perros: [
    {
      id: 1,
      url: "https://images.unsplash.com/photo-1589924691995-400dc9ecc119?w=500&auto=format",
      name: "Alimento Premium"
    },
    {
      id: 2, 
      url: "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=500&auto=format",
      name: "Alimento Adulto"
    }
  ],
  gatos: [
    {
      id: 1,
      url: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=500&auto=format", 
      name: "Alimento Adulto"
    },
    {
      id: 2,
      url: "https://images.unsplash.com/photo-1574158622682-e40e69881006?w=500&auto=format",
      name: "Alimento Premium"
    }
  ]
};

const defaultProductImage = "https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=500&auto=format";

// Componente de Galería de Imágenes
function ImageGalleryModal({ onSelectImage, onClose, selectedCategory }) {
  const [selectedCategoryGallery, setSelectedCategoryGallery] = useState(selectedCategory);

  const categories = Object.keys(productImageGallery);
  const images = productImageGallery[selectedCategoryGallery] || [];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-60">
      <div className="bg-white rounded-xl max-w-4xl w-full max-h-[80vh] overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-800">Seleccionar Imagen</h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <X size={24} />
            </button>
          </div>
        </div>

        <div className="p-4 border-b border-gray-200">
          <div className="flex flex-wrap gap-2">
            {categories.map(category => (
              <button
                key={category}
                onClick={() => setSelectedCategoryGallery(category)}
                className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                  selectedCategoryGallery === category
                    ? 'bg-sky-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        <div className="p-6 overflow-y-auto max-h-96">
          {images.length === 0 ? (
            <div className="text-center py-8">
              <Image className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No hay imágenes para esta categoría</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {images.map((image) => (
                <div
                  key={image.id}
                  className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => onSelectImage(image.url)}
                >
                  <img
                    src={image.url}
                    alt={image.name}
                    className="w-full h-24 object-cover"
                  />
                  <div className="p-2">
                    <p className="text-xs text-gray-600 truncate">{image.name}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-4 border-t border-gray-200 bg-gray-50">
          <button
            onClick={onClose}
            className="w-full bg-gray-600 text-white py-2 rounded-lg hover:bg-gray-700 transition-colors"
          >
            Cerrar Galería
          </button>
        </div>
      </div>
    </div>
  );
}

// Componente ProductModal
function ProductModal({ product, onSave, onCancel, isLoading, error }) {
  const [formData, setFormData] = useState(product);
  const [errors, setErrors] = useState({});
  const [showImageGallery, setShowImageGallery] = useState(false);
  const [customImageUrl, setCustomImageUrl] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const fileInputRef = useRef(null);

  useEffect(() => {
    setFormData(product);
    setErrors({});
    setUploadError("");
  }, [product]);

  const handleChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name?.trim()) newErrors.name = 'El nombre es requerido';
    if (!formData.sku?.trim()) newErrors.sku = 'El SKU es requerido';
    if (!formData.price || formData.price < 0) newErrors.price = 'El precio debe ser mayor o igual a 0';
    if (formData.stock < 0) newErrors.stock = 'El stock no puede ser negativo';
    if (!formData.description?.trim()) newErrors.description = 'La descripción es requerida';
    if (!formData.category?.trim()) newErrors.category = 'La categoría es requerida';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      onSave(formData);
    }
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const validation = storageService.validateFile(file);
    if (!validation.valid) {
      setUploadError(validation.error);
      return;
    }

    setUploadingImage(true);
    setUploadError("");

    try {
      const productId = formData.id || `temp-${Date.now()}`;
      const result = await storageService.uploadProductImage(file, productId);
      
      if (result.success) {
        setFormData(prev => ({ ...prev, image: result.url }));
        setUploadError("");
      } else {
        setUploadError(result.error || "Error al subir la imagen");
      }
    } catch (error) {
      console.error('Upload error:', error);
      setUploadError("Error al subir la imagen");
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRemoveImage = () => {
    setFormData(prev => ({ ...prev, image: "" }));
  };

  const handleSelectImage = (imageUrl) => {
    setFormData(prev => ({ ...prev, image: imageUrl }));
    setShowImageGallery(false);
  };

  const handleUseCustomImage = () => {
    if (customImageUrl.trim()) {
      setFormData(prev => ({ ...prev, image: customImageUrl.trim() }));
      setCustomImageUrl("");
    }
  };

  const categories = ["Perros", "Gatos", "Aves", "Roedores", "Peces", "Reptiles"];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200 sticky top-0 bg-white">
          <h2 className="text-xl font-semibold text-gray-800">
            {product.id ? 'Editar Producto' : 'Crear Producto'}
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-red-600" />
                <p className="text-red-800 text-sm">{error}</p>
              </div>
            </div>
          )}

          {/* Campos del formulario (igual que antes) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nombre del Producto *
              </label>
              <input
                type="text"
                value={formData.name || ''}
                onChange={(e) => handleChange('name', e.target.value)}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 ${
                  errors.name ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="Ej: Alimento Premium para Perros"
              />
              {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                SKU *
              </label>
              <input
                type="text"
                value={formData.sku || ''}
                onChange={(e) => handleChange('sku', e.target.value)}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 ${
                  errors.sku ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="Ej: PET001"
              />
              {errors.sku && <p className="mt-1 text-sm text-red-600">{errors.sku}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Categoría *
              </label>
              <select
                value={formData.category || ''}
                onChange={(e) => handleChange('category', e.target.value)}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 ${
                  errors.category ? 'border-red-300' : 'border-gray-300'
                }`}
              >
                <option value="">Seleccionar categoría</option>
                {categories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
              {errors.category && <p className="mt-1 text-sm text-red-600">{errors.category}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Marca
              </label>
              <input
                type="text"
                value={formData.brand || ''}
                onChange={(e) => handleChange('brand', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
                placeholder="Ej: Royal Canin"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Precio *
              </label>
              <input
                type="number"
                value={formData.price || 0}
                onChange={(e) => handleChange('price', Number(e.target.value))}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 ${
                  errors.price ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="0"
                min="0"
                step="0.01"
              />
              {errors.price && <p className="mt-1 text-sm text-red-600">{errors.price}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Precio Original
              </label>
              <input
                type="number"
                value={formData.originalPrice || formData.price || 0}
                onChange={(e) => handleChange('originalPrice', Number(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
                placeholder="0"
                min="0"
                step="0.01"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Stock *
              </label>
              <input
                type="number"
                value={formData.stock || 0}
                onChange={(e) => handleChange('stock', Number(e.target.value))}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 ${
                  errors.stock ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="0"
                min="0"
              />
              {errors.stock && <p className="mt-1 text-sm text-red-600">{errors.stock}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Estado
              </label>
              <select
                value={formData.status || 'active'}
                onChange={(e) => handleChange('status', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
              >
                <option value="active">Activo</option>
                <option value="inactive">Inactivo</option>
              </select>
            </div>

            <div className="flex items-center justify-center pt-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.featured || false}
                  onChange={(e) => handleChange('featured', e.target.checked)}
                  className="h-5 w-5 text-sky-600 focus:ring-sky-500 border-gray-300 rounded"
                />
                <span className="text-sm font-medium text-gray-700">Producto destacado</span>
              </label>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Descripción *
            </label>
            <textarea
              value={formData.description || ''}
              onChange={(e) => handleChange('description', e.target.value)}
              rows="4"
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 ${
                errors.description ? 'border-red-300' : 'border-gray-300'
              }`}
              placeholder="Describe las características, beneficios y especificaciones del producto..."
            />
            {errors.description && <p className="mt-1 text-sm text-red-600">{errors.description}</p>}
          </div>

          {/* Sección de imagen */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-4">
              Imagen del Producto
            </label>
            
            <div className="mb-6">
              {formData.image ? (
                <div className="flex flex-col sm:flex-row items-start gap-4 p-4 bg-gray-50 rounded-lg border">
                  <div className="relative">
                    <img
                      src={formData.image}
                      alt="Vista previa"
                      className="h-32 w-32 rounded-lg object-cover border border-gray-300"
                    />
                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
                    >
                      <X size={14} />
                    </button>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-green-600 font-medium mb-2 flex items-center gap-2">
                      <Check size={16} />
                      Imagen cargada correctamente
                    </p>
                    <p className="text-xs text-gray-500">
                      La imagen se mostrará en el catálogo y detalles del producto.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="text-center p-8 border-2 border-dashed border-gray-300 rounded-lg bg-gray-50">
                  <Image className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-500 text-sm">No hay imagen seleccionada</p>
                </div>
              )}
            </div>

            {uploadError && (
              <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-3">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-red-600" />
                  <p className="text-red-700 text-sm">{uploadError}</p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <label className="block text-sm font-medium text-gray-700">
                  Subir desde tu computadora
                </label>
                <div className="flex flex-col gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,image/webp,image/gif"
                    onChange={handleFileUpload}
                    disabled={uploadingImage}
                    className="hidden"
                    id="file-upload"
                  />
                  <label
                    htmlFor="file-upload"
                    className={`flex items-center justify-center gap-2 border-2 border-dashed border-gray-300 rounded-lg p-4 cursor-pointer hover:border-sky-400 hover:bg-sky-50 transition-colors ${
                      uploadingImage ? 'opacity-50 cursor-not-allowed' : ''
                    }`}
                  >
                    {uploadingImage ? (
                      <>
                        <Loader className="w-5 h-5 text-sky-600 animate-spin" />
                        <span className="text-sm text-gray-600">Subiendo...</span>
                      </>
                    ) : (
                      <>
                        <Upload className="w-5 h-5 text-gray-400" />
                        <span className="text-sm text-gray-600">
                          Haz clic para subir imagen
                        </span>
                      </>
                    )}
                  </label>
                  <p className="text-xs text-gray-500 text-center">
                    JPG, PNG, WEBP o GIF (max. 5MB)
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <label className="block text-sm font-medium text-gray-700">
                  Otras opciones
                </label>
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => setShowImageGallery(true)}
                    className="flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-3 rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <Image size={16} />
                    Galería de Imágenes
                  </button>

                  <button
                    type="button"
                    onClick={() => handleChange('image', defaultProductImage)}
                    className="flex items-center justify-center gap-2 bg-gray-600 text-white px-4 py-3 rounded-lg hover:bg-gray-700 transition-colors"
                  >
                    <Image size={16} />
                    Imagen por Defecto
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                O usar URL externa
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={customImageUrl}
                  onChange={(e) => setCustomImageUrl(e.target.value)}
                  placeholder="https://ejemplo.com/imagen.jpg"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
                <button
                  type="button"
                  onClick={handleUseCustomImage}
                  disabled={!customImageUrl.trim()}
                  className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ExternalLink size={16} />
                  Usar URL
                </button>
              </div>
            </div>
          </div>

          {showImageGallery && (
            <ImageGalleryModal
              onSelectImage={handleSelectImage}
              onClose={() => setShowImageGallery(false)}
              selectedCategory={formData.category}
            />
          )}
        </form>

        <div className="flex justify-end gap-3 p-6 border-t border-gray-200 sticky bottom-0 bg-white">
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium"
            disabled={isLoading || uploadingImage}
          >
            Cancelar
          </button>
          <button
            type="submit"
            onClick={handleSubmit}
            disabled={isLoading || uploadingImage}
            className="px-6 py-2 bg-sky-600 text-white rounded-lg hover:bg-sky-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium flex items-center gap-2"
          >
            {(isLoading || uploadingImage) ? (
              <>
                <Loader className="w-4 h-4 animate-spin" />
                {uploadingImage ? 'Subiendo imagen...' : 'Guardando...'}
              </>
            ) : (
              <>
                <Check size={16} />
                {product.id ? 'Actualizar' : 'Crear'} Producto
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

// Componente de fila de producto
const ProductRow = ({ product, onEdit, onDelete, onFeaturedToggle }) => (
  <tr className="hover:bg-gray-50 transition-colors">
    <td className="px-6 py-4 whitespace-nowrap">
      <div className="flex items-center">
        <div className="h-12 w-12 flex-shrink-0">
          <SafeImage
            className="h-12 w-12 rounded-lg object-cover border border-gray-200"
            src={product.image}
            alt={product.name}
          />
        </div>
        <div className="ml-4">
          <div className="flex items-center gap-2">
            <div className="text-sm font-medium text-gray-900 max-w-xs truncate">
              {product.name}
            </div>
            {product.featured && (
              <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-yellow-100 text-yellow-800 border border-yellow-200">
                Destacado
              </span>
            )}
          </div>
          <div className="text-sm text-gray-500">SKU: {product.sku}</div>
          {product.brand && (
            <div className="text-xs text-gray-400">Marca: {product.brand}</div>
          )}
        </div>
      </div>
    </td>
    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
      <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
        {product.category}
      </span>
    </td>
    <td className="px-6 py-4 whitespace-nowrap">
      <div className="text-sm font-semibold text-gray-900">
        ${product.price?.toLocaleString()}
      </div>
      {product.originalPrice > product.price && (
        <div className="text-xs text-gray-500 line-through">
          ${product.originalPrice?.toLocaleString()}
        </div>
      )}
    </td>
    <td className="px-6 py-4 whitespace-nowrap">
      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
        product.stock > 20 
          ? 'bg-green-100 text-green-800 border border-green-200'
          : product.stock > 0
          ? 'bg-yellow-100 text-yellow-800 border border-yellow-200'
          : 'bg-red-100 text-red-800 border border-red-200'
      }`}>
        {product.stock} unidades
      </span>
    </td>
    <td className="px-6 py-4 whitespace-nowrap">
      <div className="flex flex-col gap-1">
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          product.status === 'active' 
            ? 'bg-green-100 text-green-800 border border-green-200'
            : 'bg-red-100 text-red-800 border border-red-200'
        }`}>
          {product.status === 'active' ? 'Activo' : 'Inactivo'}
        </span>
        <button
          onClick={() => onFeaturedToggle(product.id, product.featured)}
          className={`text-xs px-2 py-1 rounded border ${
            product.featured
              ? 'bg-purple-100 text-purple-800 border-purple-200'
              : 'bg-gray-100 text-gray-600 border-gray-200'
          } hover:opacity-80 transition-opacity`}
        >
          {product.featured ? '★ Destacado' : '☆ Destacar'}
        </button>
      </div>
    </td>
    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
      <div className="flex items-center gap-2">
        <button
          onClick={() => onEdit(product)}
          className="text-sky-600 hover:text-sky-900 p-2 rounded-lg hover:bg-sky-50 transition-colors"
          title="Editar producto"
        >
          <Edit size={16} />
        </button>
        <button
          onClick={() => onDelete(product.id)}
          className="text-red-600 hover:text-red-900 p-2 rounded-lg hover:bg-red-50 transition-colors"
          title="Eliminar producto"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </td>
  </tr>
);

// Componente principal DashboardProducts
export default function DashboardProducts() {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    outOfStock: 0,
    featured: 0,
    totalStock: 0,
    totalValue: 0
  });

  // Cargar productos y estadísticas
  useEffect(() => {
    loadProducts();
    loadStats();
  }, []);

  const loadProducts = async () => {
    try {
      setIsLoadingProducts(true);
      setError(null);
      const productsData = await productService.getProducts();
      setProducts(productsData);
    } catch (err) {
      console.error('Error loading products:', err);
      setError('Error al cargar los productos');
    } finally {
      setIsLoadingProducts(false);
    }
  };

  const loadStats = async () => {
    try {
      const statsData = await productService.getProductsStats();
      setStats(statsData);
    } catch (err) {
      console.error('Error loading stats:', err);
    }
  };

  // Filtrar productos
  useEffect(() => {
    let filtered = products;
    
    if (searchTerm) {
      filtered = filtered.filter(product =>
        product.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.sku?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (selectedCategory !== "all") {
      filtered = filtered.filter(product => product.category === selectedCategory);
    }

    if (selectedStatus !== "all") {
      filtered = filtered.filter(product => product.status === selectedStatus);
    }
    
    setFilteredProducts(filtered);
  }, [products, searchTerm, selectedCategory, selectedStatus]);

  // Obtener categorías únicas
  const categories = ["all", ...new Set(products.map(p => p.category).filter(Boolean))];
  const statusOptions = [
    { value: "all", label: "Todos los estados" },
    { value: "active", label: "Activo" },
    { value: "inactive", label: "Inactivo" }
  ];

  // Operaciones CRUD
  const handleCreate = () => {
    setEditingProduct({
      name: "",
      category: "Perros",
      price: 0,
      originalPrice: 0,
      stock: 0,
      image: "",
      images: [],
      description: "",
      sku: `PET${Date.now().toString().slice(-6)}`,
      featured: false,
      status: "active",
      brand: "",
      tags: []
    });
    setIsModalOpen(true);
    setError(null);
  };

  const handleEdit = (product) => {
    setEditingProduct({ ...product });
    setIsModalOpen(true);
    setError(null);
  };

  const handleDelete = async (productId) => {
    if (window.confirm("¿Estás seguro de que quieres eliminar este producto?")) {
      try {
        setError(null);
        await productService.deleteProduct(productId);
        await loadProducts();
        await loadStats();
      } catch (err) {
        console.error('Error deleting product:', err);
        setError('Error al eliminar el producto');
      }
    }
  };

  const handleSave = async (productData) => {
    setIsLoading(true);
    setError(null);
    
    try {
      if (productData.id) {
        // Actualizar producto existente
        await productService.updateProduct(productData.id, productData);
      } else {
        // Crear nuevo producto
        await productService.createProduct(productData);
      }
      
      setIsModalOpen(false);
      setEditingProduct(null);
      
      // Recargar datos
      await loadProducts();
      await loadStats();
      
    } catch (err) {
      console.error('Error saving product:', err);
      setError('Error al guardar el producto: ' + (err.message || 'Error desconocido'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    setIsModalOpen(false);
    setEditingProduct(null);
    setError(null);
  };

  const handleFeaturedToggle = async (productId, currentFeatured) => {
    try {
      const product = products.find(p => p.id === productId);
      if (product) {
        await productService.updateProduct(productId, {
          ...product,
          featured: !currentFeatured
        });
        await loadProducts();
        await loadStats();
      }
    } catch (err) {
      console.error('Error updating featured status:', err);
      setError('Error al actualizar el producto');
    }
  };

  const handleRetry = () => {
    setError(null);
    loadProducts();
    loadStats();
  };

  if (isLoadingProducts) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 text-sky-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Cargando productos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Gestión de Productos</h1>
          <p className="text-gray-600">Administra todos los productos de PetFood</p>
        </div>
        <button
          onClick={handleCreate}
          className="bg-sky-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-sky-700 transition-colors"
        >
          <Plus size={20} />
          Nuevo Producto
        </button>
      </div>

      {/* Mensaje de error */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-red-600" />
              <p className="text-red-800">{error}</p>
            </div>
            <button
              onClick={handleRetry}
              className="text-red-800 hover:text-red-900 font-medium text-sm"
            >
              Reintentar
            </button>
          </div>
        </div>
      )}

      {/* Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Productos</p>
              <p className="text-2xl font-bold text-gray-800">{stats.total}</p>
              <p className="text-xs text-gray-500 mt-1">{stats.active} activos</p>
            </div>
            <div className="p-3 rounded-full bg-blue-100">
              <Package className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Valor Total</p>
              <p className="text-2xl font-bold text-gray-800">${stats.totalValue?.toLocaleString()}</p>
              <p className="text-xs text-gray-500 mt-1">En inventario</p>
            </div>
            <div className="p-3 rounded-full bg-green-100">
              <DollarSign className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Sin Stock</p>
              <p className="text-2xl font-bold text-gray-800">{stats.outOfStock}</p>
              <p className="text-xs text-gray-500 mt-1">Productos agotados</p>
            </div>
            <div className="p-3 rounded-full bg-red-100">
              <Tag className="w-6 h-6 text-red-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Destacados</p>
              <p className="text-2xl font-bold text-gray-800">{stats.featured}</p>
              <p className="text-xs text-gray-500 mt-1">Productos en promoción</p>
            </div>
            <div className="p-3 rounded-full bg-purple-100">
              <TrendingUp className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Filtros y Búsqueda */}
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Buscar por nombre, SKU o descripción..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
            />
          </div>
          
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
          >
            <option value="all">Todas las categorías</option>
            {categories.filter(cat => cat !== "all").map(category => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
          >
            {statusOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Tabla de Productos */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-200">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Producto
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Categoría
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Precio
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Stock
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Estado
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredProducts.map((product) => (
                <ProductRow 
                  key={product.id} 
                  product={product} 
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  onFeaturedToggle={handleFeaturedToggle}
                />
              ))}
            </tbody>
          </table>
        </div>

        {filteredProducts.length === 0 && !isLoadingProducts && (
          <div className="text-center py-12">
            <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {products.length === 0 ? 'No hay productos' : 'No se encontraron productos'}
            </h3>
            <p className="text-gray-500 mb-4">
              {searchTerm || selectedCategory !== "all" || selectedStatus !== "all"
                ? "Intenta con otros términos de búsqueda" 
                : "Comienza agregando tu primer producto"
              }
            </p>
            {products.length === 0 && (
              <button
                onClick={handleCreate}
                className="bg-sky-600 text-white px-4 py-2 rounded-lg hover:bg-sky-700 transition-colors"
              >
                Crear Primer Producto
              </button>
            )}
          </div>
        )}
      </div>

      {/* Modal para crear/editar producto */}
      {isModalOpen && (
        <ProductModal
          product={editingProduct}
          onSave={handleSave}
          onCancel={handleCancel}
          isLoading={isLoading}
          error={error}
        />
      )}
    </div>
  );
}