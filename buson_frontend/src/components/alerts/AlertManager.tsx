import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Bell, Trash2, MapPin, Clock, XCircle, Loader2 } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { useAuth } from '@/hooks/auth';
import { fetchBusStops, fetchBusLines } from '@/hooks/buses';
import { fetchUserAlerts, createBusAlert, deleteBusAlert } from '@/hooks/alerts';
import type { BusAlert,BusLine, BusStop, BusAlertCreatePayload } from '@/types/busType';
import { AxiosError } from 'axios';

const markerStyle = `
  .simple-circle-marker {
    background-color: #3388ff;
    border: 2px solid white;
    border-radius: 50%;
    width: 12px !important;
    height: 12px !important;
    box-shadow: 0 0 5px rgba(0,0,0,0.4);
    display: flex;
    justify-content: center;
    align-items: center;
  }
`;

// Ícone customizado para os marcadores do Leaflet
const circleMarkerIcon = L.divIcon({
  className: 'simple-circle-marker',
  html: '',
  iconSize: [12, 12],
  iconAnchor: [6, 6]
});


export const AlertManager: React.FC = () => {
  const { user, isAuthenticated, loading: authLoading } = useAuth(); // Pega o usuário do contexto
  const [alerts, setAlerts] = useState<BusAlert[]>([]);
  const [busLines, setBusLines] = useState<BusLine[]>([]);
  const [busStops, setBusStops] = useState<BusStop[]>([]);
  const [selectedStop, setSelectedStop] = useState<BusStop | null>(null);

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    line: '',
    stopName: '',
    startTime: '',
    endTime: '',
  });

  const [loadingAlerts, setLoadingAlerts] = useState(true); // Carregamento inicial dos alertas
  const [loadingData, setLoadingData] = useState(true); // Carregamento de linhas e paradas
  const [creatingAlert, setCreatingAlert] = useState(false); // Estado para criação de alerta
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Função auxiliar para parsear erros do FastAPI (especialmente 422)
  const parseFastAPIError = (err: any): string => {
    if (err instanceof AxiosError && err.response) {
      const detail = err.response.data?.detail;
      if (Array.isArray(detail)) {
        return detail.map((d: any) => `${d.loc.join('.')} - ${d.msg}`).join('; ');
      } else if (typeof detail === 'string') {
        return detail;
      }
    }
    return err.message || 'Ocorreu um erro desconhecido.';
  };

  // Efeito para carregar as linhas de ônibus e paradas
  useEffect(() => {
    const loadAllData = async () => {
      try {
        setLoadingData(true);
        const lines = await fetchBusLines();
        setBusLines(lines);

        const stops = await fetchBusStops(); 
        setBusStops(stops);
      } catch (err) {
        console.error("Erro ao carregar dados estáticos:", err);
        setError("Não foi possível carregar as linhas ou paradas de ônibus.");
      } finally {
        setLoadingData(false);
      }
    };
    loadAllData();
  }, []);

  // Efeito para carregar os alertas do usuário
  useEffect(() => {
    const getAlerts = async () => {
      if (!isAuthenticated && !authLoading) { // Se não autenticado e auth já carregou
        setLoadingAlerts(false);
        setAlerts([]); // Limpa alertas se não houver usuário
        return;
      }
      if (authLoading) return; // Espera a autenticação carregar

      try {
        setLoadingAlerts(true);
        const userAlerts = await fetchUserAlerts();
        setAlerts(userAlerts);
      } catch (err: any) {
        console.error("Erro ao buscar alertas:", err);
        setError(parseFastAPIError(err));
        setAlerts([]); // Limpa alertas em caso de erro
      } finally {
        setLoadingAlerts(false);
      }
    };
    getAlerts();
  }, [isAuthenticated, authLoading]); // Depende do estado de autenticação

  // Lidar com seleção de parada no mapa
  const handleMapStopSelect = useCallback((stop: BusStop) => {
    setSelectedStop(stop);
    setFormData(prev => ({
      ...prev,
      stopName: stop.stop_name,
      // Latitude e Longitude serão pegas diretamente de selectedStop na submissão
    }));
    setSuccess(`Parada selecionada: ${stop.stop_name}`);
    setError(null); // Limpa erros anteriores
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!user?.id) {
      setError("Usuário não autenticado. Faça login para criar alertas.");
      return;
    }
    if (!selectedStop) {
      setError("Por favor, selecione uma parada no mapa.");
      return;
    }

    setCreatingAlert(true);
    try {
      const newAlertPayload: BusAlertCreatePayload = {
        line: formData.line,
        stop_name: formData.stopName,
        stop_latitude: selectedStop.stop_latitude,
        stop_longitude: selectedStop.stop_longitude,
        start_time: formData.startTime,
        end_time: formData.endTime,
      };

      const createdAlert = await createBusAlert(newAlertPayload);
      setAlerts(prevAlerts => [...prevAlerts, createdAlert]);
      setSuccess("Alerta criado com sucesso!");
      
      // Resetar formulário
      setFormData({ line: '', stopName: '', startTime: '', endTime: '' });
      setSelectedStop(null);
      setShowCreateForm(false);
    } catch (err: any) {
      console.error("Erro ao criar alerta:", err);
      setError(parseFastAPIError(err));
    } finally {
      setCreatingAlert(false);
    }
  };

  const handleDeleteAlert = async (id: number) => {
    setError(null);
    setSuccess(null);
    if (!window.confirm("Tem certeza que deseja deletar este alerta?")) {
      return;
    }
    try {
      await deleteBusAlert(id);
      setAlerts(prevAlerts => prevAlerts.filter(alert => alert.id !== id));
      setSuccess("Alerta deletado com sucesso!");
    } catch (err: any) {
      console.error("Erro ao deletar alerta:", err);
      setError(parseFastAPIError(err));
    }
  };

  if (authLoading || loadingData || loadingAlerts) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-100px)]">
        <Loader2 className="animate-spin w-8 h-8 text-blue-500" />
        <p className="ml-2 text-gray-600">Carregando dados...</p>
      </div>
    );
  }

  if (error && alerts.length === 0) { // Exibe erro se não há alertas e houve erro no carregamento inicial
    return (
      <div className="text-center py-12">
        <XCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-800 mb-2">Erro ao carregar alertas</h3>
        <p className="text-red-600 mb-4">{error}</p>
        <button
          onClick={() => window.location.reload()} // Tentar recarregar a página
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
        >
          Tentar Novamente
        </button>
      </div>
    );
  }

  return (
    <div>
      <style>{markerStyle}</style>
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

        {success && (
          <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded relative mb-6" role="alert">
            <strong className="font-bold">Sucesso!</strong>
            <span className="block sm:inline"> {success}</span>
            <button onClick={() => setSuccess(null)} className="absolute top-0 bottom-0 right-0 px-4 py-3 text-green-700">
              <XCircle className="w-4 h-4" />
            </button>
          </div>
        )}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-6" role="alert">
            <strong className="font-bold">Erro!</strong>
            <span className="block sm:inline"> {error}</span>
            <button onClick={() => setError(null)} className="absolute top-0 bottom-0 right-0 px-4 py-3 text-red-700">
              <XCircle className="w-4 h-4" />
            </button>
          </div>
        )}

        {showCreateForm && (
          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Criar Novo Alerta</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Linha</label>
                  <select
                    value={formData.line}
                    onChange={(e) => setFormData(prev => ({ ...prev, line: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  >
                    <option value="">Selecione uma linha</option>
                    {busLines.map((line,index) => (
                      <option key={index} value={line.line}>
                        {line.line} - {line.bus_destination}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Ponto de Parada Selecionado</label>
                  <input
                    type="text"
                    value={selectedStop ? selectedStop.stop_name : 'Nenhum ponto selecionado'}
                    readOnly
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600 cursor-not-allowed"
                  />
                </div>
              </div>

              <div className="h-96 w-full rounded-lg overflow-hidden border border-gray-300 shadow-inner">
                <MapContainer 
                  center={[-22.9068, -43.1729]} // Centro do Rio de Janeiro
                  zoom={13} 
                  scrollWheelZoom={true}
                  className="h-full w-full"
                >
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />

                  {busStops.map((stop, index) => (
                    <Marker 
                      key={stop.stop_name || index} 
                      position={[stop.stop_latitude, stop.stop_longitude]}
                      icon={circleMarkerIcon}
                      eventHandlers={{
                        click: () => handleMapStopSelect(stop),
                      }}
                    >
                      <Popup>
                        <strong className="text-blue-700">{stop.stop_name}</strong>
                        <br />
                        <button 
                          onClick={() => handleMapStopSelect(stop)}
                          className="mt-2 px-3 py-1 bg-blue-500 text-white rounded-md text-xs hover:bg-blue-600 transition-colors"
                        >
                          Selecionar Ponto
                        </button>
                      </Popup>
                    </Marker>
                  ))}
                </MapContainer>
              </div>
              {selectedStop && (
                <div className="bg-blue-50 border border-blue-200 text-blue-700 px-4 py-3 rounded relative" role="alert">
                  <strong className="font-bold">Ponto Selecionado:</strong>
                  <span className="block sm:inline"> {selectedStop.stop_name} (Lat: {selectedStop.stop_latitude.toFixed(4)}, Lon: {selectedStop.stop_longitude.toFixed(4)})</span>
                  <button onClick={() => setSelectedStop(null)} className="absolute top-0 bottom-0 right-0 px-4 py-3 text-blue-700">
                    <XCircle className="w-4 h-4" />
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4"> {/* Alterado para 2 colunas, pois email foi removido */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Hora Início</label>
                  <input
                    type="time"
                    value={formData.startTime}
                    onChange={(e) => setFormData(prev => ({ ...prev, startTime: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Hora Fim</label>
                  <input
                    type="time"
                    value={formData.endTime}
                    onChange={(e) => setFormData(prev => ({ ...prev, endTime: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
              </div>
              
              <div className="flex space-x-3">
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={creatingAlert || !selectedStop || !formData.line || !formData.startTime || !formData.endTime}
                >
                  {creatingAlert ? <Loader2 className="animate-spin w-4 h-4 mr-2" /> : <Plus className="w-4 h-4 mr-2" />}
                  <span>{creatingAlert ? 'Criando...' : 'Criar Alerta'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateForm(false);
                    setFormData({ line: '', stopName: '', startTime: '', endTime: '' });
                    setSelectedStop(null);
                    setError(null);
                    setSuccess(null);
                  }}
                  className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors duration-200"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="space-y-4">
          {alerts.length > 0 ? (
            alerts.map((alert) => (
              <div key={alert.id} className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <span className="text-lg font-semibold text-gray-800">Linha {alert.line}</span>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600"> {/* Alterado para 2 colunas */}
                      <div className="flex items-center space-x-2">
                        <MapPin className="w-4 h-4" />
                        <span>{alert.stop_name}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Clock className="w-4 h-4" />
                        <span>{alert.start_time.substring(0, 5)} - {alert.end_time.substring(0, 5)}</span> {/* Formata para HH:MM */}
                      </div>
                      {/* Removido o campo de e-mail */}
                    </div>
                    <p className="text-xs text-gray-500 mt-2">Criado em: {new Date(alert.created_at).toLocaleDateString()} às {new Date(alert.created_at).toLocaleTimeString()}</p>
                  </div>
                  
                  <div className="flex items-center space-x-2 ml-4">
                    <button
                      onClick={() => handleDeleteAlert(alert.id)}
                      className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-200"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          ) : (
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
      </div>
    </div>
  );
};
