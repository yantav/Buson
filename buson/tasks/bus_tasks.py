from datetime import datetime
from contextlib import contextmanager

from buson.celery_config import celery_app
from buson.database import SessionLocal
from buson.utils.alert_service import AlertService
from buson.utils.bus_service import BusService
from buson.utils.email_service import EmailService

@contextmanager
def get_db_session():
    session = SessionLocal()
    try:
        yield session
    finally:
        session.close()

@celery_app.task
def send_bus_alert_email(alert_data: dict, eta_minutes: int):
    # Task to send alert e-mail
    try:
        email_service = EmailService()
        email_service.send_bus_alert(
            user_name=alert_data['user']['username'],
            user_email=alert_data['user']['email'],
            line=alert_data['line'],
            stop_nome=alert_data['stop_name'],
            estimated_time=eta_minutes,
        )
        print(f'Email de alerta enviado para {alert_data['user']['email']} - Linha {alert_data['line']}')
    except Exception as e:
        print(f'Erro ao enviar email: {e}')


@celery_app.task
def check_bus_alerts():
    # Task to check proximity alerts
    session = None

    try:
        with get_db_session() as session:
            alert_service = AlertService(session)
            bus_service = BusService(session)

            # Search all alerts
            all_alerts = alert_service.get_all_alerts()

            for alert in all_alerts:
                # Check time range
                current_time = datetime.now().time()

                start_time_obj = datetime.strptime(str(alert.start_time), '%H:%M:%S').time()
                end_time_obj = datetime.strptime(str(alert.end_time), '%H:%M:%S').time()

                if not (start_time_obj <= current_time <= end_time_obj):
                    continue

                # Search for bus on the alert line
                recent_buses = bus_service.get_line_positions(alert.line, minutes=5)

                for bus in recent_buses:
                    # Calcular tempo estimado de chegada
                    eta_minutes = bus_service.calculate_eta(
                        bus.latitude, bus.longitude, alert.stop_latitude, alert.stop_longitude, alert.line
                    )
                    if eta_minutes is None:
                        print(f"ETA não calculado para ônibus {bus.order} da linha {alert.line}. Pulando alerta.")
                        continue

                    start_range = 1
                    end_range = 10
                    # Send email if bus arrives in 10 min
                    if start_range <= eta_minutes <= end_range:  # Between 1 e 10 min
                        #Converting dictionary by serialization
                        alert_data_for_task = {
                            "id": alert.id,
                            "line": alert.line,
                            "stop_name": alert.stop_name,
                            "stop_latitude": alert.stop_latitude,
                            "stop_longitude": alert.stop_longitude,
                            "start_time": str(alert.start_time), # Converte time para string
                            "end_time": str(alert.end_time),     # Converte time para string
                            "user": {
                                "id": alert.user.id,
                                "username": alert.user.username,
                                "email": alert.user.email,
                            }
                        }
                        send_bus_alert_email.delay(alert_data_for_task, eta_minutes)
                        print(f'Alerta enviado para {alert.user.email} - Linha {alert.line} - ETA: {eta_minutes}min')

    except Exception as e:
        print(f'Erro ao processar alertas: {e}')



@celery_app.task
def fetch_and_store_bus_data():
    # Task to search and bus store data
    session = None

    try:
        with get_db_session() as session:
            bus_service = BusService(session)

            # Search API data
            api_data = (bus_service.fetch_bus_positions_api())
            
            # Save in database
            if api_data:
                bus_service.save_bus_positions(api_data)
                print(f'Salvos {len(api_data)} registros de posições de ônibus')

    except Exception as e:
        print(f'Erro ao buscar dados dos ônibus: {e}')
