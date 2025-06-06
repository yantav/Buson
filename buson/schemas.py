from datetime import time
from typing import List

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


class FilterPage(BaseModel):
    offset: int = 0
    limit: int = 100


class LineSchema(BaseModel):
    linename: str


class LinePublic(LineSchema):
    id: int

    class Config:
        from_attributes = True


class LineList(BaseModel):
    lines: List[LinePublic]


class StopSchema(BaseModel):
    stopname: str
    line_id: int


class StopPublic(StopSchema):
    id: int

    class Config:
        from_attributes = True


class StopList(BaseModel):
    stops: List[StopPublic]


class ScheduleSchema(BaseModel):
    time: time
    line_id: int


class SchedulePublic(ScheduleSchema):
    id: int

    class Config:
        orm_mode = True


class ScheduleList(BaseModel):
    schedules: List[SchedulePublic]
