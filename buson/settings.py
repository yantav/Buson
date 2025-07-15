from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file='.env', env_file_encoding='utf-8')

    # Buson
    PROJECT_NAME: str

    # Database
    DATABASE_URL: str

    # JWT
    SECRET_KEY: str
    ALGORITHM: str
    ACCESS_TOKEN_EXPIRE_MINUTES: int

    # Rio Bus API
    API_URL: str

    # Redis
    REDIS_URL: str

    # Email
    EMAIL_HOST: str
    EMAIL_PORT: int
    EMAIL_USERNAME: str
    EMAIL_PASSWORD: str
    SENDER_EMAIL: str

    # App
    debug: bool = True

    #KEY API GOOGLE MAPS
    Maps_API_KEY: str

settings = Settings()
