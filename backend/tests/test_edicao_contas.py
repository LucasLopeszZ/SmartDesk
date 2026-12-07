from app.extensions import db, socketio
from app.models import Usuario, AuditoriaEdicao, Chamado
import pytest


def auth(token):
    return {'Authorization': f'Bearer {token}'}


def dados(**alteracoes):
    return {'nome': 'Nome novo', 'email': 'novo@example.com', 'maquina': 'PC-02',
            'senha_confirmacao': 'senha-tecnico', **alteracoes}


def test_permissoes_e_confirmacao(client, usuarios, tokens):
    uid = usuarios['usuario'].id
    url = f'/api/auth/usuarios/{uid}'
    assert client.patch(url, json=dados()).status_code == 401
    assert client.patch(url, headers=auth(tokens['usuario']), json=dados()).status_code == 403
    assert client.patch(url, headers=auth(tokens['tecnico']), json=dados(senha_confirmacao='errada')).status_code == 403
    assert db.session.get(Usuario, uid).nome == usuarios['usuario'].nome
    assert AuditoriaEdicao.query.count() == 0


def test_edita_nome_email_maquina_sem_afetar_historico(client, usuarios, tokens):
    uid = usuarios['usuario'].id
    db.session.add(Chamado(usuario_id=uid, titulo='Chamado preservado', categoria='rede'))
    db.session.commit()
    response = client.patch(f'/api/auth/usuarios/{uid}', headers=auth(tokens['tecnico']), json=dados())
    assert response.status_code == 200
    assert (response.json['nome'], response.json['email'], response.json['maquina']) == ('Nome novo', 'novo@example.com', 'PC-02')
    assert Chamado.query.filter_by(usuario_id=uid).count() == 1
    registro = AuditoriaEdicao.query.one()
    assert registro.conta_id == uid and 'email' in registro.campos
    assert client.get('/api/chamados', headers=auth(tokens['usuario'])).status_code == 200


def test_senha_revoga_sessoes_http_e_chat_e_novo_login_funciona(client, app, usuarios, tokens):
    uid = usuarios['usuario'].id
    socket = socketio.test_client(app)
    socket.emit('entrar', {'token': tokens['usuario']})
    response = client.patch(f'/api/auth/usuarios/{uid}', headers=auth(tokens['tecnico']), json=dados(nova_senha='nova-senha-segura'))
    assert response.status_code == 200
    assert client.get('/api/chamados', headers=auth(tokens['usuario'])).status_code == 401
    socket.emit('mensagem', {'destinatario_id': usuarios['tecnico'].id, 'texto': 'antiga'})
    assert not socket.is_connected()
    assert client.post('/api/auth/login', json={'email': 'novo@example.com', 'senha': 'senha-usuario'}).status_code == 401
    login = client.post('/api/auth/login', json={'email': 'novo@example.com', 'senha': 'nova-senha-segura'})
    assert login.status_code == 200
    assert client.get('/api/chamados', headers=auth(login.json['access_token'])).status_code == 200
    assert 'nova-senha-segura' not in AuditoriaEdicao.query.one().campos


def test_validacao_de_email_senha_e_protecao(client, usuarios, tokens):
    uid = usuarios['usuario'].id
    url = f'/api/auth/usuarios/{uid}'
    headers = auth(tokens['tecnico'])
    assert client.patch(url, headers=headers, json=dados(email=usuarios['tecnico'].email.upper())).status_code == 409
    assert client.patch(url, headers=headers, json=dados(nova_senha='curta')).status_code == 400
    assert client.patch(url, headers=headers, json=dados(email='usuario@smartdesk.com')).status_code == 403
    protegido = db.session.get(Usuario, uid)
    protegido.email = 'usuario@smartdesk.com'
    db.session.commit()
    assert client.patch(url, headers=headers, json=dados()).status_code == 403
    assert db.session.get(Usuario, uid).email == 'usuario@smartdesk.com'


@pytest.mark.parametrize('email', ['usuario@smartdesk.com', 'Tecnico@SmartDesk.com'])
def test_contas_padrao_nao_podem_ter_nenhum_dado_editado(client, usuarios, tokens, email):
    uid = usuarios['usuario'].id
    usuario = db.session.get(Usuario, uid)
    usuario.email = email
    nome, senha_hash, maquina = usuario.nome, usuario.senha_hash, usuario.maquina
    db.session.commit()
    response = client.patch(f'/api/auth/usuarios/{uid}', headers=auth(tokens['tecnico']),
                            json=dados(email=email, nova_senha='nova-senha-segura'))
    assert response.status_code == 403
    usuario = db.session.get(Usuario, uid)
    assert (usuario.nome, usuario.email, usuario.senha_hash, usuario.maquina) == (nome, email, senha_hash, maquina)
    assert AuditoriaEdicao.query.count() == 0


def test_editando_senha_da_propria_conta_invalida_token(client, usuarios, tokens):
    uid = usuarios['tecnico'].id
    response = client.patch(f'/api/auth/usuarios/{uid}', headers=auth(tokens['tecnico']), json=dados(nova_senha='nova-senha-segura'))
    assert response.status_code == 200
    assert client.get('/api/auth/usuarios', headers=auth(tokens['tecnico'])).status_code == 401
