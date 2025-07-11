from http import HTTPStatus
from typing import Annotated, List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from buson.database import get_session
from buson.models import User
from buson.schemas import BusAlertList, BusAlertPublic, BusAlertSchema, Message
from buson.security import get_current_user
from buson.utils.alert_service import AlertService

router = APIRouter(prefix='/alerts', tags=['alerts'])

Session = Annotated[Session, Depends(get_session)]
CurrentUser = Annotated[User, Depends(get_current_user)]


@router.post('/', status_code=HTTPStatus.CREATED, response_model=BusAlertPublic)
def create_alerts(alerts: BusAlertSchema, session: Session, current_user: CurrentUser):
    # Create new alert
    alert_service = AlertService(session)
    return alert_service.create_alert(current_user.id, alerts)


@router.get('/', response_model=List[BusAlertPublic])
def read_alerts(session: Session, current_user: CurrentUser):
    # List user alerts
    alert_service = AlertService(session)
    alerts = alert_service.get_user_alerts(current_user.id)

    if not alerts:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Alerta não encontrado')

    return alerts

@router.get('/{alert_id}', response_model=BusAlertPublic)
def get_alert(alert_id: int, current_user: CurrentUser, session: Session):
    # Search specific alert
    alert_service = AlertService(session)
    alert = alert_service.get_alert_by_id(alert_id, current_user.id)

    if not alert:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Alerta não encontrado')

    return alert


@router.delete('/{alert_id}', response_model=Message)
def delete_alert(alert_id: int, session: Session, current_user: CurrentUser):
    # Delete alert
    alert_service = AlertService(session)
    success = alert_service.delete_alert(alert_id, current_user.id)

    if not success:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Alerta não encontrado')

    return {'message': 'Alerta deletado com sucesso'}
