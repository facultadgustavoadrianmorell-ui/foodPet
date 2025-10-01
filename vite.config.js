import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  
  // Configuración del servidor de desarrollo
  server: {
    port: 3000,
    open: true, // Abrir navegador automáticamente
    cors: true,
    // Hot Module Replacement optimizado
    hmr: {
      overlay: false // Desactiva el overlay de errores para mejor rendimiento
    }
  },
  
  // Preview configuration
  preview: {
    port: 4173
  },
  
  // Build optimizado
  build: {
    // Minificación
    minify: 'esbuild',
    target: 'esnext',
    
    // Chunk splitting optimizado
    rollupOptions: {
      output: {
        manualChunks: {
          // Vendor chunks
          'react-vendor': ['react', 'react-dom'],
          'ui-vendor': ['lucide-react', 'framer-motion'],
          'state-vendor': ['zustand'],
          // Chunks por funcionalidad
          'utils': ['./src/utils/**'],
          'components': ['./src/components/**'],
          'stores': ['./src/store/**']
        },
        // Nombres de chunks más legibles
        chunkFileNames: 'assets/js/[name]-[hash].js',
        entryFileNames: 'assets/js/[name]-[hash].js',
        assetFileNames: 'assets/[ext]/[name]-[hash].[ext]'
      }
    },
    
    // Límites de tamaño
    chunkSizeWarningLimit: 800,
    
    // Eliminar console.log en producción
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true
      }
    },
    
    // Análisis de bundle (opcional)
    sourcemap: false // Cambiar a true solo para debugging
  },
  
  // Optimización de dependencias
  optimizeDeps: {
    include: [
      'react', 
      'react-dom', 
      'react-router-dom',
      'lucide-react',
      'framer-motion',
      'zustand'
    ],
    // Excluir dependencias pesadas del pre-bundle
    exclude: []
  },
  
  // Resolución de imports
  resolve: {
    alias: {
      '@': '/src',
      '@components': '/src/components',
      '@pages': '/src/pages',
      '@store': '/src/store',
      '@utils': '/src/utils',
      '@assets': '/src/assets'
    }
  },
  
  // Variables de entorno
  define: {
    'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV)
  }
})