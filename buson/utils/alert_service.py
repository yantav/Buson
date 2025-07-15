from typing import List, Optional

from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from buson.models import BusAlert
from buson.utils.geojson_reader import load_stop_busrio
from buson.schemas import BusAlertCreate


class AlertService:
    def __init__(self, session: Session):
        self.session = session

    def create_alert(self, user_id: int, alert_data: BusAlertCreate) -> BusAlert:
        # Search stop busrio
        paradas = load_stop_busrio()
        parada = None
        for p in paradas:
            if p['stop_name'] == alert_data.stop_name:
                parada = p
                break
        
        if not parada:
            raise ValueError(f"A parada '{alert_data.stop_name}' não foi encontrada nos dados do Rio.")

        # Load stop_latitude e stop_longitude by stop_name
        db_alert = BusAlert(
            user_id=user_id,
            stop_latitude=parada['stop_latitude'],
            stop_longitude=parada['stop_longitude'],
            **alert_data.dict(exclude={'stop_latitude', 'stop_longitude'})
        )
        
        self.session.add(db_alert)
        self.session.commit()
        self.session.refresh(db_alert)
        return db_alert

    def get_user_alerts(self, user_id: int):
        stmt = select(BusAlert).where(BusAlert.user_id == user_id)
        result = self.session.execute(stmt)
        return result.scalars().all()

    def get_alert_by_id(self, alert_id: int, user_id: int) -> Optional[BusAlert]:
        stmt = select(BusAlert).where(BusAlert.id == alert_id, BusAlert.user_id == user_id)
        result = self.session.execute(stmt)
        return result.scalars().first()
        
    def delete_alert(self, alert_id: int, user_id: int) -> bool:
        alert = self.get_alert_by_id(alert_id, user_id)
        if not alert:
            return False

        self.session.delete(alert)
        self.session.commit()
        return True

    def get_all_alerts(self) -> List[BusAlert]:
        # All alerts
        stmt = select(BusAlert).options(joinedload(BusAlert.user))
        result = self.session.execute(stmt)
        return result.scalars().all()

