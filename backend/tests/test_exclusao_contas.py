import pytest
from flask_jwt_extended import create_access_token
from app.extensions import db, socketio
from app.models import Usuario, Chamado, Procedimento, Mensagem, EventoOffline, ContaExcluida


def auth(token):
    return {'Authorization': f'Bearer {token}'}


def test_exclusao_exige_tecnico(client, usuarios, tokens):
    url = f"/api/auth/usuarios/{usuarios['tecnico'].id}"
    assert client.delete(url).status_code == 401
    assert client.delete(url, headers=auth(tokens['usuario'])).status_code == 403
    assert Usuario.query.count() == 2


def test_propria_conta_e_conta_inexistente(client, usuarios, tokens):
    headers = auth(tokens['tecnico'])
    assert client.delete(f"/api/auth/usuarios/{usuarios['tecnico'].id}", headers=headers).status_code == 409
    assert client.delete('/api/auth/usuarios/99999', headers=headers).status_code == 404
    assert Usuario.query.count() == 2


@pytest.mark.parametrize('tipo', ['chamado', 'procedimento', 'enviada', 'recebida', 'offline'])
def test_preserva_conta_com_historico(client, usuarios, tokens, tipo):
    uid, tid = usuarios['usuario'].id, usuarios['tecnico'].id
    registros = {
        'chamado': lambda: Chamado(usuario_id=uid, titulo='Teste', categoria='rede'),
        'procedimento': lambda: Procedimento(usuario_id=uid, tipo='testar-conexao'),
        'enviada': lambda: Mensagem(remetente_id=uid, destinatario_id=tid, texto='Teste'),
        'recebida': lambda: Mensagem(remetente_id=tid, destinatario_id=uid, texto='Teste'),
        'offline': lambda: EventoOffline(usuario_id=uid, evento_id='evento-teste', recurso='chamados', digest='abc', resposta={}),
    }
    registro = registros[tipo]()
    db.session.add(registro)
    db.session.commit()
    response = client.delete(f'/api/auth/usuarios/{uid}', headers=auth(tokens['tecnico']))
    assert response.status_code == 409
    assert 'histórico' in response.json['erro']
    assert db.session.get(Usuario, uid) is not None
    assert db.session.query(type(registro)).count() == 1
    assert ContaExcluida.query.count() == 0


def test_exclui_conta_sem_historico_e_bloqueia_acessos(client, app, usuarios, tokens):
    uid = usuarios['usuario'].id
    chat = socketio.test_client(app)
    chat.emit('entrar', {'token': tokens['usuario']})
    assert client.delete(f'/api/auth/usuarios/{uid}', headers=auth(tokens['tecnico'])).status_code == 200
    assert db.session.get(Usuario, uid) is None
    assert uid not in [u['id'] for u in client.get('/api/auth/usuarios', headers=auth(tokens['tecnico'])).json]
    assert client.post('/api/auth/login', json={'email': usuarios['usuario'].email, 'senha': 'senha-usuario'}).status_code == 401
    assert client.get('/api/chamados', headers=auth(tokens['usuario'])).status_code in (401, 400)
    chat.emit('mensagem', {'destinatario_id': usuarios['tecnico'].id, 'texto': 'Teste'})
    assert not chat.is_connected()
    assert Mensagem.query.count() == 0


def test_token_antigo_nao_acessa_id_reutilizado(client, app, usuarios, tokens):
    uid = usuarios['usuario'].id
    antigo = create_access_token(identity=str(uid), additional_claims={'papel': 'usuario'})
    assert client.delete(f'/api/auth/usuarios/{uid}', headers=auth(tokens['tecnico'])).status_code == 200
    nova = Usuario(id=uid, nome='Nova conta', email='nova@example.com', papel='usuario')
    nova.set_senha('nova-senha')
    db.session.add(nova)
    db.session.commit()
    for token in (antigo, tokens['usuario']):
        assert client.get('/api/chamados', headers=auth(token)).status_code in (400, 401)
        chat = socketio.test_client(app)
        chat.emit('entrar', {'token': token})
        assert not chat.is_connected()
    novo = client.post('/api/auth/login', json={'email': nova.email, 'senha': 'nova-senha'}).json['access_token']
    assert client.get('/api/chamados', headers=auth(novo)).status_code == 200


def test_tecnico_pode_excluir_outro_tecnico_sem_historico(client, usuarios, tokens):
    outro = Usuario(nome='Outro técnico', email='outro@example.com', papel='tecnico')
    outro.set_senha('senha-teste')
    db.session.add(outro)
    db.session.commit()
    uid = outro.id
    assert client.delete(f'/api/auth/usuarios/{uid}', headers=auth(tokens['tecnico'])).status_code == 200
    assert Usuario.query.filter_by(papel='tecnico').count() == 1


def test_falha_de_integridade_reverte_exclusao(client, usuarios, tokens, monkeypatch):
    from sqlalchemy.exc import IntegrityError
    uid = usuarios['usuario'].id

    def falhar():
        raise IntegrityError('DELETE', {}, Exception('referência concorrente'))

    monkeypatch.setattr(db.session, 'commit', falhar)
    response = client.delete(f'/api/auth/usuarios/{uid}', headers=auth(tokens['tecnico']))
    assert response.status_code == 409
    assert db.session.get(Usuario, uid) is not None
    assert db.session.get(ContaExcluida, uid) is None
