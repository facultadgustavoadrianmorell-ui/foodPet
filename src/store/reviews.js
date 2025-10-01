// src/store/reviews.js - STORE CORREGIDO
import { create } from "zustand"
import { persist, createJSONStorage } from "zustand/middleware"

const useReviewsStore = create(
  persist(
    (set, get) => ({
      // Todas las reviews (pendientes y aprobadas)
      reviews: [],
      
      // Agregar una nueva review (queda pendiente de moderación)
      addReview: (reviewData) => {
        const newReview = {
          id: Date.now(),
          ...reviewData,
          status: 'pending', // pending, approved, rejected
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          helpful: [],
          reported: false
        };
        
        set((state) => ({
          reviews: [newReview, ...state.reviews]
        }));
        
        return newReview;
      },
      
      // Aprobar una review (moderación)
      approveReview: (reviewId) => {
        set((state) => ({
          reviews: state.reviews.map(review =>
            review.id === reviewId 
              ? { 
                  ...review, 
                  status: 'approved',
                  updatedAt: new Date().toISOString()
                } 
              : review
          )
        }));
      },
      
      // Rechazar una review (moderación)
      rejectReview: (reviewId) => {
        set((state) => ({
          reviews: state.reviews.map(review =>
            review.id === reviewId 
              ? { 
                  ...review, 
                  status: 'rejected',
                  updatedAt: new Date().toISOString()
                } 
              : review
          )
        }));
      },
      
      // Marcar review como útil
      toggleHelpful: (reviewId, userId) => {
        set((state) => ({
          reviews: state.reviews.map(review => {
            if (review.id === reviewId) {
              const isHelpful = review.helpful.includes(userId);
              return {
                ...review,
                helpful: isHelpful 
                  ? review.helpful.filter(id => id !== userId)
                  : [...review.helpful, userId]
              };
            }
            return review;
          })
        }));
      },
      
      // Reportar una review
      reportReview: (reviewId) => {
        set((state) => ({
          reviews: state.reviews.map(review =>
            review.id === reviewId 
              ? { ...review, reported: true }
              : review
          )
        }));
      },
      
      // Obtener reviews aprobadas de un producto
      getProductReviews: (productId) => {
        return get().reviews.filter(review => 
          review.productId === productId && review.status === 'approved'
        );
      },
      
      // Obtener promedio de rating de un producto
      getProductRating: (productId) => {
        const approvedReviews = get().reviews.filter(review => 
          review.productId === productId && review.status === 'approved'
        );
        
        if (approvedReviews.length === 0) return 0;
        
        const total = approvedReviews.reduce((sum, review) => sum + review.rating, 0);
        return (total / approvedReviews.length).toFixed(1);
      },
      
      // Obtener distribución de ratings
      getRatingDistribution: (productId) => {
        const approvedReviews = get().reviews.filter(review => 
          review.productId === productId && review.status === 'approved'
        );
        
        const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
        approvedReviews.forEach(review => {
          distribution[review.rating]++;
        });
        
        return distribution;
      },
      
      // Para el dashboard de moderación - FUNCIONES CORREGIDAS
      getPendingReviews: () => {
        return get().reviews.filter(review => review.status === 'pending');
      },
      
      getReportedReviews: () => {
        return get().reviews.filter(review => review.reported === true);
      },
      
      // Verificar si el usuario ya reviewó un producto
      hasUserReviewed: (productId, userId) => {
        return get().reviews.some(review => 
          review.productId === productId && 
          review.userId === userId &&
          review.status !== 'rejected'
        );
      },
      
      // Obtener review del usuario para un producto
      getUserReview: (productId, userId) => {
        return get().reviews.find(review => 
          review.productId === productId && 
          review.userId === userId
        );
      },
      
      // Función auxiliar para obtener todas las reviews (para debug)
      getAllReviews: () => {
        return get().reviews;
      }
    }),
    {
      name: "petfood-reviews-v1",
      storage: createJSONStorage(() => localStorage),
    }
  )
)

export default useReviewsStore;