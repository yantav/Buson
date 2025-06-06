from fastapi import FastAPI

from buson.routers import auth, lines, schedules, stops, users

app = FastAPI()

app.include_router(users.router)
app.include_router(auth.router)
app.include_router(lines.router)
app.include_router(stops.router)
app.include_router(schedules.router)
