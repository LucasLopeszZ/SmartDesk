from datetime import timedelta
import pytest
from flask_jwt_extended import create_access_token
from app import create_app
from app.config import Config
from app.extensions import socketio, db
from app.models import Mensagem, Usuario


def auth(token):
    return {'Authorization': f'Bearer {token}'}


def test_chat_rejects_unauthenticated_sender(app, usuarios):
    client = socketio.test_client(app)
    client.emit('mensagem', {'remetente_id': usuarios['tecnico'].id, 'destinatario_id': usuarios['usuario'].id, 'texto': 'forjada'})
    assert not client.is_connected()
    assert Mensagem.query.count() == 0


def test_logout_revoga_token_em_http_e_socket(app, client, usuarios, tokens):
    token = tokens['usuario']
    chat = socketio.test_client(app)
    chat.emit('entrar', {'token': token})
    assert client.post('/api/auth/logout', headers=auth(token)).status_code == 200
    assert client.get('/api/chamados', headers=auth(token)).status_code == 401
    chat.emit('mensagem', {'destinatario_id': usuarios['tecnico'].id, 'texto': 'bloqueada'})
    assert not chat.is_connected()
    assert Mensagem.query.count() == 0
    assert client.get('/api/chamados', headers=auth(tokens['tecnico'])).status_code == 200


def test_limite_do_chat_socket_por_usuario(app, usuarios, tokens):
    chat = socketio.test_client(app)
    chat.emit('entrar', {'token': tokens['usuario']})
    for _ in range(60):
        resposta = chat.emit('mensagem', {'destinatario_id': usuarios['tecnico'].id, 'texto': 'teste'}, callback=True)
        assert resposta['ok'] is True
    resposta = chat.emit('mensagem', {'destinatario_id': usuarios['tecnico'].id, 'texto': 'excesso'}, callback=True)
    assert resposta['ok'] is False
    assert Mensagem.query.count() == 60
    chat.disconnect()


def test_chat_uses_authenticated_sender(app, usuarios, tokens):
    client = socketio.test_client(app)
    client.emit('entrar', {'token': tokens['usuario']})
    client.emit('mensagem', {'remetente_id': usuarios['tecnico'].id, 'destinatario_id': usuarios['tecnico'].id, 'texto': 'legitima'})
    message = Mensagem.query.one()
    assert message.remetente_id == usuarios['usuario'].id
    assert any(event['name'] == 'mensagem' for event in client.get_received())
    client.disconnect()


def test_chat_rejects_invalid_payload_and_recipient(app, usuarios, tokens):
    client = socketio.test_client(app)
    client.emit('entrar', {'token': tokens['usuario']})
    for data in [None, [], {'texto': ['x']}, {'destinatario_id': 9999, 'texto': 'oi'}, {'destinatario_id': usuarios['tecnico'].id, 'texto': 'x' * 4001}]:
        client.emit('mensagem', data)
    assert Mensagem.query.count() == 0
    client.disconnect()


def test_chat_cannot_switch_identity(app, usuarios, tokens):
    client = socketio.test_client(app)
    client.emit('entrar', {'token': tokens['usuario']})
    client.emit('entrar', {'token': tokens['tecnico']})
    client.emit('mensagem', {'destinatario_id': usuarios['tecnico'].id, 'texto': 'oi'})
    assert Mensagem.query.one().remetente_id == usuarios['usuario'].id
    client.disconnect()


def test_chat_rechecks_expiration(app, usuarios, monkeypatch):
    import app.chat.socket_events as events
    token = create_access_token(identity=str(usuarios['usuario'].id), additional_claims={'papel': 'usuario'})
    client = socketio.test_client(app)
    client.emit('entrar', {'token': token})
    def expired(_token):
        raise ValueError('expired')
    monkeypatch.setattr(events, 'decode_token', expired)
    client.emit('mensagem', {'destinatario_id': usuarios['tecnico'].id, 'texto': 'oi'})
    assert not client.is_connected()
    assert Mensagem.query.count() == 0


@pytest.mark.parametrize('data', [[], None, {'email': []}, {'senha': 123}, {'email': 'a' * 121}])
def test_login_validates_types(client, data):
    assert client.post('/api/auth/login', json=data).status_code == 400


