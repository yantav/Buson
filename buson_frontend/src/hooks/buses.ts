import api from '@/hooks/api'
import type { BusPosition, BusLine, BusStop } from '@/types/busType';

export async function fetchBusPositions(line?: string): Promise<BusPosition[]> {
  const params = line ? { line } : {};
  const response = await api.get<BusPosition[]>('/buses/positions', { params });
  return response.data;
}

export async function fetchBusStops(): Promise<BusStop[]> {
  const response = await api.get<BusStop[]>('/buses/stops');
  return response.data;
}

export async function fetchBusLines(): Promise<BusLine[]> {
  const response = await api.get<BusLine[]>('/buses/lines');
  return response.data;
}

export const calculateBusEta = async (
  bus_lat: number,
  bus_lon: number,
  target_lat: number,
  target_lon: number,
  line_code: string
): Promise<number | null> => {
  try {
    const response = await api.get('/buses/eta', {
      params: {
        bus_lat,
        bus_lon,
        target_lat,
        target_lon,
        line_code
      }
    });
    return response.data;
  } catch (err: any) {
    console.error("Erro ao calcular ETA:", err.response?.data || err.message);
    return null;
  }
};