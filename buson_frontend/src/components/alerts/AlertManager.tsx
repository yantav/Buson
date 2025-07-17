import React, { useState } from 'react';
import { Plus, Bell, Trash2, Edit2, MapPin, Clock } from 'lucide-react';
import type { BusAlert } from '@/types/bus';

export const AlertManager: React.FC = () => {
  const [alerts, setAlerts] = useState<BusAlert[]>([
    {
      id: '1',
      linha: '474',
      pontoLatitude: -22.9068,
      pontoLongitude: -43.1729,
      pontoNome: 'Estação Carioca',
      horaInicio: '07:00',
      horaFim: '09:00',
      email: 'usuario@email.com',
      ativo: true,
      createdAt: new Date().toISOString()
    },
    {
      id: '2',
      linha: '415',
      pontoLatitude: -22.9538,
      pontoLongitude: -43.1759,
      pontoNome: 'Copacabana',
      horaInicio: '17:30',
      horaFim: '19:30',
      email: 'usuario@email.com',
      ativo: false,
      createdAt: new Date().toISOString()
    }
  ]);

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    linha: '',
    pontoNome: '',
    pontoLatitude: '',
    pontoLongitude: '',
    horaInicio: '',
    horaFim: '',
    email: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const newAlert: BusAlert = {
      id: Date.now().toString(),
      linha: formData.linha,
      pontoLatitude: parseFloat(formData.pontoLatitude),
      pontoLongitude: parseFloat(formData.pontoLongitude),
      pontoNome: formData.pontoNome,
      horaInicio: formData.horaInicio,
      horaFim: formData.horaFim,
      email: formData.email,
      ativo: true,
      createdAt: new Date().toISOString()
    };

    setAlerts([...alerts, newAlert]);
    setFormData({
      linha: '',
      pontoNome: '',
      pontoLatitude: '',
      pontoLongitude: '',
      horaInicio: '',
      horaFim: '',
      email: ''
    });
    setShowCreateForm(false);
  };

  const toggleAlert = (id: string) => {
    setAlerts(alerts.map(alert => 
      alert.id === id ? { ...alert, ativo: !alert.ativo } : alert
    ));
  };

  const deleteAlert = (id: string) => {
    setAlerts(alerts.filter(alert => alert.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Meus Alertas</h1>
          <p className="text-gray-600 mt-1">Gerencie seus alertas de proximidade</p>
        </div>
        <button
          onClick={() => setShowCreateForm(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2 transition-colors duration-200"
        >
          <Plus className="w-4 h-4" />
          <span>Novo Alerta</span>
        </button>
      </div>

      {showCreateForm && (
        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Criar Novo Alerta</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Linha</label>
                <input
                  type="text"
                  value={formData.linha}
                  onChange={(e) => setFormData({...formData, linha: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Ex: 474"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nome do Ponto</label>
                <input
                  type="text"
                  value={formData.pontoNome}
                  onChange={(e) => setFormData({...formData, pontoNome: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Ex: Estação Central"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Latitude</label>
                <input
                  type="number"
                  step="any"
                  value={formData.pontoLatitude}
                  onChange={(e) => setFormData({...formData, pontoLatitude: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="-22.9068"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Longitude</label>
                <input
                  type="number"
                  step="any"
                  value={formData.pontoLongitude}
                  onChange={(e) => setFormData({...formData, pontoLongitude: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="-43.1729"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Hora Início</label>
                <input
                  type="time"
                  value={formData.horaInicio}
                  onChange={(e) => setFormData({...formData, horaInicio: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Hora Fim</label>
                <input
                  type="time"
                  value={formData.horaFim}
                  onChange={(e) => setFormData({...formData, horaFim: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">E-mail</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="seu@email.com"
                  required
                />
              </div>
            </div>

            <div className="flex space-x-3">
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
              >
                Criar Alerta
              </button>
              <button
                type="button"
                onClick={() => setShowCreateForm(false)}
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors duration-200"
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="space-y-4">
        {alerts.map((alert) => (
          <div key={alert.id} className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <span className="text-lg font-semibold text-gray-800">Linha {alert.linha}</span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    alert.ativo ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'
                  }`}>
                    {alert.ativo ? 'Ativo' : 'Inativo'}
                  </span>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
                  <div className="flex items-center space-x-2">
                    <MapPin className="w-4 h-4" />
                    <span>{alert.pontoNome}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Clock className="w-4 h-4" />
                    <span>{alert.horaInicio} - {alert.horaFim}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Bell className="w-4 h-4" />
                    <span>{alert.email}</span>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-2 ml-4">
                <button
                  onClick={() => toggleAlert(alert.id)}
                  className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors duration-200 ${
                    alert.ativo 
                      ? 'bg-red-100 text-red-800 hover:bg-red-200' 
                      : 'bg-green-100 text-green-800 hover:bg-green-200'
                  }`}
                >
                  {alert.ativo ? 'Desativar' : 'Ativar'}
                </button>
                <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors duration-200">
                  <Edit2 className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => deleteAlert(alert.id)}
                  className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-200"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {alerts.length === 0 && (
        <div className="text-center py-12">
          <Bell className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-800 mb-2">Nenhum alerta configurado</h3>
          <p className="text-gray-600 mb-4">Crie seu primeiro alerta para receber notificações</p>
          <button
            onClick={() => setShowCreateForm(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
          >
            Criar Primeiro Alerta
          </button>
        </div>
      )}
    </div>
  );
};