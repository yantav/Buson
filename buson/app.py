import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from buson.routers import alerts, auth, buses, users
from buson.settings import Settings


app = FastAPI()
settings = Settings()

# Configurar CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Add routers
app.include_router(users.router)
app.include_router(auth.router)
app.include_router(alerts.router)
app.include_router(buses.router)


Maps_API_KEY = os.getenv("Maps_API_KEY")
if not Maps_API_KEY:
    raise ValueError("Maps_API_KEY não definida nas variáveis de ambiente.")
