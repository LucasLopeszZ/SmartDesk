import os
import pytest

# 1. Define as variáveis no ambiente ANTES de qualquer importação
CHAVE_VALIDA = '32_caracteres_aleatorios12345678'
os.environ['JWT_SECRET_KEY'] = CHAVE_VALIDA
os.environ['DATABASE_URL'] = 'sqlite:///:memory:'
os.environ['CORS_ORIGINS'] = 'http://localhost:3000'

# 2. Importa o Config e garante que o atributo da classe receba a chave válida
from app.config import Config
Config.JWT_SECRET_KEY = CHAVE_VALIDA

from app import create_app
from app.extensions import db
from app.models import Usuario
from flask_jwt_extended import create_access_token


@pytest.fixture
def app():
    # Garante que Config.JWT_SECRET_KEY esteja sempre correto a cada execução da fixture
    Config.JWT_SECRET_KEY = CHAVE_VALIDA
    
    app = create_app()
    app.config.update({
        'TESTING': True,
        'SQLALCHEMY_DATABASE_URI': 'sqlite:///:memory:'
    })

    with app.app_context():
        db.create_all()
        yield app
        db.session.remove()
        db.drop_all()


@pytest.fixture
def client(app):
    return app.test_client()


@pytest.fixture
def test_user(app):
    user = Usuario(
        nome="Usuario Teste",
        email="teste@empresa.com",
        papel="usuario",
        maquina="DESKTOP-TESTE"
    )
    user.set_senha("uma_senha_ai")
    db.session.add(user)
    db.session.commit()
    return user


@pytest.fixture
def auth_header(app, test_user):
    token = create_access_token(identity=str(test_user.id), additional_claims={'papel': test_user.papel})
    return {'Authorization': f'Bearer {token}'}