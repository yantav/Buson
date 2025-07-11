from datetime import datetime as dt
from typing import List

import httpx

from buson.schemas import BusPosition
from buson.settings import Settings

settings = Settings()


async def fetch_bus_positions_from_api() -> List[BusPosition]:
    """
    Busca as posições dos ônibus da API externa.
    """
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(settings.API_URL, timeout=60)  # Request per minute
            response.raise_for_status()
            raw_data = response.json()
            positions = []
            for item in raw_data:
                positions.append(
                    BusPosition(
                        order=item['ordem'],
                        latitude=float(item['latitude'].replace(',', '.')),
                        longitude=float(item['longitude'].replace(',', '.')),
                        date_time=dt.fromtimestamp(int(item['datahora']) / 1000),
                        speed=float(item['velocidade']),
                        line=item['linha'],
                    )
                )
            return positions
    except httpx.RequestError as exc:
        print(f'Erro ao acessar a API {settings.API_URL}: {exc}')
        return []
    except Exception as e:
        print(f'Erro inesperado ao buscar posições: {e}')
        return []


# Exemplo de uso (apenas para teste)
if __name__ == '__main__':
    import asyncio

    async def main():
        positions5 = await fetch_bus_positions_from_api()
        for pos in positions5[:5]:  # Imprime as 5 primeiras para visualização
            print(pos)

    asyncio.run(main())
