from typing import Annotated, List, Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from buson.database import get_session
from buson.models import User
from buson.schemas import BusPosition, BusStopSchema, BusLineSchema
from buson.security import get_current_user
from buson.utils.bus_service import BusService
from buson.utils.geojson_reader import load_stop_busrio

router = APIRouter(prefix='/buses', tags=['buses'])

Session = Annotated[Session, Depends(get_session)]
CurrentUser = Annotated[User, Depends(get_current_user)]


@router.get('/positions', response_model=List[BusPosition])
async def get_bus_positions(
    session: Session,
    current_user: CurrentUser,
    line: Annotated[str | None, Query(description='Filtrar por linha específica')] = None,
):
    # Search bus position (Search API data and save in database for 1 minute (Celery))
    bus_service = BusService(session)

    # Return recent position
    positions = bus_service.get_line_positions(line)
    return positions


@router.get('/lines', response_model=List[BusLineSchema])
async def get_bus_lines(
    session: Session,
    current_user: CurrentUser,
):
    bus_service = BusService(session)
    # Path to bus line data
    path = 'buson/data/buslinerio.json'
    bus_line = bus_service.get_bus_lines(path)

    return bus_line

@router.get('/stops', response_model=List[BusStopSchema])
async def get_bus_stops(
    session: Session,
    current_user: CurrentUser,
):
    bus_stops = load_stop_busrio()

    return bus_stops

@router.get('/eta', response_model=Optional[int])
async def get_bus_eta(
    session: Session,
    current_user: CurrentUser, # Mantém a autenticação
    bus_lat: Annotated[float, Query(description='Latitude do ônibus')],
    bus_lon: Annotated[float, Query(description='Longitude do ônibus')],
    target_lat: Annotated[float, Query(description='Latitude do destino')],
    target_lon: Annotated[float, Query(description='Longitude do destino')],
    line_code: Annotated[str, Query(description='Código da linha do ônibus')],
):
    bus_service = BusService(session)
    eta = bus_service.calculate_eta(bus_lat, bus_lon, target_lat, target_lon, line_code)
        
    return eta