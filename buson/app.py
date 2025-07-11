from celery import Celery
from fastapi import FastAPI

from buson.routers import alerts, auth, buses, users
from buson.settings import Settings

app = FastAPI()
settings = Settings()

celery_app = Celery('buson', broker=settings.REDIS_URL, backend=settings.REDIS_URL)
celery_app.conf.update(
    task_serializer='json',
    accept_content=['json'],
    result_serializer='json',
    timezone='America/Sao_Paulo',
    enable_utc=True,
    beat_schedule={
        'check-bus-alerts': {
            'task': 'buson.tasks.buson_tasks.check_bus_alerts',
            'schedule': 60.0,  # Execute in 1 minute
        },
        'fetch-bus-data': {
            'task': 'buson.tasks.buson_tasks.fetch_and_store_bus_data',
            'schedule': 120.0,  # Execute in 2 minutes
        },
    },
)
celery_app.autodiscover_tasks(['buson.tasks'])

# Add routers
app.include_router(users.router)
app.include_router(auth.router)
app.include_router(alerts.router)
app.include_router(buses.router)
