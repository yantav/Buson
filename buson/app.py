from fastapi import FastAPI

# from celery import Celery
from buson.routers import auth, lines, schedules, stops, users

app = FastAPI()

# celery_app = Celery("buson", broker="redis://localhost:6379/0")
# celery_app.autodiscover_tasks(["buson.tasks"])

app.include_router(users.router)
app.include_router(auth.router)
app.include_router(lines.router)
app.include_router(stops.router)
app.include_router(schedules.router)
