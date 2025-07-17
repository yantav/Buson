export interface BusPosition {
  id: string;
  linha: string;
  ordem: string;
  latitude: number;
  longitude: number;
  velocidade: number;
  dataHora: string;
  sentido?: string;
}

export interface BusLine {
  codigo: string;
  nome: string;
  sentidos: string[];
}

export interface BusAlert {
  id: string;
  linha: string;
  pontoLatitude: number;
  pontoLongitude: number;
  pontoNome: string;
  horaInicio: string;
  horaFim: string;
  email: string;
  ativo: boolean;
  createdAt: string;
}

export interface BusWithDistance extends BusPosition {
  distanciaMetros: number;
  tempoEstimadoMinutos: number;
}