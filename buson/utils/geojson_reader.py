import json
from pathlib import Path


def load_stop_busrio(filepath: str = 'buson/data/busstoprio.geojson'):
    path = Path(filepath)
    if not path.exists():
        raise FileNotFoundError(f"O arquivo '{filepath}' não foi encontrado.")

    with path.open(encoding='utf-8') as f:
        data = json.load(f)
    stops = []
    for feature in data['features']:
        props = feature['properties']
        coords = feature['geometry']['coordinates']
        stops.append({
            "stop_name": str(props.get("stop_name", "")),
            "stop_latitude": coords[1],
            "stop_longitude": coords[0],
        })
    return stops

