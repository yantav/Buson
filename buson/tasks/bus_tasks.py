import asyncio
from datetime import datetime

from buson.app import celery_app
from buson.database import SessionLocal
from buson.models import BusAlert
from buson.utils.alert_service import AlertService
from buson.utils.bus_service import BusService
from buson.utils.email_service import EmailService


def get_db_session():
    session = SessionLocal()
    try:
        return session
    finally:
        pass  # Não fechar aqui, será fechado no finally das tasks


@celery_app.task
async def check_bus_alerts():
    # Task to check proximity alerts
    session = get_db_session()

    try:
        alert_service = AlertService(session)
        bus_service = BusService(session)

        # Search all alerts
        all_alerts = alert_service.get_all_alerts()

        for alert in all_alerts:
            # Check time range
            current_time = datetime.now().time()
            if not (alert.start_time <= current_time <= alert.end_time):
                continue

            # Search for bus on the alert line
            recent_buses = bus_service.get_recent_positions(alert.line, minutes=5)

            for bus in recent_buses:
                # Calcular tempo estimado de chegada
                eta_minutes = await bus_service.calculate_eta(
                    bus.latitude, bus.longitude, alert.stop_latitude, alert.stop_longitude, alert.line
                )
                start_range = 5
                end_range = 10
                # Send email if bus arrives in 10 min
                if start_range <= eta_minutes <= end_range:  # Between 5 e 10 min
                    asyncio.run(send_bus_alert_email(alert, eta_minutes))
                    print(f'Alerta enviado para {alert.user.email} - Linha {alert.line} - ETA: {eta_minutes}min')

    except Exception as e:
        print(f'Erro ao processar alertas: {e}')

    finally:
        session.close()


@celery_app.task
def fetch_and_store_bus_data():
    # Task to search and bus store data
    session = get_db_session()

    try:
        bus_service = BusService(session)

        # Search API data
        loop = asyncio.new_event_loop()
        asyncio.set_event_loop(loop)
        api_data = loop.run_until_complete(bus_service.fetch_bus_positions())
        loop.close()

        # Save in database
        if api_data:
            bus_service.save_bus_positions(api_data)
            print(f'Salvos {len(api_data)} registros de posições de ônibus')

    except Exception as e:
        print(f'Erro ao buscar dados dos ônibus: {e}')

    finally:
        session.close()


async def send_bus_alert_email(alert: BusAlert, eta_minutes):
    # Task to send alert e-mail
    try:
        email_service = EmailService()
        await email_service.send_bus_alert(
            user_name=alert.user.username,
            user_email=alert.user.email,
            line=alert.line,
            stop_nome=alert.stop_name,
            estimated_time=eta_minutes,
        )
    except Exception as e:
        print(f'Erro ao enviar email: {e}')
