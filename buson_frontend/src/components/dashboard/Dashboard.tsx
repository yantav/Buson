import React, { useEffect, useState } from 'react';
import { Bus, Bell } from 'lucide-react';
import { fetchUserAlerts } from '@/hooks/alerts';
import { useAuth } from '@/hooks/auth';
import type { BusAlert } from '@/types/busType';
import { AxiosError } from 'axios';

interface StatBox {
  title: string;
  value: number;
  icon: React.ElementType;
  color: 'blue' | 'orange';
  lines: string;
}

export const Dashboard: React.FC = () => {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [alerts, setAlerts] = useState<BusAlert[]>([]);
  const [boxes, setBoxes] = useState<StatBox[]>([]); // Adicionado o estado para os boxes
  const [loadingAlerts, setLoadingAlerts] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Função para lidar com a formatação de erros da API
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
  
  useEffect(() => {
    const getAlerts = async () => {
      if (!isAuthenticated && !authLoading) {
        setLoadingAlerts(false);
        setAlerts([]);
        return;
      }
      if (authLoading) return;

      try {
        setLoadingAlerts(true);
        const fetchedAlerts = await fetchUserAlerts();
        setAlerts(fetchedAlerts);
        
        const alertLines = [...new Set(fetchedAlerts.map(alert => alert.line))];
        
        const generatedBoxes: StatBox[] = [
          {
            title: 'Linhas Monitoradas',
            value: alertLines.length,
            icon: Bus,
            color: 'blue',
            lines: alertLines.join(', ')
          },
          {
            title: 'Alertas Ativos',
            value: fetchedAlerts.length,
            icon: Bell,
            color: 'orange',
            lines: ''
          },
        ];
        
        setBoxes(generatedBoxes);
        setError(null);
      } catch (err: any) {
        console.error("Erro ao buscar alertas:", err);
        setError(parseFastAPIError(err));
        setAlerts([]);
      } finally {
        setLoadingAlerts(false);
      }
    };
    getAlerts();
  }, [isAuthenticated, authLoading]);

  if (authLoading || loadingAlerts) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-600">Carregando dados do dashboard...</p>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-red-500">Erro ao carregar dados: {error}</p>
      </div>
    );
  }

  const colorClasses = {
    blue: 'bg-blue-500',
    orange: 'bg-orange-500',
  };

  return (
    <div className="min-h-screen bg-[url('/images/dashboard-bg2.jpg')] bg-cover bg-center bg-fixed text-white">
      <div className="bg-black/10 min-h-screen"> 
        <div className='space-y-6'>
          <div className='text-center'>
            <h1 className='text-2xl font-bold text-gray-800'>Dashboard</h1>
          </div>


          <div className="flex justify-end">
            <div className="flex flex-col gap-6 w-full lg:w-1/3">
              {boxes.map((box, index) => {
                const Icon = box.icon;
                return (
                  <div key={index} className="bg-white rounded-lg p-6 shadow-sm border border-gray-200 hover:shadow-md transition-shadow duration-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600">{box.title}</p>
                        <p className="text-2xl font-bold text-gray-800 mt-2">{box.value}</p>
                      </div>
                      <div className={`p-3 rounded-lg ${colorClasses[box.color]}`}>
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                    </div>
                    <p className="text-xs text-gray-500 mt-4">{box.lines}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};