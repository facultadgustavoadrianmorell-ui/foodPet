// src/context/AuthContext.jsx
import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Verificar si hay usuario al cargar la app
  useEffect(() => {
    const token = localStorage.getItem('petfood_token');
    const userData = localStorage.getItem('petfood_user');
    
    if (token && userData) {
      setUser(JSON.parse(userData));
    }
    setLoading(false);
  }, []);

  // Login
  const login = async (email, password) => {
    try {
      // Simulación de API call
      const response = await mockLoginAPI(email, password);
      
      if (response.success) {
        const userData = {
          id: response.user.id,
          name: response.user.name,
          email: response.user.email,
          role: response.user.role,
          avatar: response.user.avatar
        };
        
        setUser(userData);
        localStorage.setItem('petfood_token', response.token);
        localStorage.setItem('petfood_user', JSON.stringify(userData));
        
        return { success: true };
      } else {
        return { success: false, error: response.error };
      }
    } catch (error) {
      return { success: false, error: 'Error de conexión' };
    }
  };

  // Register
  const register = async (userData) => {
    try {
      const response = await mockRegisterAPI(userData);
      
      if (response.success) {
        const newUser = {
          id: response.user.id,
          name: response.user.name,
          email: response.user.email,
          role: response.user.role,
          avatar: response.user.avatar
        };
        
        setUser(newUser);
        localStorage.setItem('petfood_token', response.token);
        localStorage.setItem('petfood_user', JSON.stringify(newUser));
        
        return { success: true };
      } else {
        return { success: false, error: response.error };
      }
    } catch (error) {
      return { success: false, error: 'Error de conexión' };
    }
  };

  // Logout
  const logout = () => {
    setUser(null);
    localStorage.removeItem('petfood_token');
    localStorage.removeItem('petfood_user');
  };

  // Check if user is admin
  const isAdmin = () => {
    return user?.role === 'admin';
  };

  const value = {
    user,
    login,
    register,
    logout,
    isAdmin,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// Hook personalizado
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider');
  }
  return context;
}

// Mock API functions
async function mockLoginAPI(email, password) {
  // Simular delay de red
  await new Promise(resolve => setTimeout(resolve, 1000));

  // Usuarios de prueba
  const testUsers = {
    'admin@petfood.com': {
      id: 1,
      name: 'Administrador',
      email: 'admin@petfood.com',
      role: 'admin',
      avatar: 'A'
    },
    'cliente@email.com': {
      id: 2,
      name: 'Juan Pérez',
      email: 'cliente@email.com',
      role: 'customer',
      avatar: 'J'
    }
  };

  if (testUsers[email] && password === '123456') {
    return {
      success: true,
      user: testUsers[email],
      token: 'mock_jwt_token_' + Date.now()
    };
  }

  return {
    success: false,
    error: 'Email o contraseña incorrectos'
  };
}

async function mockRegisterAPI(userData) {
  await new Promise(resolve => setTimeout(resolve, 1000));

  // Validar que el email no exista
  const existingUsers = JSON.parse(localStorage.getItem('petfood_users') || '[]');
  const emailExists = existingUsers.some(user => user.email === userData.email);

  if (emailExists) {
    return {
      success: false,
      error: 'El email ya está registrado'
    };
  }

  const newUser = {
    id: Date.now(),
    name: userData.name,
    email: userData.email,
    role: 'customer',
    avatar: userData.name.charAt(0).toUpperCase()
  };

  // Guardar en "base de datos" local
  existingUsers.push(newUser);
  localStorage.setItem('petfood_users', JSON.stringify(existingUsers));

  return {
    success: true,
    user: newUser,
    token: 'mock_jwt_token_' + Date.now()
  };
}