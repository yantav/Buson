from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText

import aiosmtplib
from jinja2 import Template

from buson.settings import settings


class EmailService:
    def __init__(self):
        self.EMAIL_HOST = settings.EMAIL_HOST
        self.EMAIL_PORT = settings.EMAIL_PORT
        self.EMAIL_USERNAME = settings.EMAIL_USERNAME
        self.EMAIL_PASSWORD = settings.EMAIL_PASSWORD
        self.SENDER_EMAIL = settings.SENDER_EMAIL

    async def send_email(self, to_email: str, subject: str, html_content: str):
        # Send email using aiosmtplib
        try:
            message = MIMEMultipart('alternative')
            message['Subject'] = subject
            message['From'] = self.SENDER_EMAIL
            message['To'] = to_email

            html_part = MIMEText(html_content, 'html')
            message.attach(html_part)

            await aiosmtplib.send(
                message,
                hostname=self.EMAIL_HOST,
                port=self.EMAIL_PORT,
                start_tls=True,
                username=self.EMAIL_USERNAME,
                password=self.EMAIL_PASSWORD,
            )
            print(f'Email enviado para {to_email}')
            return True
        except Exception as e:
            print(f'Erro ao enviar email: {e}')
            return False

    async def send_bus_alert(self, user_name: str, user_email: str, line: str, stop_nome: str, estimated_time: int):
        # Sends bus proximity alert
        template = Template("""
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <title>Alerta de Ônibus - Rio Bus Tracker</title>
            <style>
                body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background-color: #f5f5f5; }
                .container {
                    max-width: 600px; margin: 0 auto; background-color: white; border-radius: 8px;
                    overflow: hidden; box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
                }
                .header { background-color: #2563eb; color: white; padding: 20px; text-align: center; }
                .content { padding: 30px; }
                .alert-box {
                    background-color: #fef3c7; border-left: 4px solid #f59e0b;
                    padding: 15px; margin: 20px 0; border-radius: 4px;
                }
                .footer {
                    background-color: #f8f9fa; padding: 20px;
                    text-align: center; color: #6b7280; font-size: 14px;
                }
                .btn {
                    display: inline-block; background-color: #2563eb; color: white;
                    padding: 12px 24px; text-decoration: none; border-radius: 6px; margin-top: 20px;
                }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>🚌 Rio Bus Tracker</h1>
                    <p>Alerta de Proximidade</p>
                </div>
                <div class="content">
                    <h2>Olá, {{ user_name }}!</h2>
                    <p>Seu ônibus está chegando!</p>

                    <div class="alert-box">
                        <h3>⚠️ Alerta de Proximidade</h3>
                        <p><strong>Linha:</strong> {{ line }}</p>
                        <p><strong>Ponto:</strong> {{ stop_nome }}</p>
                        <p><strong>Tempo Estimado:</strong> {{ estimated_time }} minutos</p>
                    </div>

                    <p>
                        Prepare-se para embarcar! O ônibus da linha <strong>{{ line }}</strong>
                        chegará ao ponto <strong>{{ stop_nome }}</strong>
                        em aproximadamente <strong>{{ estimated_time }} minutos</strong>.
                    </p>

                    <p>
                        Este é um alerta automático baseado na posição atual do veículo
                        e pode sofrer variações devido ao trânsito.
                    </p>
                </div>
                <div class="footer">
                    <p>Rio Bus Tracker - Sistema de Monitoramento de Ônibus</p>
                    <p>Este é um email automático, não responda.</p>
                </div>
            </div>
        </body>
        </html>
        """)

        html_content = template.render(
            user_name=user_name, line=line, stop_nome=stop_nome, estimated_time=estimated_time
        )

        subject = f'🚌 Ônibus da linha {line} chegando em {estimated_time} min!'

        return await self.send_email(user_email, subject, html_content)
