import os
from datetime import timedelta

# Config centraliza tudo que muda entre ambientes (dev/produção),
# lido de variáveis de ambiente para nunca ficar senha/segredo no código.
class Config:
    SQLALCHEMY_DATABASE_URI = os.environ.get('DATABASE_URL', 'sqlite:///smartdesk.db')
    SQLALCHEMY_TRACK_MODIFICATIONS = False

    JWT_SECRET_KEY = os.environ.get('JWT_SECRET_KEY', 'troque-essa-chave-em-producao')
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(hours=8)

    CORS_ORIGINS = os.environ.get('CORS_ORIGINS', '*')
