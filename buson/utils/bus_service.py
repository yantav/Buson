import json
import time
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

    async def calculate_eta(
            bus_lat: float,
            bus_lon: float,
            target_lat: float,
            target_lon: float,
            line_code: str,
        ) -> Optional[int]:
        google_routes_api_url = "https://routes.googleapis.com/directions/v2:computeRoutes"

        headers = {
            "Content-Type": "application/json",
            "X-Goog-Api-Key": settings.Maps_API_KEY,
            "X-Goog-FieldMask": "*"
        }

        body = {
            "origin": {
                "location": {
                    "latLng": {
                        "latitude": bus_lat,
                        "longitude": bus_lon
                    }
                }
            },
            "destination": {
                "location": {
                    "latLng": {
                        "latitude": target_lat,
                        "longitude": target_lon
                    }
                }
            },
            "travelMode": "TRANSIT",
            "languageCode": "pt-BR",
            "computeAlternativeRoutes": False,
            "routeModifiers": {
                "avoidTolls": False,
                "avoidHighways": False,
                "avoidFerries": False
            },
            "departureTime": {
                "seconds": int(time.time())
            }
        }

        try:
            async with httpx.AsyncClient() as client:
                response = await client.post(
                    google_routes_api_url, json=body, headers=headers, timeout=20.0
                )
                response.raise_for_status()
                routes_data = response.json()

                routes = routes_data.get("routes", [])
                if not routes:
                    print("Nenhuma rota encontrada.")
                    return None

                for route in routes:
                    relevant = False

                    for leg in route.get("legs", []):
                        for step in leg.get("steps", []):
                            travel_mode = step.get("travelMode")
                            duration_string = step.get("staticDuration", {})
                            duration_seconds = int(duration_string.rstrip("s"))

                            if travel_mode == "TRANSIT":
                                transit_details = step.get("transitDetails", {})
                                route_info = transit_details.get("transitLine", {})

                                # Search line
                                line = route_info.get("nameShort", "")

                                if line_code in line:
                                    relevant = True

                    if relevant:
                        return int(duration_seconds / 60)  # Minutes

                print(f'Nenhuma rota da linha {line_code} encontrada.')
                return None

        except httpx.HTTPStatusError as e:
            print(f"Erro HTTP na Routes API do Google: {e.response.status_code} - {e.response.text}")
            return None
        except httpx.RequestError as e:
            print(f"Erro de rede ao chamar a Routes API do Google: {e}")
            return None
        except Exception as e:
            print(f"Erro inesperado no cálculo de ETA: {e}")
            return None
