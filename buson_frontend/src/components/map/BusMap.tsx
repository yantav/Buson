import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { Icon } from 'leaflet';
import { useBusData } from '@/hooks/useBusData';
import { Layers, RefreshCw } from 'lucide-react';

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

const MapUpdater: React.FC<{ buses: any[] }> = ({ buses }) => {
  const map = useMap();
  
  useEffect(() => {
    if (buses.length > 0) {
      const bounds = buses.map(bus => [bus.latitude, bus.longitude] as [number, number]);
      map.fitBounds(bounds, { padding: [20, 20] });
    }
  }, [buses, map]);

  return null;
};

export const BusMap: React.FC = () => {
  const { buses, lines, loading, fetchBuses } = useBusData();
  const [selectedLine, setSelectedLine] = useState('');

  useEffect(() => {
    fetchBuses();
  }, [fetchBuses]);

  useEffect(() => {
    if (selectedLine) {
      fetchBuses(selectedLine);
    }
  }, [selectedLine, fetchBuses]);

  const rioCenter: [number, number] = [-22.9068, -43.1729];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Mapa Geral</h1>
        <p className="text-gray-600 mt-1">Visualize todos os ônibus em tempo real</p>
      </div>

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
                >
                  <option value="">Todas as linhas</option>
                  {lines.map((line) => (
                    <option key={line.codigo} value={line.codigo}>
                      {line.nome}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="text-sm text-gray-600">
                {buses.length} ônibus{selectedLine ? ` da linha ${selectedLine}` : ' ativos'}
              </div>
            </div>
            
            <button
              onClick={() => fetchBuses(selectedLine || undefined)}
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center space-x-2 transition-colors duration-200"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              <span>Atualizar</span>
            </button>
          </div>
        </div>

        <div className="h-96 relative">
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
            
            {buses.map((bus) => (
              <Marker
                key={bus.id}
                position={[bus.latitude, bus.longitude]}
                icon={busIcon}
              >
                <Popup>
                  <div className="text-sm">
                    <div className="font-semibold text-gray-800 mb-1">
                      Linha {bus.linha} - {bus.ordem}
                    </div>
                    <div className="space-y-1 text-gray-600">
                      <div>Velocidade: {bus.velocidade} km/h</div>
                      <div>Sentido: {bus.sentido || 'N/A'}</div>
                      <div className="text-xs text-gray-500">
                        Atualizado: {new Date(bus.dataHora).toLocaleTimeString('pt-BR')}
                      </div>
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}
            
            <MapUpdater buses={buses} />
          </MapContainer>
        </div>
      </div>
      
      {buses.length === 0 && !loading && (
        <div className="bg-white rounded-lg p-8 text-center shadow-sm border border-gray-200">
          <div className="text-gray-400 mb-2">
            <Layers className="w-12 h-12 mx-auto" />
          </div>
          <p className="text-gray-600">Nenhum ônibus encontrado</p>
          <p className="text-sm text-gray-500 mt-1">Clique em "Atualizar" para carregar os dados</p>
        </div>
      )}
    </div>
  );
};