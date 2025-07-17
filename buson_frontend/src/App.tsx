import { useState } from 'react';
import { Sidebar } from './components/layout/Sidebar';
import { Dashboard } from './components/dashboard/Dashboard';
import { BusMonitor } from './components/monitor/BusMonitor';
import { AlertManager } from './components/alerts/AlertManager';
import { BusMap } from './components/map/BusMap';

function App() {
  const [currentView, setCurrentView] = useState('dashboard');

  const renderCurrentView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard />;
      case 'monitor':
        return <BusMonitor />;
      case 'alerts':
        return <AlertManager />;
      case 'map':
        return <BusMap />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar currentView={currentView} onViewChange={setCurrentView} />
      
      <div className="ml-64 p-6">
        <div className="max-w-7xl mx-auto">
          {renderCurrentView()}
        </div>
      </div>
    </div>
  );
}

export default App;