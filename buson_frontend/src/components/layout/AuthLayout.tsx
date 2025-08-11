import React, { useState, useEffect } from 'react';
import { Sidebar } from './Sidebar';
import { Dashboard } from '../dashboard/Dashboard';
import { AlertMonitor } from '../monitor/AlertMonitor';
import { AlertManager } from '../alerts/AlertManager'; 
import { BusMap } from '../map/BusMap';
import { UserAccount } from '../useraccount/UserAccount';
import { useAuth } from '@/hooks/auth';
import { useLocation } from 'react-router-dom';

const AuthenticatedAppLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [currentView, setCurrentView] = useState('dashboard'); // Estado para navegação interna da Sidebar

  useEffect(() => {
    const pathSegments = location.pathname.split('/');
    const lastSegment = pathSegments[pathSegments.length - 1];
    
    // Adiciona 'alerts' às views reconhecidas
    if (['dashboard', 'monitor', 'alerts', 'map', 'account'].includes(lastSegment)) {
      setCurrentView(lastSegment);
    } else {
      setCurrentView('dashboard');
    }
  }, [location.pathname]);

  const renderCurrentView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard />;
      case 'monitor':
        return <AlertMonitor />;
      case 'alerts':
        return <AlertManager />;
      case 'map':
        return <BusMap />;
      case 'useraccount':
        return <UserAccount />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-200 flex">
      <Sidebar currentView={currentView} onViewChange={setCurrentView} onLogout={logout} user={user} />
      
      <div className="flex-1 p-6 ml-64"> {/* ml-64 para compensar a largura da sidebar */}
        <div className="max-w-7xl mx-auto">
          {renderCurrentView()}
        </div>
      </div>
    </div>
  );
};

export default AuthenticatedAppLayout;
