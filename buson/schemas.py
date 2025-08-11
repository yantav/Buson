from datetime import datetime as dt
from datetime import time
from typing import List, Optional

from pydantic import BaseModel, ConfigDict, EmailStr


class Message(BaseModel):
    message: str


class UserSchema(BaseModel):
    username: str
    email: EmailStr
    password: str


class UserPublic(BaseModel):
    id: int
    username: str
    email: EmailStr
    model_config = ConfigDict(from_attributes=True)


class UserList(BaseModel):
    users: list[UserPublic]


class Token(BaseModel):
    access_token: str
    token_type: str
    user_id: str


class FilterPage(BaseModel):
    offset: int = 0
    limit: int = 100


class BusAlertSchema(BaseModel):
    line: str
    stop_name: str
    stop_latitude: Optional[float] = None
    stop_longitude: Optional[float] = None
    start_time: time
    end_time: time


class BusAlertPublic(BusAlertSchema):
    id: int
    user_id: int
    created_at: dt
    model_config = ConfigDict(from_attributes=True)


class BusAlertList(BaseModel):
    alerts: List[BusAlertPublic]


class BusAlertCreate(BusAlertSchema):
    pass


class BusPosition(BaseModel):
    id: int
    order: str
    latitude: float
    longitude: float
    date_time: dt
    speed: float
    line: str
    model_config = ConfigDict(from_attributes=True)

class BusMonitor(BusPosition):
    arrival_time: Optional[int] = None
    model_config = ConfigDict(from_attributes=True)

class BusStopSchema(BaseModel):
    stop_name: str
    stop_latitude: float
    stop_longitude: float

class BusLineSchema(BaseModel):
    line: str
    bus_destination: str