from http import HTTPStatus
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from buson.database import get_session
from buson.models import Line, Stop, User
from buson.schemas import Message, StopList, StopPublic, StopSchema
from buson.security import get_current_user

router = APIRouter(prefix='/stops', tags=['stops'])

Session = Annotated[Session, Depends(get_session)]
CurrentUser = Annotated[User, Depends(get_current_user)]


@router.post('/', status_code=HTTPStatus.CREATED, response_model=StopPublic)
def create_stop(stop: StopSchema, session: Session, current_user: CurrentUser):
    line = session.get(Line, stop.line_id)
    if not line or line.user_id != current_user.id:
        raise HTTPException(status_code=HTTPStatus.FORBIDDEN, detail='Unauthorized to add stop to this line')

    db_stop = Stop(stopname=stop.stopname, line_id=stop.line_id)
    session.add(db_stop)
    session.commit()
    session.refresh(db_stop)
    return db_stop


@router.get('/{line_id}', response_model=StopList)
def read_stops(line_id: int, session: Session):
    stops = session.query(Stop).filter(Stop.line_id == line_id).all()
    return {'stops': stops}


@router.delete('/{stop_id}', response_model=Message)
def delete_stop(stop_id: int, session: Session, current_user: CurrentUser):
    db_stop = session.get(Stop, stop_id)
    if not db_stop:
        raise HTTPException(status_code=HTTPStatus.NOT_FOUND, detail='Stop not found')

    line = session.get(Line, db_stop.line_id)
    if line.user_id != current_user.id:
        raise HTTPException(status_code=HTTPStatus.FORBIDDEN, detail='Unauthorized to delete stop')

    session.delete(db_stop)
    session.commit()
    return {'message': 'Stop deleted'}
