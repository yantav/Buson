from typing import Annotated, List

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from buson.database import get_session
from buson.models import User
from buson.schemas import BusPosition
from buson.security import get_current_user
from buson.utils.bus_service import BusService

router = APIRouter(prefix='/buses', tags=['buses'])

Session = Annotated[Session, Depends(get_session)]
CurrentUser = Annotated[User, Depends(get_current_user)]


@router.get('/positions', response_model=List[BusPosition])
async def get_bus_positions(
    session: Session,
    current_user: CurrentUser,
    line: Annotated[str | None, Query(description='Filtrar por linha específica')] = None,
):
    # Search bus position
    bus_service = BusService(session)

    # Serach API data
    api_data = await bus_service.fetch_bus_positions(line)

    # Save in database
    if api_data:
        bus_service.save_bus_positions(api_data)

    # Return recent position
    positions = bus_service.get_recent_positions(line)
    return positions


@router.get('/lines')
async def get_bus_lines(
    session: Session,
    current_user: CurrentUser,
):
    # List available bus line
    # Esta seria uma consulta mais complexa na API real
    # Por enquanto, retornamos algumas linhas populares do Rio
    return [
        {'codigo': '474', 'nome': '474 - Jacarepaguá ↔ Centro'},
        {'codigo': '415', 'nome': '415 - Barra ↔ Zona Sul'},
        {'codigo': '125', 'nome': '125 - Tijuca ↔ Copacabana'},
        {'codigo': '232', 'nome': '232 - Méier ↔ Centro'},
        {'codigo': '355', 'nome': '355 - Campo Grande ↔ Centro'},
    ]
