import asyncio
from email_service import EmailService

# Importe a classe EmailService
email_service = EmailService()

async def test_send_alert_email():
    # Dados de teste
    user_name = "Yan Tavares"
    user_email = "yantavares11.yt@gmail.com"
    line = "409"
    stop_name = "Ponto de Ônibus A"
    estimated_time = 6
    
    print(f"Tentando enviar um e-mail de teste para {user_email}...")
    success = await email_service.send_bus_alert(
        user_name=user_name,
        user_email=user_email,
        line=line,
        stop_nome=stop_name,
        estimated_time=estimated_time
    )

    if success:
        print("Teste de e-mail concluído. Verifique sua caixa de entrada!")
    else:
        print("O teste de e-mail falhou. Verifique os logs de erro acima e a sua configuração no settings.py.")

if __name__ == "__main__":
    asyncio.run(test_send_alert_email())