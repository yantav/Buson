import api from '@/hooks/api';
import type { BusAlert, BusAlertCreatePayload } from '@/types/busType';


export async function createBusAlert(alertData: BusAlertCreatePayload): Promise<BusAlert> {
  const response = await api.post<BusAlert>('/alerts/', alertData);
  return response.data;
}

export async function fetchUserAlerts(): Promise<BusAlert[]> {
  const response = await api.get<BusAlert[]>('/alerts/');
  return response.data;
}

export async function getBusAlertById(alertId: number): Promise<BusAlert> {
   const response = await api.get<BusAlert>(`/alerts/${alertId}`);
   return response.data;
 }

export async function deleteBusAlert(alertId: number): Promise<{ message: string }> {
  const response = await api.delete<{ message: string }>(`/alerts/${alertId}`);
  return response.data;
}


