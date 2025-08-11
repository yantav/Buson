import os
from celery import Celery
from dotenv import load_dotenv
from buson.tasks import bus_tasks

# Carrega as variáveis de ambiente primeiro
load_dotenv()

# Obtém as URLs do Redis das variáveis de ambiente
REDIS_URL = os.getenv("REDIS_URL", "redis://redis:6379/0")

# Inicializa a instância do Celery
celery_app = Celery('buson', broker=REDIS_URL, backend=REDIS_URL)

# Configurações do Celery
celery_app.conf.update(
    task_serializer='json',
    accept_content=['json'],
    result_serializer='json',
    timezone='America/Sao_Paulo',
    enable_utc=True,
    beat_schedule={
        'check-bus-alerts': {
            'task': 'buson.tasks.bus_tasks.check_bus_alerts',
            'schedule': 60.0, # Execute a cada 1 minuto
        },
        'fetch-bus-data': {
            'task': 'buson.tasks.bus_tasks.fetch_and_store_bus_data',
            'schedule': 60.0, # Execute a cada 1 minutos
        },
    },

    imports=['buson.tasks.bus_tasks'], 
)

# Para ambientes de desenvolvimento, para ver as tarefas registradas
if __name__ == '__main__':
    celery_app.worker_main(['worker', '--loglevel=info'])