from app.extensions import socketio, db
from app.models import Mensagem
from sqlalchemy.exc import SQLAlchemyError


def test_chat_ack_confirms_saved_message(app, usuarios, tokens):
    client = socketio.test_client(app)
    client.emit('entrar', {'token': tokens['usuario']})
    response = client.emit('mensagem', {'destinatario_id': usuarios['tecnico'].id, 'texto': ' ajuda '}, callback=True)
    assert response['ok'] is True
    assert response['mensagem']['id'] == Mensagem.query.one().id
    assert response['mensagem']['texto'] == 'ajuda'
    client.disconnect()


def test_chat_ack_rejects_oversized_message(app, usuarios, tokens):
    client = socketio.test_client(app)
    client.emit('entrar', {'token': tokens['usuario']})
    response = client.emit('mensagem', {'destinatario_id': usuarios['tecnico'].id, 'texto': 'x' * 4001}, callback=True)
    assert response['ok'] is False
    assert '4000' in response['erro']
    assert Mensagem.query.count() == 0
    client.disconnect()


def test_chat_ack_reports_database_failure_and_rolls_back(app, usuarios, tokens, monkeypatch):
    client = socketio.test_client(app)
    client.emit('entrar', {'token': tokens['usuario']})
    def fail():
        raise SQLAlchemyError('database unavailable')
    monkeypatch.setattr(db.session, 'commit', fail)
    response = client.emit('mensagem', {'destinatario_id': usuarios['tecnico'].id, 'texto': 'ajuda'}, callback=True)
    assert response['ok'] is False
    assert Mensagem.query.count() == 0
    client.disconnect()
