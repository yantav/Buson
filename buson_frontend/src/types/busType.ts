export interface BusPosition {
  id: number;
  line: string;
  order: string;
  latitude: number;
  longitude: number;
  speed: number;
  date_time: string;
  }

// Interface para as linhas de ônibus do buslinerio.json
export interface BusLine {
  line: string;
  bus_destination: string;
}

// Interface para as paradas de ônibus do busstoprio.geojson
export interface BusStop {
  stop_name: string;
  stop_latitude: number;
  stop_longitude: number;
}

export interface BusAlert {
  id: number;
  user_id: number;
  line: string;
  stop_latitude: number;
  stop_longitude: number;
  stop_name: string;
  start_time: string;
  end_time: string;
  created_at: string;
}


export interface BusAlertCreatePayload {
  line: string;
  stop_name: string;
  stop_latitude: number;
  stop_longitude: number;
  start_time: string;
  end_time: string;
}

export interface BusMonitorPosition extends BusPosition {
  arrival_time?: number;
}
