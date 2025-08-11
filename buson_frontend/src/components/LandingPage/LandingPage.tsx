import React from 'react';
import { Link } from 'react-router-dom'; // Usar Link para navegação interna

export const LandingPage: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-blue-600 to-gray-400 text-white p-4">
      <h1 className="text-5xl font-extrabold mb-6 text-center leading-tight">
        Bem-vindo ao <span className="text-orange-300">Buson Tracker!</span>
      </h1>
      <p className="text-xl text-center max-w-2xl mb-10 opacity-90">
        Monitore ônibus em tempo real, gerencie alertas personalizados e planeje suas viagens com inteligência.
        Sua jornada diária nunca foi tão fácil.
      </p>
      <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
        <Link to="/login" className="px-8 py-3 bg-white text-blue-600 font-bold rounded-full shadow-lg hover:bg-orange-300 transition-colors duration-300 text-center">
          Entrar
        </Link>
        <Link to="/register" className="px-8 py-3 bg-blue-600 text-white font-bold rounded-full shadow-lg hover:bg-blue-400 transition-colors duration-300 text-center">
          Cadastrar
        </Link>
      </div>
      <p className="mt-12 text-lg text-white opacity-80 text-center">
        Simplificando sua mobilidade urbana.
      </p>
    </div>
  );
};