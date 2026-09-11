import os

import pytest

os.environ['DATABASE_URL'] = 'sqlite:///:memory:'
os.environ['JWT_SECRET_KEY'] = 'chave-de-teste-com-tamanho-seguro-para-jwt'

from app import create_app
from app.extensions import db, limiter
from app.models import Usuario


@pytest.fixture()
def app():
    application = create_app()
    application.config.update(TESTING=True)
    limiter.reset()

    with application.app_context():
        yield application
        db.session.remove()
        db.drop_all()


@pytest.fixture()
def client(app):
    return app.test_client()


@pytest.fixture()
def usuarios(app):
    with app.app_context():
        tecnico = Usuario(nome='Ana', email='ana@example.com', papel='tecnico')
        tecnico.set_senha('senha-tecnico')
        usuario = Usuario(
            nome='Bruno',
            email='bruno@example.com',
            papel='usuario',
            maquina='BRUNO-PC',
        )
        usuario.set_senha('senha-usuario')
        db.session.add_all([tecnico, usuario])
        db.session.commit()
        db.session.refresh(tecnico)
        db.session.refresh(usuario)
        db.session.expunge_all()
        return {'tecnico': tecnico, 'usuario': usuario}


def login(client, email, senha):
    resposta = client.post(
        '/api/auth/login',
        json={'email': email, 'senha': senha},
    )
    return resposta.get_json()['access_token']


@pytest.fixture()
def tokens(client, usuarios):
    return {
        papel: login(client, pessoa.email, senha)
        for papel, pessoa, senha in (
            ('tecnico', usuarios['tecnico'], 'senha-tecnico'),
            ('usuario', usuarios['usuario'], 'senha-usuario'),
        )
    }