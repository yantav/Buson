import React from 'react';
import { Bus, MapPin, Bell, TrendingUp } from 'lucide-react';

export const Dashboard: React.FC = () => {
  const stats = [
    {
      title: 'Linhas Monitoradas',
      value: '3',
      icon: Bus,
      color: 'blue',
      change: '+2 esta semana'
    },
    {
      title: 'Alertas Ativos',
      value: '5',
      icon: Bell,
      color: 'orange',
      change: '2 disparados hoje'
    },
    {
      title: 'Ônibus Ativos',
      value: '127',
      icon: MapPin,
      color: 'green',
      change: 'Tempo real'
    },
    {
      title: 'Precisão Média',
      value: '94%',
      icon: TrendingUp,
      color: 'purple',
      change: '+3% este mês'
    }
  ];

  const recentAlerts = [
    {
      id: 1,
      linha: '474',
      tipo: 'Proximidade',
      tempo: '5 min atrás',
      status: 'entregue'
    },
    {
      id: 2,
      linha: '415',
      tipo: 'Atraso',
      tempo: '12 min atrás',
      status: 'entregue'
    },
    {
      id: 3,
      linha: '125',
      tipo: 'Proximidade',
      tempo: '25 min atrás',
      status: 'entregue'
    }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
        <p className="text-gray-600 mt-1">Visão geral do sistema de monitoramento</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          const colorClasses = {
            blue: 'bg-blue-500',
            orange: 'bg-orange-500',
            green: 'bg-green-500',
            purple: 'bg-purple-500'
          };

          return (
            <div key={index} className="bg-white rounded-lg p-6 shadow-sm border border-gray-200 hover:shadow-md transition-shadow duration-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-800 mt-2">{stat.value}</p>
                </div>
                <div className={`p-3 rounded-lg ${colorClasses[stat.color as keyof typeof colorClasses]}`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
              <p className="text-xs text-gray-500 mt-4">{stat.change}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Alertas Recentes</h2>
          <div className="space-y-3">
            {recentAlerts.map((alert) => (
              <div key={alert.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <div>
                    <p className="font-medium text-gray-800">Linha {alert.linha}</p>
                    <p className="text-sm text-gray-600">{alert.tipo}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-500">{alert.tempo}</p>
                  <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                    {alert.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Atividade do Sistema</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Últimas 24h</span>
              <span className="font-semibold text-gray-800">1,247 atualizações</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Alertas enviados</span>
              <span className="font-semibold text-gray-800">23 e-mails</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Linhas ativas</span>
              <span className="font-semibold text-gray-800">8 de 15</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Status API</span>
              <span className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-green-600 font-medium">Online</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};