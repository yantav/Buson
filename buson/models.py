from datetime import datetime as dt
from datetime import time as time_type

from sqlalchemy import DateTime, ForeignKey, Time, func
from sqlalchemy.orm import Mapped, mapped_column, registry, relationship

table_registry = registry()


@table_registry.mapped_as_dataclass
class User:
    __tablename__ = 'users'

    id: Mapped[int] = mapped_column(init=False, primary_key=True)
    username: Mapped[str] = mapped_column(unique=True)
    password: Mapped[str]
    email: Mapped[str] = mapped_column(unique=True)
    created_at: Mapped[dt] = mapped_column(init=False, server_default=func.now())
    bus_alerts: Mapped[list['BusAlert']] = relationship(
        back_populates='user', cascade='all, delete-orphan', default_factory=list, init=False
    )


@table_registry.mapped_as_dataclass
class BusAlert:
    __tablename__ = 'bus_alerts'

    id: Mapped[int] = mapped_column(init=False, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey('users.id'), nullable=False)
    line: Mapped[str] = mapped_column(nullable=False)
    stop_name: Mapped[str] = mapped_column(nullable=False)
    stop_latitude: Mapped[float] = mapped_column(nullable=False)
    stop_longitude: Mapped[float] = mapped_column(nullable=False)
    start_time: Mapped[time_type] = mapped_column(Time(), nullable=False)
    end_time: Mapped[time_type] = mapped_column(Time(), nullable=False)
    created_at: Mapped[dt] = mapped_column(DateTime(timezone=True), server_default=func.now(), init=False)

    # Relacionamentos
    user: Mapped['User'] = relationship(back_populates='bus_alerts', init=False)


@table_registry.mapped_as_dataclass
class BusPosition:
    __tablename__ = 'bus_positions'

    id: Mapped[int] = mapped_column(init=False, primary_key=True)
    line: Mapped[str] = mapped_column(nullable=False)
    order: Mapped[str] = mapped_column(nullable=False)
    latitude: Mapped[float] = mapped_column(nullable=False)
    longitude: Mapped[float] = mapped_column(nullable=False)
    speed: Mapped[float] = mapped_column(nullable=False)
    date_time: Mapped[dt] = mapped_column(nullable=False)
    created_at: Mapped[dt] = mapped_column(DateTime(timezone=True), server_default=func.now(),init=False)
