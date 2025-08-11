import React from 'react';
import { LogOut, LayoutDashboard, Bus, Bell, Map, User } from 'lucide-react'; 

interface SidebarProps {
  currentView: string;
  onViewChange: (view: string) => void;
  onLogout: () => void;
  user: { id: string; email: string } | null;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentView, onViewChange, onLogout, user }) => {
  return (
    <div className="fixed top-0 left-0 h-screen w-64 bg-gray-800 text-white p-6 flex flex-col shadow-lg">
      <div className="text-2xl font-bold mb-8 text-orange-300">BUSON TRACKER</div>
      
      {user && (
        <div className="mb-8 text-center">
          <p className="text-lg font-semibold">Olá, {user.email}!</p>
        </div>
      )}

      <nav className="flex-1 space-y-2">
        <button
          onClick={() => onViewChange('dashboard')}
          className={`w-full flex items-center p-3 rounded-lg text-left transition-colors duration-200 ${
            currentView === 'dashboard' ? 'bg-gray-700 text-blue-300' : 'hover:bg-gray-700 text-gray-300'
          }`}
        >
          <LayoutDashboard className="w-5 h-5 mr-3" /> Dashboard
        </button>
        <button
          onClick={() => onViewChange('monitor')}
          className={`w-full flex items-center p-3 rounded-lg text-left transition-colors duration-200 ${
            currentView === 'monitor' ? 'bg-gray-700 text-blue-300' : 'hover:bg-gray-700 text-gray-300'
          }`}
        >
          <Bus className="w-5 h-5 mr-3" /> Monitorar Linhas
        </button>
        <button
          onClick={() => onViewChange('alerts')}
          className={`w-full flex items-center p-3 rounded-lg text-left transition-colors duration-200 ${
            currentView === 'alerts' ? 'bg-gray-700 text-blue-300' : 'hover:bg-gray-700 text-gray-300'
          }`}
        >
          <Bell className="w-5 h-5 mr-3" /> Meus Alertas
        </button>
        <button
          onClick={() => onViewChange('map')}
          className={`w-full flex items-center p-3 rounded-lg text-left transition-colors duration-200 ${
            currentView === 'map' ? 'bg-gray-700 text-blue-300' : 'hover:bg-gray-700 text-gray-300'
          }`}
        >
          <Map className="w-5 h-5 mr-3" /> Mapa Geral
        </button>
        <button
          onClick={() => onViewChange('useraccount')}
          className={`w-full flex items-center p-3 rounded-lg text-left transition-colors duration-200 ${
            currentView === 'useraccount' ? 'bg-gray-700 text-blue-300' : 'hover:bg-gray-700 text-gray-300'
          }`}
        >
          <User className="w-5 h-5 mr-3" /> Conta Usuário
        </button>
      </nav>

      <div className="mt-auto">
        <button
          onClick={onLogout}
          className="w-full flex items-center p-3 rounded-lg text-left text-red-400 hover:bg-gray-700 transition-colors duration-200"
        >
          <LogOut className="w-5 h-5 mr-3" /> Sair
        </button>
      </div>
    </div>
  );
};
