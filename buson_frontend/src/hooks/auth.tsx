import React, { createContext, useState, useContext, useEffect, type ReactNode } from 'react';
import api from '@/hooks/api'
import type { User, AuthContextType, LoginResponse } from '@/types/authType';

export async function loginUser(credentials: { email: string; password: string }): Promise<LoginResponse> {
  const formData = new URLSearchParams();
    formData.append ('username', credentials.email);
    formData.append ('password', credentials.password);

  const response = await api.post<LoginResponse>('/auth/token', formData, {
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded'
    }
  });
  return response.data
}

export async function registerUser(userData: {
  username: string
  email: string
  password: string
}) {
  const response = await api.post('/users/', userData)
  return response.data
}

// Cria o contexto de autenticação
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Hook customizado para consumir o contexto de autenticação
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Provedor de autenticação que envolve a aplicação
export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true); // Começa como true para indicar que a verificação está ocorrendo

  useEffect(() => {
    // Verifica o token no localStorage ao carregar a aplicação
    const token = localStorage.getItem('access_token');
    const storedUserData = localStorage.getItem('user_data');

    if (token && storedUserData) {
      try {
        const userData: User = JSON.parse(storedUserData);
        setUser(userData);
        setIsAuthenticated(true);
      } catch (error) {
        console.error("Erro ao parsear dados do usuário do localStorage:", error);
        // Limpa dados inválidos
        localStorage.removeItem('access_token');
        localStorage.removeItem('user_data');
      }
    }
    setLoading(false); // A verificação inicial terminou
  }, []);

  // Função para fazer login
  const login = (token: string, userData: User) => {
    localStorage.setItem('access_token', token);
    localStorage.setItem('user_data', JSON.stringify(userData));
    setUser(userData);
    setIsAuthenticated(true);
  };

  // Função para fazer logout
  const logout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user_data');
    setUser(null);
    setIsAuthenticated(false);
  };

  // Se ainda estiver carregando (verificando o token inicial), pode exibir um spinner
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100">
        <p className="text-gray-700">Carregando autenticação...</p>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated, loading }}>
      {children}
    </AuthContext.Provider>
  );
};


