from datetime import datetime, timedelta
from http import HTTPStatus
from zoneinfo import ZoneInfo

from fastapi import Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer
from jwt import DecodeError, decode, encode
from pwdlib import PasswordHash
from sqlalchemy import select
from sqlalchemy.orm import Session

from buson.database import get_session
from buson.models import User
from buson.settings import settings

pwd_context = PasswordHash.recommended()


def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.now(tz=ZoneInfo('UTC')) + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({'exp': expire})
    encoded_jwt = encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    return encoded_jwt


def get_password_hash(password: str):
    return pwd_context.hash(password)


def verify_password(plain_password: str, hashed_password: str):
    return pwd_context.verify(plain_password, hashed_password)


oauth2_scheme = OAuth2PasswordBearer(tokenUrl='auth/token')


def get_current_user(session: Session = Depends(get_session), token: str = Depends(oauth2_scheme)):
    credentials_exception = HTTPException(
        status_code=HTTPStatus.UNAUTHORIZED,
        detail='Could not validate credentials',
        headers={'WWW-Authenticate': 'Bearer'},
    )

    try:
        payload = decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        subject_email = payload.get('sub')
        user_id_from_token = payload.get('user_id')

        if not subject_email or not user_id_from_token:
            raise credentials_exception

    except DecodeError:
        raise credentials_exception
    
    try:
        # Busca o usuário pelo ID. Garante que o ID do token é um inteiro.
        user = session.scalar(select(User).where(User.id == int(user_id_from_token)))
    except ValueError: # Se user_id_from_token não for um número válido
        raise credentials_exception
    except Exception as e:
        print(f"Erro ao buscar usuário no DB: {e}")
        raise credentials_exception

    if not user:
        raise credentials_exception

    return user
