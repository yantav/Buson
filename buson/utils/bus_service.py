import json
import math
from datetime import datetime, timedelta
from pathlib import Path
from typing import List, Optional

import httpx
from sqlalchemy.orm import Session

from buson.models import BusPosition
from buson.settings import settings


class BusService:
    def __init__(self, session: Session):
        self.session = session

    async def fetch_bus_positions(self, line: Optional[str] = None) -> List[dict]:
        # Search for the bus position on the RIO API
        try:
            if not line:
                print('Adicione uma linha por favor')
                return []

            params = {'linha': line}

            async with httpx.AsyncClient() as client:
                response = await client.get(settings.API_URL, params=params, timeout=60)
                response.raise_for_status()
                return response.json()

        except Exception as e:
            print(f'Erro ao buscar dados da API: {e}')
            return []

    def save_bus_positions(self, positions_data: List[dict]):
        # Save bus positions in database
        for pos_data in positions_data:
            try:
                bus_position = BusPosition(
                    line=pos_data.get('linha'),
                    order=pos_data.get('ordem'),
                    latitude=float(pos_data.get('latitude', '0').replace(',', '.')),
                    longitude=float(pos_data.get('longitude', '0').replace(',', '.')),
                    speed=float(pos_data.get('velocidade', 0)),
                    date_time=datetime.fromtimestamp(int(pos_data.get('datahora', '0')) / 1000), 
                )
                self.session.add(bus_position)
            except Exception as e:
                print(f'Erro ao salvar posição do ônibus: {e}')
                continue

        self.session.commit()

    def get_recent_positions(self, line: Optional[str] = None, minutes: int = 10) -> List[BusPosition]:
        # Search recent positions on the bus
        cutoff_time = datetime.now() - timedelta(minutes=minutes)
        query = self.session.query(BusPosition).filter(BusPosition.date_time >= cutoff_time)

        if line:
            query = query.filter(BusPosition.line == line)

        return query.order_by(BusPosition.date_time.desc()).all()

    def get_bus_line(self,filepath: str) -> List[dict]:
        path = Path(filepath)

        if not path.exists():
            raise FileNotFoundError(f"O arquivo '{filepath}' não foi encontrado.")

        with path.open(encoding="utf-8") as file:
            data = json.load(file)

        lines = []
        for item in data:
            line = str(item.get('servico', '')).strip()
            bus_destination = item.get('destino', '').strip()

            lines.append({
                'line': line,
                'bus_destination': bus_destination
            })

        return lines

    # TESTE CÁLCULO COM ESTIMATIVA DE VELOCIDADE

    @staticmethod
    def calculate_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
        """Calcula distância entre dois pontos em metros"""
        R = 6371000  # Raio da Terra em metros

        lat1_rad = math.radians(lat1)
        lat2_rad = math.radians(lat2)
        delta_lat = math.radians(lat2 - lat1)
        delta_lon = math.radians(lon2 - lon1)

        a = math.sin(delta_lat / 2) * math.sin(delta_lat / 2) + math.cos(lat1_rad) * math.cos(lat2_rad) * math.sin(
            delta_lon / 2
        ) * math.sin(delta_lon / 2)

        c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
        distance = R * c

        return distance

    def calculate_eta(
        self, bus_lat: float, bus_lon: float, target_lat: float, target_lon: float, velocity_kmh: float
    ) -> int:
        """Calcula tempo estimado de chegada em minutos"""
        if velocity_kmh <= 0:
            return 0

        distance_m = self.calculate_distance(bus_lat, bus_lon, target_lat, target_lon)
        distance_km = distance_m / 1000
        time_hours = distance_km / velocity_kmh
        time_minutes = int(time_hours * 60)

        return time_minutes
