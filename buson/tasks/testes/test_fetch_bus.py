import asyncio

from buson.app import celery_app
from buson.utils.testes.test_external_api import fetch_bus_positions_from_api

# Função para converter a string de coordenadas para float


def parse_coordinate(coord_str: str) -> float:
    return float(coord_str.replace(',', '.'))


@celery_app.task(name='buson.tasks.fetch_and_process_positions_task', acks_late=True)
async def fetch_and_process_positions_task():
    """
    Tarefa Celery para buscar as posições dos ônibus, processar
    e disparar notificações.
    """
    print('Iniciando fetch_and_process_positions_task...')
    positions = await fetch_bus_positions_from_api()
    print(f'Recebidas {len(positions)} posições de ônibus.')

    if not positions:
        print('Nenhuma posição recebida. Abortando processamento.')
        return

    # Filter by line, latitude, longitude
    user_line = '416'
    positions_line = []

    for pos in positions:
        search_line = pos.line

        if search_line == user_line:
            positions_line.append(pos)

    print(positions_line)

    geolocation_bus = []

    for pos_l in positions_line:
        search_ordem = pos_l.ordem
        search_latitude = pos_l.latitude
        search_longitude = pos_l.longitude

        positions_bus = {'ordem': search_ordem, 'latitude': search_latitude, 'longitude': search_longitude}

        geolocation_bus.append(positions_bus)

    print(geolocation_bus)


# Para teste da função fetch_and_process_positions_task OK
asyncio.run(fetch_and_process_positions_task())
