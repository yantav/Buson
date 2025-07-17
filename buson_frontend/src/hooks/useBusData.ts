import { useState, useEffect, useCallback } from 'react';
import type { BusPosition, BusLine, BusWithDistance } from '@/types/bus';

export const useBusData = () => {
  const [buses, setBuses] = useState<BusPosition[]>([]);
  const [lines, setLines] = useState<BusLine[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Mock data para demonstração
  const generateMockBuses = useCallback((linha?: string): BusPosition[] => {
    const mockBuses: BusPosition[] = [
      {
        id: '001',
        linha: '474',
        ordem: 'B40001',
        latitude: -22.9068,
        longitude: -43.1729,
        velocidade: 15,
        dataHora: new Date().toISOString(),
        sentido: 'Centro'
      },
      {
        id: '002', 
        linha: '474',
        ordem: 'B40002',
        latitude: -22.9128,
        longitude: -43.1889,
        velocidade: 8,
        dataHora: new Date().toISOString(),
        sentido: 'Centro'
      },
      {
        id: '003',
        linha: '415',
        ordem: 'B30001',
        latitude: -22.9538,
        longitude: -43.1759,
        velocidade: 22,
        dataHora: new Date().toISOString(),
        sentido: 'Zona Sul'
      }
    ];

    return linha ? mockBuses.filter(bus => bus.linha === linha) : mockBuses;
  }, []);

  const fetchBuses = useCallback(async (linha?: string) => {
    setLoading(true);
    setError(null);
    
    try {
      // Simulando chamada para API real
      // const response = await fetch(`/api/buses${linha ? `?linha=${linha}` : ''}`);
      // const data = await response.json();
      
      // Mock data por enquanto
      await new Promise(resolve => setTimeout(resolve, 1000));
      const mockData = generateMockBuses(linha);
      setBuses(mockData);
    } catch (err) {
      setError('Erro ao carregar dados dos ônibus');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [generateMockBuses]);

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371000; // Earth's radius in meters
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  const getBusesWithDistance = useCallback((targetLat: number, targetLon: number): BusWithDistance[] => {
    return buses.map(bus => {
      const distanciaMetros = calculateDistance(bus.latitude, bus.longitude, targetLat, targetLon);
      const tempoEstimadoMinutos = bus.velocidade > 0 ? Math.round((distanciaMetros / 1000) / bus.velocidade * 60) : 0;
      
      return {
        ...bus,
        distanciaMetros,
        tempoEstimadoMinutos
      };
    });
  }, [buses]);

  useEffect(() => {
    // Mock lines data
    setLines([
      { codigo: '474', nome: '474 - Jacarepaguá ↔ Centro', sentidos: ['Centro', 'Jacarepaguá'] },
      { codigo: '415', nome: '415 - Barra ↔ Zona Sul', sentidos: ['Zona Sul', 'Barra'] },
      { codigo: '125', nome: '125 - Tijuca ↔ Copacabana', sentidos: ['Copacabana', 'Tijuca'] }
    ]);
  }, []);

  return {
    buses,
    lines,
    loading,
    error,
    fetchBuses,
    getBusesWithDistance
  };
};