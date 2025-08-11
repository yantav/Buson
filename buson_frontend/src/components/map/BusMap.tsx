import React, { useEffect, useState, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { Icon } from 'leaflet';
import { fetchBusPositions, fetchBusLines } from '@/hooks/buses';
import type { BusPosition, BusLine } from '@/types/busType';
import { Layers, RefreshCw, Loader2 } from 'lucide-react';
import { AxiosError } from 'axios';

// Fix for default markers in react-leaflet
delete (Icon.Default.prototype as any)._getIconUrl;
Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const busIcon = new Icon({
  iconUrl: 'data:image/svg+xml;base64,' + btoa(`
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M8 6v6"/>
      <path d="M15 6v6"/>
      <path d="M2 12h19.6"/>
      <path d="M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2 0-.4-.1-.8-.2-1.2L21 10H3l-.8 2.8c-.1.4-.2.8-.2 1.2 0 .4.1.8.2 1.2L3 18h3"/>
      <circle cx="7" cy="18" r="2"/>
      <circle cx="17" cy="18" r="2"/>
    </svg>
  `),
  iconSize: [24, 24],
  iconAnchor: [12, 12],
  popupAnchor: [0, -12]
});

const MapUpdater: React.FC<{ buses: BusPosition[] }> = ({ buses }) => {
  const map = useMap();
  
  useEffect(() => {
    if (buses.length > 0) {
      const validBounds = buses
        .filter(bus => typeof bus.latitude === 'number' && typeof bus.longitude === 'number' && !isNaN(bus.latitude) && !isNaN(bus.longitude))
        .map(bus => [bus.latitude, bus.longitude] as [number, number]);

      if (validBounds.length > 0) {
        map.fitBounds(validBounds, { padding: [20, 20] });
      }
    }
  }, [buses, map]);
  
  return null;
};

export const BusMap: React.FC = () => {
  const [busPositions, setBusPositions] = useState<BusPosition[]>([]);
  const [busLines, setBusLines] = useState<BusLine[]>([]);
  const [selectedLine, setSelectedLine] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const rioCenter: [number, number] = [-22.9068, -43.1729];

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

  // Efeito para carregar todas as linhas de ônibus ao montar
  useEffect(() => {
    const loadLines = async () => {
      try {
        const lines = await fetchBusLines();
        setBusLines(lines);
      } catch (err: any) {
        console.error("Erro ao carregar linhas:", err);
        setError(parseFastAPIError(err));
      }
    };
    loadLines();
  }, []);

  // Função para buscar as posições dos ônibus
  const getPositions = useCallback(async (line?: string) => {
    if (!line) {
      setBusPositions([]); // Limpa as posições se não houver linha selecionada
      return;
    }
    
    setLoading(true);
    setError(null);
    try {
      const positions = await fetchBusPositions(line);
      setBusPositions(positions);
    } catch (err: any) {
      console.error("Erro ao buscar posições dos ônibus:", err);
      setError(parseFastAPIError(err));
      setBusPositions([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Efeito para buscar posições quando a linha selecionada muda ou no carregamento inicial
  useEffect(() => {
    getPositions(selectedLine);
  }, [selectedLine, getPositions]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Mapa Geral</h1>
        <p className="text-gray-600 mt-1">Visualize todos os ônibus em tempo real</p>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">
          <strong className="font-bold">Erro!</strong>
          <span className="block sm:inline"> {error}</span>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-200">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Layers className="w-5 h-5 text-gray-500" />
                <select
                  value={selectedLine}
                  onChange={(e) => setSelectedLine(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  disabled={loading}
                >
                  <option value="">Selecione uma linha...</option>
                  {busLines.map((line) => (
                    <option key={line.line} value={line.line}>
                      {line.line} - {line.bus_destination}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="text-sm text-gray-600">
                {selectedLine ? `${busPositions.length} ônibus da linha ${selectedLine}` : 'Selecione uma linha para ver os ônibus'}
              </div>
            </div>
            
            <button
              onClick={() => getPositions(selectedLine)} // Chama getPositions com a linha selecionada
              disabled={loading || !selectedLine} // Desabilita se não houver linha selecionada
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center space-x-2 transition-colors duration-200"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              <span>Atualizar</span>
            </button>
          </div>
        </div>

        <div className="h-96 relative">
          {loading && (
            <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-75 z-10">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
              <span className="ml-2 text-gray-600">Carregando ônibus...</span>
            </div>
          )}
          <MapContainer
            center={rioCenter}
            zoom={12}
            style={{ height: '100%', width: '100%' }}
            className="z-0"
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            
            {busPositions.map((bus) => (
              // Adiciona verificação para garantir que latitude e longitude são números válidos
              (typeof bus.latitude === 'number' && typeof bus.longitude === 'number' &&
               !isNaN(bus.latitude) && !isNaN(bus.longitude)) ? (
                <Marker
                  key={bus.order} // bus.order como chave para não repedir o ônibus
                  position={[bus.latitude, bus.longitude]}
                  icon={busIcon}
                >
                  <Popup>
                    <div className="text-sm">
                      <div className="font-semibold text-gray-800 mb-1">
                        Linha {bus.line} - {bus.order}
                      </div>
                      <div className="space-y-1 text-gray-600">
                        <div>Velocidade: {bus.speed} km/h</div>
                        <div className="text-xs text-gray-500">
                          Atualizado: {new Date(bus.date_time).toLocaleTimeString('pt-BR')}
                        </div>
                      </div>
                    </div>
                  </Popup>
                </Marker>
              ) : null
            ))}
            
            <MapUpdater buses={busPositions} />
          </MapContainer>
        </div>
      </div>
      
      {busPositions.length === 0 && !loading && selectedLine && (
        <div className="bg-white rounded-lg p-8 text-center shadow-sm border border-gray-200">
          <div className="text-gray-400 mb-2">
            <Layers className="w-12 h-12 mx-auto" />
          </div>
          <p className="text-gray-600">Nenhum ônibus encontrado para a linha selecionada.</p>
          <p className="text-sm text-gray-500 mt-1">Tente atualizar os dados.</p>
        </div>
      )}

      {busPositions.length === 0 && !loading && !selectedLine && (
        <div className="bg-white rounded-lg p-8 text-center shadow-sm border border-gray-200">
          <div className="text-gray-400 mb-2">
            <Layers className="w-12 h-12 mx-auto" />
          </div>
          <p className="text-gray-600">Selecione uma linha para visualizar os ônibus no mapa.</p>
        </div>
      )}
    </div>
  );
};
