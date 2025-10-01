// src/components/ReviewModeration.jsx - VERSIÓN CON MÁS VERIFICACIONES
import { useState, useEffect } from "react";
import { 
  CheckCircle, XCircle, Eye, MessageCircle, 
  Search, AlertCircle, Clock
} from "lucide-react";
import useReviewsStore from "../store/reviews";

export default function ReviewModeration() {
  // Obtener todas las funciones del store con verificaciones
  const store = useReviewsStore();
  
  // Verificar que las funciones existan antes de usarlas
  const getPendingReviews = store.getPendingReviews || (() => []);
  const getReportedReviews = store.getReportedReviews || (() => []);
  const approveReview = store.approveReview || (() => console.warn('approveReview no disponible'));
  const rejectReview = store.rejectReview || (() => console.warn('rejectReview no disponible'));
  
  const [activeTab, setActiveTab] = useState("pending");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedReview, setSelectedReview] = useState(null);
  const [reviews, setReviews] = useState({
    pending: [],
    reported: []
  });

  // Cargar reviews de forma segura
  useEffect(() => {
    try {
      const pending = getPendingReviews();
      const reported = getReportedReviews();
      setReviews({
        pending: Array.isArray(pending) ? pending : [],
        reported: Array.isArray(reported) ? reported : []
      });
    } catch (error) {
      console.error('Error cargando reviews:', error);
      setReviews({ pending: [], reported: [] });
    }
  }, [getPendingReviews, getReportedReviews]);

  const filteredReviews = (activeTab === "pending" ? reviews.pending : reviews.reported)
    .filter(review => 
      (review.productName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (review.userName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (review.title || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

  const handleApprove = (reviewId) => {
    try {
      approveReview(reviewId);
      // Actualizar estado local
      setReviews(prev => ({
        ...prev,
        pending: prev.pending.filter(r => r.id !== reviewId)
      }));
      setSelectedReview(null);
    } catch (error) {
      console.error('Error aprobando review:', error);
    }
  };

  const handleReject = (reviewId) => {
    if (window.confirm("¿Estás seguro de que quieres rechazar esta reseña?")) {
      try {
        rejectReview(reviewId);
        // Actualizar estado local
        setReviews(prev => ({
          ...prev,
          pending: prev.pending.filter(r => r.id !== reviewId)
        }));
        setSelectedReview(null);
      } catch (error) {
        console.error('Error rechazando review:', error);
      }
    }
  };

  const getStatusBadge = (review) => {
    if (review.status === 'pending') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full">
          <Clock size={12} />
          Pendiente
        </span>
      );
    }
    if (review.reported) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full">
          <AlertCircle size={12} />
          Reportada
        </span>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">Moderación de Reviews</h1>
        
        <div className="flex items-center gap-4">
          {/* Filtros */}
          <div className="flex border border-gray-300 rounded-lg overflow-hidden">
            <button
              onClick={() => setActiveTab("pending")}
              className={`px-4 py-2 ${
                activeTab === "pending" 
                  ? "bg-sky-600 text-white" 
                  : "bg-white text-gray-600"
              }`}
            >
              Pendientes ({reviews.pending.length})
            </button>
            <button
              onClick={() => setActiveTab("reported")}
              className={`px-4 py-2 ${
                activeTab === "reported" 
                  ? "bg-sky-600 text-white" 
                  : "bg-white text-gray-600"
              }`}
            >
              Reportadas ({reviews.reported.length})
            </button>
          </div>

          {/* Búsqueda */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Buscar reviews..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 w-64"
            />
          </div>
        </div>
      </div>

      {/* Lista de Reviews */}
      <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Producto</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Usuario</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rating</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Título</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fecha</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredReviews.map((review) => (
                <tr key={review.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <p className="font-medium text-gray-900 text-sm">{review.productName || 'Sin nombre'}</p>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-sky-500 rounded-full flex items-center justify-center text-white text-xs font-semibold">
                        {(review.userName || 'U').charAt(0)}
                      </div>
                      <span className="text-sm text-gray-900">{review.userName || 'Usuario'}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <span
                          key={star}
                          className={`${
                            star <= (review.rating || 0)
                              ? 'text-yellow-400'
                              : 'text-gray-300'
                          }`}
                        >
                          ★
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-gray-900 line-clamp-2 max-w-xs">{review.title || 'Sin título'}</p>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {review.createdAt ? new Date(review.createdAt).toLocaleDateString('es-ES') : 'Sin fecha'}
                  </td>
                  <td className="px-6 py-4">
                    {getStatusBadge(review)}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setSelectedReview(review)}
                        className="text-sky-600 hover:text-sky-700 p-1"
                        title="Ver detalles"
                      >
                        <Eye size={16} />
                      </button>
                      <button
                        onClick={() => handleApprove(review.id)}
                        className="text-green-600 hover:text-green-700 p-1"
                        title="Aprobar"
                      >
                        <CheckCircle size={16} />
                      </button>
                      <button
                        onClick={() => handleReject(review.id)}
                        className="text-red-600 hover:text-red-700 p-1"
                        title="Rechazar"
                      >
                        <XCircle size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredReviews.length === 0 && (
          <div className="text-center py-12">
            <MessageCircle size={48} className="mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500">
              {activeTab === "pending" 
                ? "No hay reviews pendientes de moderación" 
                : "No hay reviews reportadas"
              }
            </p>
          </div>
        )}
      </div>

      {/* Modal de Detalles */}
      {selectedReview && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start mb-6">
                <h2 className="text-xl font-semibold">Detalles de la Review</h2>
                <button
                  onClick={() => setSelectedReview(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              </div>

              <div className="space-y-4">
                {/* Información básica */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Producto</label>
                    <p className="text-gray-900">{selectedReview.productName || 'Sin nombre'}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Usuario</label>
                    <p className="text-gray-900">{selectedReview.userName || 'Usuario'}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Rating</label>
                    <div className="flex">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <span
                          key={star}
                          className={`text-lg ${
                            star <= (selectedReview.rating || 0)
                              ? 'text-yellow-400'
                              : 'text-gray-300'
                          }`}
                        >
                          ★
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Fecha</label>
                    <p className="text-gray-900">
                      {selectedReview.createdAt 
                        ? new Date(selectedReview.createdAt).toLocaleString('es-ES')
                        : 'Sin fecha'
                      }
                    </p>
                  </div>
                </div>

                {/* Título y comentario */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Título</label>
                  <p className="text-gray-900 font-semibold">{selectedReview.title || 'Sin título'}</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Comentario</label>
                  <p className="text-gray-900 whitespace-pre-wrap">{selectedReview.comment || 'Sin comentario'}</p>
                </div>

                {/* Estado */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Estado</label>
                  {getStatusBadge(selectedReview)}
                </div>

                {/* Acciones */}
                <div className="flex gap-2 pt-4 border-t">
                  <button
                    onClick={() => handleApprove(selectedReview.id)}
                    className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition flex-1 justify-center"
                  >
                    <CheckCircle size={18} />
                    Aprobar Review
                  </button>
                  <button
                    onClick={() => handleReject(selectedReview.id)}
                    className="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition flex-1 justify-center"
                  >
                    <XCircle size={18} />
                    Rechazar Review
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}