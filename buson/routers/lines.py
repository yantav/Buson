from http import HTTPStatus
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from buson.database import get_session
from buson.models import Line, User
from buson.schemas import LineList, LinePublic, LineSchema, Message
from buson.security import get_current_user

router = APIRouter(prefix='/lines', tags=['lines'])

Session = Annotated[Session, Depends(get_session)]
CurrentUser = Annotated[User, Depends(get_current_user)]


@router.post('/', status_code=HTTPStatus.CREATED, response_model=LinePublic)
def create_line(line: LineSchema, session: Session, current_user: CurrentUser):
    db_line = Line(linename=line.linename, user_id=current_user.id)
    session.add(db_line)
    session.commit()
    session.refresh(db_line)
    return db_line


@router.get('/', response_model=LineList)
def read_lines(session: Session, current_user: CurrentUser):
    lines = session.scalars(select(Line).where(Line.user_id == current_user.id)).all()
    return {'lines': lines}


@router.delete('/{line_id}', response_model=Message)
def delete_line(line_id: int, session: Session, current_user: CurrentUser):
    db_line = session.get(Line, line_id)
    if not db_line:
        raise HTTPException(status_code=HTTPStatus.NOT_FOUND, detail='Line not found')

    session.delete(db_line)
    session.commit()
    return {'message': 'Line deleted'}
