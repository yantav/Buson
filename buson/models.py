from datetime import datetime
from datetime import time as time_type

from sqlalchemy import ForeignKey, Time, func
from sqlalchemy.orm import Mapped, mapped_column, registry, relationship

table_registry = registry()


@table_registry.mapped_as_dataclass
class User:
    __tablename__ = 'users'

    id: Mapped[int] = mapped_column(init=False, primary_key=True)
    username: Mapped[str] = mapped_column(unique=True)
    password: Mapped[str]
    email: Mapped[str] = mapped_column(unique=True)
    created_at: Mapped[datetime] = mapped_column(init=False, server_default=func.now())
    lines: Mapped[list['Line']] = relationship(
        'Line',
        back_populates='users',
        cascade='all, delete-orphan',
        default_factory=list,
        init=False,
    )


@table_registry.mapped_as_dataclass
class Line:
    __tablename__ = 'lines'

    id: Mapped[int] = mapped_column(init=False, primary_key=True)
    linename: Mapped[str] = mapped_column(nullable=False)
    user_id: Mapped[int] = mapped_column(ForeignKey('users.id'), nullable=False)
    users: Mapped['User'] = relationship('User', back_populates='lines', init=False)
    stops: Mapped[list['Stop']] = relationship('Stop', back_populates='line', cascade='all, delete-orphan', init=False)
    schedules: Mapped[list['Schedule']] = relationship(
        'Schedule',
        back_populates='line',
        cascade='all, delete-orphan',
        init=False,
    )


@table_registry.mapped_as_dataclass
class Stop:
    __tablename__ = 'stops'

    id: Mapped[int] = mapped_column(init=False, primary_key=True)
    stopname: Mapped[str] = mapped_column(nullable=False)
    line_id: Mapped[int] = mapped_column(ForeignKey('lines.id'))
    line: Mapped['Line'] = relationship('Line', back_populates='stops', init=False)


@table_registry.mapped_as_dataclass
class Schedule:
    __tablename__ = 'schedules'

    id: Mapped[int] = mapped_column(init=False, primary_key=True)
    time: Mapped[time_type] = mapped_column(Time(), nullable=False)
    line_id: Mapped[int] = mapped_column(ForeignKey('lines.id'))
    line: Mapped['Line'] = relationship('Line', back_populates='schedules', init=False)
