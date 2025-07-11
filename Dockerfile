FROM python:3.13-slim
# Configurar Poetry para não criar ambiente virtual
ENV POETRY_VIRTUALENVS_CREATE=false

WORKDIR /app

# Instalar dependências do sistema
RUN apt-get update && apt-get install -y \
    gcc \
    postgresql-client \
    && rm -rf /var/lib/apt/lists/*

# Instalar Poetry
RUN pip install poetry

# Copiar arquivos de configuração do Poetry
COPY pyproject.toml poetry.lock* ./

# Limitar o Poetry para usar 10 workers ao instalar pacotes
RUN poetry config installer.max-workers 10

# Instalar dependências
RUN poetry install --no-root

# Copiar código da aplicação
COPY . .

# Expor porta
EXPOSE 8000

# Comando padrão
CMD ["uvicorn", "buson.app:app", "--host", "0.0.0.0", "--port", "8000"]