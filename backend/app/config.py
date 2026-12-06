import os
from datetime import timedelta
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
INSTANCE_DB = BASE_DIR / 'instance' / 'smartdesk.db'

# Config centraliza tudo que muda entre ambientes (dev/produção),
# lido de variáveis de ambiente para nunca ficar senha/segredo no código.
class Config:
    # Normaliza o armazenamento do SQLite no repositório do backend, sem
    # depender do diretório de trabalho corrente do shell.
    raw_db = os.environ.get('DATABASE_URL', f'sqlite:///{INSTANCE_DB}')
    if raw_db == 'sqlite:///smartdesk.db':
        raw_db = f'sqlite:///{INSTANCE_DB}'

    SQLALCHEMY_DATABASE_URI = raw_db
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    # Detecta conexões encerradas enquanto estavam ociosas no pool.
    SQLALCHEMY_ENGINE_OPTIONS = {'pool_pre_ping': True}

    JWT_SECRET_KEY = os.environ.get('JWT_SECRET_KEY')
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(hours=8)

    CORS_ORIGINS = [origin.strip() for origin in os.environ.get('CORS_ORIGINS', '').split(',') if origin.strip()]
    MAX_CONTENT_LENGTH = 64 * 1024
