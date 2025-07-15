import asyncio
import httpx
import time

from buson.settings import settings


async def ver_api_google_routes():
    google_routes_api_url = "https://routes.googleapis.com/directions/v2:computeRoutes"

    bus_lat = -22.929226999658379
    bus_lon = -43.23145300031171
    target_lat = -22.925011000345496
    target_lon = -43.226230999990349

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
            "seconds": int(time.time())  # Timestamp atual em segundos
        }
    }

    try:
        async with httpx.AsyncClient() as client:
            response = await client.post(google_routes_api_url, json=body, headers=headers, timeout=20.0)
            response.raise_for_status()
            routes_data = response.json()
            return routes_data

    except httpx.HTTPStatusError as e:
        print(f"Erro HTTP na Routes API do Google: {e.response.status_code} - {e.response.text}")
        return None
    except httpx.RequestError as e:
        print(f"Erro de rede ao chamar a Routes API do Google: {e}")
        return None
    except Exception as e:
        print(f"Erro inesperado ao consultar a Routes API: {e}")
        return None


if __name__ == "__main__":
    result = asyncio.run(ver_api_google_routes())
    print(result)

#Resposta da Routes API

{'routes': [{
    'legs': [
        {'distanceMeters': 1761, 'duration': '378s', 'staticDuration': '378s', 'polyline': {'encodedPolyline': 'tj}jCpszfGIH_CyCmEbHeCzDPHEZ@lBk@dC}@bCy@e@s@i@g@g@c@m@]]eC{Du@kAe@y@s@gAOQiB_D?eC@_AB]~AqGlDoLJU^oATH'},
        'startLocation': {'latLng': {'latitude': -22.92923, 'longitude': -43.231449999999995}},
        'endLocation': {'latLng': {'latitude': -22.92501, 'longitude': -43.22623}},
        'steps': [
            {'distanceMeters': 1761, 
            'staticDuration': '378s',
            'polyline': {'encodedPolyline': 'tj}jCpszfGIH_CyCmEbHeCzDPHEZ@lBk@dC}@bCy@e@s@i@g@g@c@m@]]eC{Du@kAe@y@s@gAOQiB_D?eC@_AB]~AqGlDoLJU^oATH'}, 
            'startLocation': {'latLng': {'latitude': -22.92923, 'longitude': -43.231449999999995}},
            'endLocation': {'latLng': {'latitude': -22.92501, 'longitude': -43.22623}},
            'navigationInstruction': {'instructions': 'Ônibus em direção a Horto'},
            'localizedValues': {'distance': {'text': '1,8 km'}, 'staticDuration': {'text': '6 minutos'}},
            'transitDetails': {
                'stopDetails': {
                    'arrivalStop': {'name': 'Araújos', 'location': {'latLng': {'latitude': -22.92501, 'longitude': -43.22623}}},
                    'arrivalTime': '2025-07-15T13:17:17Z', 'departureStop': {'name': 'Hospital Casa Evangélico', 'location': {'latLng': {'latitude': -22.92923, 'longitude': -43.231449999999995}}},
                    'departureTime': '2025-07-15T13:10:59Z'
                },
                'localizedValues': {
                    'arrivalTime': {'time': {'text': '10:17'}, 'timeZone': 'America/Sao_Paulo'},
                    'departureTime': {'time': {'text': '10:10'}, 'timeZone': 'America/Sao_Paulo'}
                }, 
                'headsign': 'Horto',
                'headway': '480s',
                'transitLine': {
                    'agencies': [{'name': 'Prefeitura do Rio - Intersul', 'phoneNumber': '+55 800 886 1000', 'uri': 'http://www.rioonibus.com/'}],
                    'name': 'Saens Peña - Horto',
                    'color': '#daaa00',
                    'nameShort': '409',
                    'textColor': '#000000',
                    'vehicle': {'name': {'text': 'Ônibus'},'type': 'BUS', 'iconUri': '//maps.gstatic.com/mapfiles/transit/iw2/6/bus2.png'}
                }, 
                'stopCount': 6},
            'travelMode': 'TRANSIT'}],
        'localizedValues': {'distance': {'text': '1,8 km'}, 'duration': {'text': '6 minutos'}, 'staticDuration': {'text': '6 minutos'}},
        'stepsOverview': {'multiModalSegments': [{'stepStartIndex': 0, 'stepEndIndex': 0, 'navigationInstruction': {'instructions': 'Ônibus em direção a Horto'}, 'travelMode': 'TRANSIT'}]}
        }],
    'distanceMeters': 1761,
    'duration': '858s',
    'staticDuration': '858s',
    'polyline': {'encodedPolyline': 'tj}jCpszfGIH_CyCmEbHeCzDPHEZ@lBk@dC}@bCy@e@s@i@g@g@c@m@]]eC{Du@kAe@y@s@gAOQiB_D?eC@_AB]~AqGlDoLJU^oATH'},
    'viewport': {'low': {'latitude': -22.92923, 'longitude': -43.2351975},'high': {'latitude': -22.923296699999998, 'longitude': -43.226178399999995}},
    'travelAdvisory': {'transitFare': {'currencyCode': 'BRL', 'units': '4', 'nanos': 700000000}},
    'localizedValues': {'distance': {'text': '1,8 km'}, 'duration': {'text': '14 minutos'}, 'staticDuration': {'text': '14 minutos'}, 'transitFare': {'text': 'R$\xa04,70'}},
    'routeLabels': ['DEFAULT_ROUTE']
}], 
'geocodingResults': {}}