def test_login_throttles_attempts(client):
    responses = [client.post('/api/auth/login', json={'email': 'x@example.com', 'senha': 'errada'}) for _ in range(6)]
    assert responses[-1].status_code == 429


def test_tentativas_de_uma_origem_nao_bloqueiam_outra(client):
    for i in range(61):
        client.post('/api/auth/login', json={'email': f'a{i}@example.com', 'senha': 'errada'},
                    environ_base={'REMOTE_ADDR': '192.0.2.1'})
    resposta = client.post('/api/auth/login', json={'email': 'outra@example.com', 'senha': 'errada'},
                           environ_base={'REMOTE_ADDR': '192.0.2.2'})
    assert resposta.status_code == 401


def test_rejects_weak_password(client, tokens):
    response = client.post('/api/auth/usuarios', headers=auth(tokens['tecnico']), json={'nome': 'Teste', 'email': 'test@example.com', 'senha': '123', 'papel': 'usuario'})
    assert response.status_code == 400


def test_unknown_role_cannot_read_all_calls(app, client, usuarios):
    token = create_access_token(identity=str(usuarios['usuario'].id), additional_claims={'papel': 'invalido'})
    assert client.get('/api/chamados', headers=auth(token)).status_code != 200


def test_deleted_user_token_rejected(app, client, usuarios, tokens):
    db.session.delete(db.session.get(Usuario, usuarios['usuario'].id))
    db.session.commit()
    assert client.get('/api/chamados', headers=auth(tokens['usuario'])).status_code != 200


def test_requires_secret(monkeypatch):
    monkeypatch.setattr(Config, 'JWT_SECRET_KEY', 'short')
    with pytest.raises(RuntimeError, match='JWT_SECRET_KEY'):
        create_app()


def test_render_rejects_sqlite(monkeypatch):
    monkeypatch.setenv('RENDER', 'true')
    with pytest.raises(RuntimeError, match='PostgreSQL'):
        create_app()


def test_body_size_limited(client):
    assert client.post('/api/auth/login', json={'senha': 'x' * 70000}).status_code == 413


def test_expired_idle_socket_cannot_receive(app, usuarios, tokens):
    recipient = socketio.test_client(app)
    recipient.emit('entrar', {'token': tokens['tecnico']})
    recipient.get_received()
    sid = next(iter(app.extensions['chat_connections']))
    app.extensions['chat_connections'][sid] = create_access_token(identity=str(usuarios['tecnico'].id), additional_claims={'papel': 'tecnico'}, expires_delta=timedelta(seconds=-1))
    sender = socketio.test_client(app)
    sender.emit('entrar', {'token': tokens['usuario']})
    sender.emit('mensagem', {'destinatario_id': usuarios['tecnico'].id, 'texto': 'privado'})
    assert not recipient.is_connected()
    assert Mensagem.query.count() == 1
    sender.disconnect()


def test_only_public_frontend_assets_are_served(client):
    assert client.get('/login.html').status_code == 200
    assert client.get('/shared/api.js').status_code == 200
    assert client.get('/shared/senha.js').status_code == 200
    for asset in ('shared/visual.css', 'shared/visual.js', 'shared/img/logo.png'):
        assert client.get('/' + asset).status_code == 200
    assert client.get('/tests/api.test.js').status_code == 404
    assert client.get('/package.json').status_code == 404


def test_local_fontawesome_assets_are_public_but_other_vendor_files_are_not(client):
    prefix = '/shared/vendor/fontawesome/'
    for asset in ('css/fontawesome.min.css', 'css/solid.min.css',
                  'webfonts/fa-solid-900.woff2', 'LICENSE.txt'):
        response = client.get(prefix + asset)
        assert response.status_code == 200
        assert response.data
    assert client.get(prefix + 'css/solid.min.css').mimetype == 'text/css'
    assert client.get(prefix + 'webfonts/fa-solid-900.woff2').data[:4] == b'wOF2'
    assert client.get(prefix + 'metadata/icons.json').status_code == 404
    assert client.get(prefix + '../../api.js').status_code == 404
