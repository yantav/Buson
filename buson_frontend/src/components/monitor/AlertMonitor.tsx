import React, { useState, useEffect, useCallback } from 'react';
import { Search, RefreshCw, Clock, Gauge, Bus as BusIcon, Loader2 } from 'lucide-react';
import { useAuth } from '@/hooks/auth'
import { fetchUserAlerts } from '@/hooks/alerts';
import { fetchBusPositions, calculateBusEta } from '@/hooks/buses';
import type { BusMonitorPosition, BusAlert } from '@/types/busType';
import { AxiosError } from 'axios';

export const AlertMonitor: React.FC = () => {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [alerts, setAlerts] = useState<BusAlert[]>([]);
  const [selectedAlertId, setSelectedAlertId] = useState('');
  const [busesEta, setBusesEta] = useState<BusMonitorPosition[]>([]);

  const [loadingAlerts, setLoadingAlerts] = useState(true);
  const [loadingPositionsEta, setLoadingPositionsEta] = useState(true);
  const [error, setError] = useState<string | null>(null);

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

  // Encontra o alerta selecionado no array de alertas
  const selectedAlert = alerts.find(alert => alert.id.toString() === selectedAlertId);

  useEffect(() => {
    const getAlerts = async () => {
      if (!isAuthenticated && !authLoading) {
        setLoadingAlerts(false);
        setAlerts([]); // Limpa alertas se não houver usuário
        return;
      }
      if (authLoading) return;

      try {
        setLoadingAlerts(true);
        const userAlerts = await fetchUserAlerts();
        setAlerts(userAlerts);
        // Seleciona o primeiro alerta automaticamente se houver
        if (userAlerts.length > 0) {
          setSelectedAlertId(userAlerts[0].id.toString());
        }
      } catch (err: any) {
        console.error("Erro ao buscar alertas:", err);
        setError(parseFastAPIError(err));
        setAlerts([]); // Limpa alertas em caso de erro
      } finally {
        setLoadingAlerts(false);
      }
    };
    getAlerts();
  }, [isAuthenticated, authLoading]);


  // Efeito para carregar as posições do ônibus
  const getBusData = useCallback(async (alert:BusAlert) => {
    setError(null);
    setLoadingPositionsEta(true);

    try {
      const positions = await fetchBusPositions(alert.line);

      const etaPromises = positions.map(async (bus) => {
        try {
          const eta = await calculateBusEta(
            bus.latitude,
            bus.longitude,
            alert.stop_latitude,
            alert.stop_longitude,
            alert.line
          );
          return { ...bus, arrival_time: eta === null ? undefined : eta};
        } catch (etaErr) {
          console.warn(`Não foi possível calcular ETA para o ônibus ${bus.order}:`, etaErr);
          return { ...bus, arrival_time: undefined }; // Retorna undefined se ETA falhar
        }
      });

      const results = await Promise.all(etaPromises);
      setBusesEta(results);

    } catch (err: any) {
      console.error("Erro ao buscar posições ou calcular ETA:", err);
      setError(parseFastAPIError(err));
      setBusesEta([]);
    } finally {
      setLoadingPositionsEta(false);
    }
  }, [isAuthenticated, authLoading]);
  
  // Efeito para buscar posições quando a linha selecionada muda
  useEffect(() => {
    // Limpa os dados antigos e inicia a busca apenas se um alerta válido for selecionado
    if (selectedAlert && isAuthenticated) {
      getBusData(selectedAlert);
    } else {
      setBusesEta([]);
    }
  }, [selectedAlert, isAuthenticated, getBusData]);

  // Função para determinar a cor do tempo estimado
  const getTimeColor = (minutes?: number): string => {
    if (minutes === undefined || minutes === null) return 'bg-gray-200 text-gray-800';
    if (minutes <= 5) return 'bg-green-100 text-green-800';
    if (minutes <= 10) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  const isLoading = authLoading || loadingAlerts || loadingPositionsEta;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Monitorar Alerta</h1>
        <p className="text-gray-600 mt-1">Acompanhe ônibus em tempo real e tempo estimado de chegada para um alerta específico.</p>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">
          <strong className="font-bold">Erro!</strong>
          <span className="block sm:inline"> {error}</span>
        </div>
      )}

      <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1">
            <label htmlFor="alert-select" className="block text-sm font-medium text-gray-700 mb-2">
              Selecionar Alerta
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <select
                id="alert-select"
                value={selectedAlertId}
                onChange={(e) => setSelectedAlertId(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                disabled={loadingAlerts}
              >
                <option value="">Escolha um alerta...</option>
                {alerts.map((alert) => (
                  <option key={alert.id} value={alert.id}>
                    {alert.line} - {alert.stop_name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          
          <div className="flex items-end">
            <button
              onClick={() => selectedAlert}
              disabled={!selectedAlert || isLoading}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2 transition-colors duration-200"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              <span>Atualizar</span>
            </button>
          </div>
        </div>

        {isLoading && (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
            <span className="ml-2 text-gray-600">Carregando dados...</span>
          </div>
        )}

        {!isLoading && selectedAlert && busesEta.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-800">
                Linha {selectedAlert.line} - {busesEta.length} ônibus ativos
              </h3>
              <span className="text-sm text-gray-500">
                Atualizado: {new Date().toLocaleTimeString('pt-BR')}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] bg-white border border-gray-200 rounded-lg">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50">
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Ônibus (Order)</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Velocidade</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Latitude</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Longitude</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">
                      Estimativa de chegada para {selectedAlert.stop_name}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {busesEta.map((bus) => (
                    <tr key={bus.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors duration-150">
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-2">
                          <BusIcon className="w-4 h-4 text-blue-500" />
                          <span className="font-medium text-gray-800">{bus.order}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-1">
                          <Gauge className="w-4 h-4 text-gray-400" />
                          <span className="text-gray-800">{bus.speed} km/h</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-gray-800">{bus.latitude.toFixed(5)}</td>
                      <td className="py-3 px-4 text-gray-800">{bus.longitude.toFixed(5)}</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-1">
                          <Clock className="w-4 h-4 text-gray-400" />
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTimeColor(bus.arrival_time)}`}>
                            {bus.arrival_time !== undefined && bus.arrival_time !== null ? `${bus.arrival_time} min` : 'Calculando...'}
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {!isLoading && selectedAlert && busesEta.length === 0 && (
          <div className="text-center py-8">
            <div className="text-gray-400 mb-2">
              <BusIcon className="w-12 h-12 mx-auto" />
            </div>
            <p className="text-gray-600">Nenhum ônibus encontrado para a linha {selectedAlert.line} do alerta.</p>
            <p className="text-sm text-gray-500 mt-1">Tente atualizar os dados ou selecione outro alerta.</p>
          </div>
        )}

        {!isLoading && !selectedAlert && (
          <div className="text-center py-8">
            <div className="text-gray-400 mb-2">
              <BusIcon className="w-12 h-12 mx-auto" />
            </div>
            <p className="text-gray-600">Selecione um alerta para começar o monitoramento.</p>
            {alerts.length === 0 && (
              <p className="text-sm text-gray-500 mt-1">Nenhum alerta encontrado. Cadastre um novo para começar.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
