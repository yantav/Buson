import React, { useState, useEffect } from 'react';
import { Search, RefreshCw, Clock, MapPin, Gauge } from 'lucide-react';
import { useBusData } from '@/hooks/useBusData';
import type { BusWithDistance } from '@/types/bus';

export const BusMonitor: React.FC = () => {
  const [selectedLine, setSelectedLine] = useState('');
  const [userLocation, setUserLocation] = useState({ lat: -22.9068, lng: -43.1729 });
  const { buses, lines, loading, fetchBuses, getBusesWithDistance } = useBusData();
  const [busesWithDistance, setBusesWithDistance] = useState<BusWithDistance[]>([]);

  useEffect(() => {
    if (selectedLine) {
      fetchBuses(selectedLine);
    }
  }, [selectedLine, fetchBuses]);

  useEffect(() => {
    if (buses.length > 0) {
      const busesWithDist = getBusesWithDistance(userLocation.lat, userLocation.lng);
      setBusesWithDistance(busesWithDist.sort((a, b) => a.tempoEstimadoMinutos - b.tempoEstimadoMinutos));
    }
  }, [buses, userLocation, getBusesWithDistance]);

  const formatDistance = (meters: number): string => {
    if (meters < 1000) {
      return `${Math.round(meters)}m`;
    }
    return `${(meters / 1000).toFixed(1)}km`;
  };

  const getTimeColor = (minutes: number): string => {
    if (minutes <= 5) return 'text-red-600 bg-red-50';
    if (minutes <= 10) return 'text-orange-600 bg-orange-50';
    if (minutes <= 20) return 'text-yellow-600 bg-yellow-50';
    return 'text-green-600 bg-green-50';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Monitorar Linha</h1>
        <p className="text-gray-600 mt-1">Acompanhe ônibus em tempo real</p>
      </div>

      <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Selecionar Linha
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <select
                value={selectedLine}
                onChange={(e) => setSelectedLine(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Escolha uma linha...</option>
                {lines.map((line) => (
                  <option key={line.codigo} value={line.codigo}>
                    {line.nome}
                  </option>
                ))}
              </select>
            </div>
          </div>
          
          <div className="flex items-end">
            <button
              onClick={() => selectedLine && fetchBuses(selectedLine)}
              disabled={!selectedLine || loading}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2 transition-colors duration-200"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              <span>Atualizar</span>
            </button>
          </div>
        </div>

        {loading && (
          <div className="flex items-center justify-center py-8">
            <RefreshCw className="w-6 h-6 animate-spin text-blue-600" />
            <span className="ml-2 text-gray-600">Carregando dados...</span>
          </div>
        )}

        {!loading && selectedLine && busesWithDistance.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-800">
                Linha {selectedLine} - {busesWithDistance.length} ônibus ativos
              </h3>
              <span className="text-sm text-gray-500">
                Atualizado: {new Date().toLocaleTimeString('pt-BR')}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Ônibus</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Sentido</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Velocidade</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Distância</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Tempo Estimado</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {busesWithDistance.map((bus) => (
                    <tr key={bus.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors duration-150">
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-2">
                          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                          <span className="font-medium text-gray-800">{bus.ordem}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-gray-600">{bus.sentido || 'N/A'}</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-1">
                          <Gauge className="w-4 h-4 text-gray-400" />
                          <span className="text-gray-800">{bus.velocidade} km/h</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-1">
                          <MapPin className="w-4 h-4 text-gray-400" />
                          <span className="text-gray-800">{formatDistance(bus.distanciaMetros)}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-1">
                          <Clock className="w-4 h-4 text-gray-400" />
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTimeColor(bus.tempoEstimadoMinutos)}`}>
                            {bus.tempoEstimadoMinutos} min
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">
                          Ativo
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {!loading && selectedLine && busesWithDistance.length === 0 && (
          <div className="text-center py-8">
            <div className="text-gray-400 mb-2">
              <Search className="w-12 h-12 mx-auto" />
            </div>
            <p className="text-gray-600">Nenhum ônibus encontrado para a linha selecionada</p>
            <p className="text-sm text-gray-500 mt-1">Tente atualizar os dados</p>
          </div>
        )}

        {!selectedLine && (
          <div className="text-center py-8">
            <div className="text-gray-400 mb-2">
              <Bus className="w-12 h-12 mx-auto" />
            </div>
            <p className="text-gray-600">Selecione uma linha para começar o monitoramento</p>
          </div>
        )}
      </div>
    </div>
  );
};