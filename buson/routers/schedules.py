from http import HTTPStatus
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from buson.database import get_session
from buson.models import Line, Schedule, User
from buson.schemas import Message, ScheduleList, SchedulePublic, ScheduleSchema
from buson.security import get_current_user

router = APIRouter(prefix='/schedules', tags=['schedules'])

Session = Annotated[Session, Depends(get_session)]
CurrentUser = Annotated[User, Depends(get_current_user)]


@router.post('/', status_code=HTTPStatus.CREATED, response_model=SchedulePublic)
def create_schedule(schedule: ScheduleSchema, session: Session, current_user: CurrentUser):
    line = session.get(Line, schedule.line_id)
    if not line or line.user_id != current_user.id:
        raise HTTPException(status_code=HTTPStatus.FORBIDDEN, detail='Unauthorized to add schedule to this line')

    db_schedule = Schedule(time=schedule.time, line_id=schedule.line_id)
    session.add(db_schedule)
    session.commit()
    session.refresh(db_schedule)
    return db_schedule


@router.get('/{line_id}', response_model=ScheduleList)
def read_schedules(line_id: int, session: Session):
    schedules = session.query(Schedule).filter(Schedule.line_id == line_id).all()
    return {'schedules': schedules}


@router.delete('/{schedule_id}', response_model=Message)
def delete_schedule(schedule_id: int, session: Session, current_user: CurrentUser):
    db_schedule = session.get(Schedule, schedule_id)
    if not db_schedule:
        raise HTTPException(status_code=HTTPStatus.NOT_FOUND, detail='Schedule not found')

    line = session.get(Line, db_schedule.line_id)
    if line.user_id != current_user.id:
        raise HTTPException(status_code=HTTPStatus.FORBIDDEN, detail='Unauthorized to delete schedule')

    session.delete(db_schedule)
    session.commit()
    return {'message': 'Schedule deleted'}
