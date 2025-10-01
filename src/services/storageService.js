// src/services/storageService.js
import { 
  ref, 
  uploadBytes, 
  getDownloadURL, 
  deleteObject,
  listAll 
} from 'firebase/storage';
import { storage } from '../firebase/config';

export const storageService = {
  // Subir imagen a Firebase Storage
  async uploadProductImage(file, productId) {
    try {
      // Crear referencia única para la imagen
      const fileExtension = file.name.split('.').pop();
      const fileName = `products/${productId}/${Date.now()}.${fileExtension}`;
      const storageRef = ref(storage, fileName);
      
      // Subir archivo
      const snapshot = await uploadBytes(storageRef, file);
      
      // Obtener URL de descarga
      const downloadURL = await getDownloadURL(snapshot.ref);
      
      return {
        success: true,
        url: downloadURL,
        path: snapshot.ref.fullPath
      };
    } catch (error) {
      console.error('Error uploading image:', error);
      return {
        success: false,
        error: error.message
      };
    }
  },

  // Eliminar imagen de Storage
  async deleteProductImage(imagePath) {
    try {
      const imageRef = ref(storage, imagePath);
      await deleteObject(imageRef);
      return { success: true };
    } catch (error) {
      console.error('Error deleting image:', error);
      return { success: false, error: error.message };
    }
  },

  // Obtener todas las imágenes de un producto
  async getProductImages(productId) {
    try {
      const productRef = ref(storage, `products/${productId}`);
      const result = await listAll(productRef);
      
      const urls = await Promise.all(
        result.items.map(async (item) => {
          const url = await getDownloadURL(item);
          return {
            url,
            path: item.fullPath,
            name: item.name
          };
        })
      );
      
      return urls;
    } catch (error) {
      console.error('Error getting product images:', error);
      return [];
    }
  },

  // Validar archivo
  validateFile(file) {
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
    const maxSize = 5 * 1024 * 1024; // 5MB

    if (!validTypes.includes(file.type)) {
      return {
        valid: false,
        error: 'Solo se permiten imágenes JPG, PNG, WEBP o GIF'
      };
    }

    if (file.size > maxSize) {
      return {
        valid: false,
        error: 'La imagen no debe superar los 5MB'
      };
    }

    return { valid: true };
  }
};

export default storageService;