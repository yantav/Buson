from typing import List, Optional

from sqlalchemy import select
from sqlalchemy.orm import Session

from buson.models import BusAlert
from buson.schemas import BusAlertCreate


class AlertService:
    def __init__(self, session: Session):
        self.session = session

    def create_alert(self, user_id: int, alert_data: BusAlertCreate) -> BusAlert:
        db_alert = BusAlert(user_id=user_id, **alert_data.dict())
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
        return self.db.query(BusAlert).all()
