// src/components/ProductReviews.jsx - COMPONENTE DE REVIEWS
import { useState } from "react";
import { 
  Star, MessageCircle, Image, Send, Flag, ThumbsUp,
  Clock, CheckCircle, XCircle, AlertTriangle
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import useReviewsStore from "../store/reviews";

export default function ProductReviews({ product }) {
  const { user } = useAuth();
  const { 
    getProductReviews, 
    getProductRating, 
    getRatingDistribution,
    hasUserReviewed,
    addReview,
    markHelpful 
  } = useReviewsStore();
  
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [newReview, setNewReview] = useState({
    rating: 0,
    title: "",
    comment: "",
    images: []
  });
  const [hoverRating, setHoverRating] = useState(0);

  const reviews = getProductReviews(product.id);
  const averageRating = getProductRating(product.id);
  const ratingDistribution = getRatingDistribution(product.id);
  const userHasReviewed = user ? hasUserReviewed(product.id, user.id) : false;

  const handleSubmitReview = (e) => {
    e.preventDefault();
    
    if (!user) {
      alert("Debes iniciar sesión para dejar una review");
      return;
    }
    
    if (newReview.rating === 0) {
      alert("Por favor selecciona una calificación");
      return;
    }
    
    if (newReview.comment.trim().length < 10) {
      alert("El comentario debe tener al menos 10 caracteres");
      return;
    }
    
    addReview({
      productId: product.id,
      productName: product.name,
      userId: user.id,
      userName: user.name,
      userAvatar: user.avatar,
      rating: newReview.rating,
      title: newReview.title,
      comment: newReview.comment,
      images: newReview.images
    });
    
    setNewReview({ rating: 0, title: "", comment: "", images: [] });
    setShowReviewForm(false);
    
    alert("¡Gracias por tu review! Será publicada después de la moderación.");
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    // En una app real, aquí subirías las imágenes a un servidor
    const newImages = files.map(file => URL.createObjectURL(file));
    setNewReview(prev => ({
      ...prev,
      images: [...prev.images, ...newImages]
    }));
  };

  const removeImage = (index) => {
    setNewReview(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  const handleHelpful = (reviewId) => {
    if (!user) {
      alert("Debes iniciar sesión para marcar una review como útil");
      return;
    }
    markHelpful(reviewId, user.id);
  };

  const totalReviews = reviews.length;
  const totalHelpful = reviews.reduce((sum, review) => sum + review.helpful.length, 0);

  return (
    <div className="mt-12 border-t pt-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Opiniones de Clientes</h2>
      
      {/* Resumen de Ratings */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        {/* Promedio */}
        <div className="text-center lg:text-left">
          <div className="flex items-center justify-center lg:justify-start gap-3 mb-2">
            <span className="text-4xl font-bold text-gray-900">{averageRating}</span>
            <div>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    size={20}
                    className={`${
                      star <= Math.round(averageRating)
                        ? "text-yellow-400 fill-yellow-400"
                        : "text-gray-300"
                    }`}
                  />
                ))}
              </div>
              <p className="text-sm text-gray-600 mt-1">
                {totalReviews} {totalReviews === 1 ? 'opinión' : 'opiniones'}
              </p>
            </div>
          </div>
        </div>

        {/* Distribución */}
        <div className="lg:col-span-2">
          {[5, 4, 3, 2, 1].map((rating) => {
            const count = ratingDistribution[rating];
            const percentage = totalReviews > 0 ? (count / totalReviews) * 100 : 0;
            
            return (
              <div key={rating} className="flex items-center gap-3 mb-2">
                <span className="text-sm text-gray-600 w-4">{rating}</span>
                <Star size={16} className="text-yellow-400 fill-yellow-400" />
                <div className="flex-1 bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-yellow-400 h-2 rounded-full" 
                    style={{ width: `${percentage}%` }}
                  />
                </div>
                <span className="text-sm text-gray-600 w-12 text-right">
                  {count}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Botón para agregar review */}
      {!userHasReviewed && user && (
        <div className="mb-6">
          <button
            onClick={() => setShowReviewForm(true)}
            className="flex items-center gap-2 bg-sky-600 text-white px-6 py-3 rounded-lg hover:bg-sky-700 transition font-medium"
          >
            <MessageCircle size={20} />
            Escribir una Opinión
          </button>
        </div>
      )}

      {/* Formulario de Review */}
      {showReviewForm && (
        <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4">Escribe tu opinión</h3>
          
          <form onSubmit={handleSubmitReview} className="space-y-4">
            {/* Rating */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Calificación *
              </label>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setNewReview(prev => ({ ...prev, rating: star }))}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    className="p-1"
                  >
                    <Star
                      size={32}
                      className={`${
                        star <= (hoverRating || newReview.rating)
                          ? "text-yellow-400 fill-yellow-400"
                          : "text-gray-300"
                      } transition-colors`}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Título */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Título (opcional)
              </label>
              <input
                type="text"
                value={newReview.title}
                onChange={(e) => setNewReview(prev => ({ ...prev, title: e.target.value }))}
                placeholder="Resumen de tu experiencia..."
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500"
                maxLength={100}
              />
            </div>

            {/* Comentario */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Comentario *
              </label>
              <textarea
                value={newReview.comment}
                onChange={(e) => setNewReview(prev => ({ ...prev, comment: e.target.value }))}
                placeholder="Comparte tu experiencia con este producto..."
                rows="4"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500"
                required
                minLength={10}
                maxLength={1000}
              />
              <p className="text-sm text-gray-500 mt-1">
                {newReview.comment.length}/1000 caracteres
              </p>
            </div>

            {/* Imágenes */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Fotos (opcional)
              </label>
              <div className="flex flex-wrap gap-4 mb-3">
                {newReview.images.map((image, index) => (
                  <div key={index} className="relative">
                    <img
                      src={image}
                      alt={`Preview ${index + 1}`}
                      className="w-20 h-20 object-cover rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-xs"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
              
              <label className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg cursor-pointer transition w-fit">
                <Image size={20} />
                Agregar Fotos
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
            </div>

            {/* Botones */}
            <div className="flex gap-3 pt-4">
              <button
                type="submit"
                className="flex items-center gap-2 bg-sky-600 text-white px-6 py-2 rounded-lg hover:bg-sky-700 transition font-medium"
              >
                <Send size={18} />
                Enviar Review
              </button>
              <button
                type="button"
                onClick={() => setShowReviewForm(false)}
                className="border border-gray-300 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-50 transition font-medium"
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Lista de Reviews */}
      <div className="space-y-6">
        {reviews.length === 0 ? (
          <div className="text-center py-12">
            <MessageCircle size={48} className="mx-auto text-gray-300 mb-4" />
            <h3 className="text-lg font-semibold text-gray-600 mb-2">
              Aún no hay opiniones
            </h3>
            <p className="text-gray-500">
              Sé el primero en compartir tu experiencia con este producto
            </p>
          </div>
        ) : (
          reviews.map((review) => (
            <ReviewCard 
              key={review.id} 
              review={review} 
              onHelpful={handleHelpful}
              currentUserId={user?.id}
            />
          ))
        )}
      </div>
    </div>
  );
}

// Componente individual de Review
function ReviewCard({ review, onHelpful, currentUserId }) {
  const [showFullComment, setShowFullComment] = useState(false);
  const [showReportDialog, setShowReportDialog] = useState(false);

  const isHelpful = currentUserId ? review.helpful.includes(currentUserId) : false;
  const commentPreview = review.comment.length > 200 && !showFullComment 
    ? review.comment.substring(0, 200) + "..."
    : review.comment;

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6">
      {/* Header */}
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-sky-500 rounded-full flex items-center justify-center text-white font-semibold text-sm">
            {review.userAvatar || review.userName.charAt(0)}
          </div>
          <div>
            <h4 className="font-semibold text-gray-900">{review.userName}</h4>
            <div className="flex items-center gap-2">
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    size={16}
                    className={`${
                      star <= review.rating
                        ? "text-yellow-400 fill-yellow-400"
                        : "text-gray-300"
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm text-gray-500">•</span>
              <span className="text-sm text-gray-500">{formatDate(review.createdAt)}</span>
            </div>
          </div>
        </div>

        <button
          onClick={() => setShowReportDialog(true)}
          className="text-gray-400 hover:text-gray-600 p-1"
          title="Reportar review"
        >
          <Flag size={16} />
        </button>
      </div>

      {/* Título */}
      {review.title && (
        <h5 className="font-semibold text-gray-900 mb-2">{review.title}</h5>
      )}

      {/* Comentario */}
      <div className="mb-4">
        <p className="text-gray-700 leading-relaxed">
          {commentPreview}
        </p>
        {review.comment.length > 200 && (
          <button
            onClick={() => setShowFullComment(!showFullComment)}
            className="text-sky-600 hover:text-sky-700 text-sm font-medium mt-1"
          >
            {showFullComment ? "Ver menos" : "Ver más"}
          </button>
        )}
      </div>

      {/* Imágenes */}
      {review.images && review.images.length > 0 && (
        <div className="flex gap-3 mb-4">
          {review.images.map((image, index) => (
            <img
              key={index}
              src={image}
              alt={`Review image ${index + 1}`}
              className="w-20 h-20 object-cover rounded-lg cursor-pointer hover:opacity-80 transition"
              onClick={() => window.open(image, '_blank')}
            />
          ))}
        </div>
      )}

      {/* Acciones */}
      <div className="flex justify-between items-center">
        <button
          onClick={() => onHelpful(review.id)}
          className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium transition ${
            isHelpful
              ? "bg-sky-100 text-sky-600"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
          }`}
        >
          <ThumbsUp size={16} />
          Útil ({review.helpful.length})
        </button>

        <div className="flex items-center gap-1 text-green-600 text-sm">
          <CheckCircle size={16} />
          <span>Compra verificada</span>
        </div>
      </div>

      {/* Diálogo de Reporte */}
      {showReportDialog && (
        <ReportDialog 
          review={review}
          onClose={() => setShowReportDialog(false)}
        />
      )}
    </div>
  );
}

// Componente para reportar review
function ReportDialog({ review, onClose }) {
  const [reason, setReason] = useState("");
  
  const handleReport = () => {
    if (!reason.trim()) {
      alert("Por favor selecciona un motivo");
      return;
    }
    
    // Aquí conectarías con tu sistema de reportes
    alert(`Review reportada. Motivo: ${reason}`);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
        <div className="flex items-center gap-3 mb-4">
          <AlertTriangle className="text-orange-500" size={24} />
          <h3 className="text-lg font-semibold">Reportar Review</h3>
        </div>
        
        <p className="text-gray-600 mb-4">
          ¿Por qué quieres reportar esta review?
        </p>
        
        <div className="space-y-2 mb-6">
          {[
            "Contenido inapropiado",
            "Información falsa",
            "Spam",
            "Lenguaje ofensivo",
            "Otro motivo"
          ].map((option) => (
            <label key={option} className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded cursor-pointer">
              <input
                type="radio"
                name="reportReason"
                value={option}
                checked={reason === option}
                onChange={(e) => setReason(e.target.value)}
                className="text-sky-600"
              />
              <span className="text-sm">{option}</span>
            </label>
          ))}
        </div>
        
        <div className="flex gap-3">
          <button
            onClick={handleReport}
            className="flex-1 bg-red-600 text-white py-2 rounded-lg hover:bg-red-700 transition font-medium"
          >
            Reportar
          </button>
          <button
            onClick={onClose}
            className="flex-1 border border-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-50 transition font-medium"
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
}