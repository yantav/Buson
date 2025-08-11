import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './hooks/auth';
import { LandingPage } from './components/LandingPage/LandingPage'; 
import Login from '@/components/auth/Login'; 
import Register from '@/components/auth/Register'; 
import { ProtectedRoute } from './components/auth/ProtectedRoutes'; 
import AuthenticatedAppLayout from './components/layout/AuthLayout';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider> {/* Envolve toda a aplicação com o provedor de autenticação */}
        <Routes>
          {/* Rotas públicas */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Rotas protegidas: tudo dentro de AuthenticatedAppLayout */}
          {/* O asterisco (*) permite que qualquer sub-rota dentro de /app/ seja protegida */}
          <Route path="/app/*" element={
            <ProtectedRoute>
              <AuthenticatedAppLayout />
            </ProtectedRoute>
          } />

          {/* Redireciona a raiz para /app/dashboard se o usuário estiver autenticado */}
          <Route
            path="/app/dashboard" // Rota direta para o dashboard (para navegação)
            element={
              <ProtectedRoute>
                <AuthenticatedAppLayout />
              </ProtectedRoute>
            }
          />
          <Route path="/app/monitor" element={<ProtectedRoute><AuthenticatedAppLayout /></ProtectedRoute>} />
          <Route path="/app/alerts" element={<ProtectedRoute><AuthenticatedAppLayout /></ProtectedRoute>} />
          <Route path="/app/map" element={<ProtectedRoute><AuthenticatedAppLayout /></ProtectedRoute>} />

          {/* Redirecionamento para o dashboard após login, se o usuário tentar ir para a raiz */}
          <Route path="*" element={<CheckAuthAndRedirect />} /> {/* Lida com rotas não encontradas ou redireciona */}
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

// Componente auxiliar para verificar autenticação e redirecionar
const CheckAuthAndRedirect: React.FC = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100">
        <p className="text-gray-700">Verificando...</p>
      </div>
    );
  }

  // Se autenticado, redireciona para o dashboard, senão para a landing page
  return isAuthenticated ? <Navigate to="/app/dashboard" replace /> : <Navigate to="/" replace />;
};

export default App;