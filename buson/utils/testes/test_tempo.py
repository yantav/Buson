import asyncio
import httpx
import time
from typing import Optional

from buson.settings import settings


async def calculate_eta_routes(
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
        "X-Goog-FieldMask": "*"  # Para retornar tudo, inclusive detalhes de trânsito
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

                            # Tenta casar pelo headsign ou nome da linha
                            line = route_info.get("nameShort", "")

                            if line_code in line:
                                relevant = True

                if relevant:
                    return int(duration_seconds / 60)  # Minutos

            print(f"Nenhuma rota da linha {line_code} encontrada.")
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


if __name__ == "__main__":
    bus_lat = -22.929226999658379
    bus_lon = -43.23145300031171
    target_lat = -22.925011000345496
    target_lon = -43.226230999990349
    line_code = "409"  # Troque pela linha que quer filtrar

    result = asyncio.run(
        calculate_eta_routes(bus_lat, bus_lon, target_lat, target_lon, line_code)
    )
    print(f"ETA para a linha {line_code}: {result} minutos")

#{ "type": "Feature", "properties": { "fid": 997, "stop_name": "Hospital Casa Evangélico" }, "geometry": { "type": "Point", "coordinates": [ -43.23145300031171, -22.929226999658379 ] } }
#{ "type": "Feature", "properties": { "fid": 993, "stop_name": "Araújos" }, "geometry": { "type": "Point", "coordinates": [ -43.226230999990349, -22.925011000345496 ] } },