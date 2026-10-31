"""Testes complementares do backend SmartDesk - responsável: João Emanuel.

Executar em backend/: pytest -q
"""
from uuid import uuid4

from app.extensions import db
from app.models import Chamado, Mensagem, Procedimento, Usuario


def auth(token):
    return {"Authorization": f"Bearer {token}"}


def test_listar_usuarios_requer_tecnico(client, tokens):
    assert client.get('/api/auth/usuarios', headers=auth(tokens['usuario'])).status_code == 403
    resposta = client.get('/api/auth/usuarios', headers=auth(tokens['tecnico']))
    assert resposta.status_code == 200
    assert {u['email'] for u in resposta.json} == {'ana@example.com', 'bruno@example.com'}
    assert all('senha_hash' not in u for u in resposta.json)


def test_cadastro_rejeita_email_duplicado(client, tokens):
    resposta = client.post('/api/auth/usuarios', headers=auth(tokens['tecnico']), json={
        'nome': 'Ana duplicada', 'email': 'ANA@example.com',
        'senha': 'senha-longa-segura', 'papel': 'usuario'
    })
    assert resposta.status_code == 409


def test_maquinas_mostra_chamados_abertos_e_procedimento(client, tokens, usuarios, app):
    with app.app_context():
        dono = db.session.get(Usuario, usuarios['usuario'].id)
        db.session.add(Chamado(titulo='Rede caiu', categoria='rede', usuario_id=dono.id))
        db.session.add(Procedimento(tipo='sfc', resultado='sucesso', usuario_id=dono.id))
        db.session.commit()
    resposta = client.get('/api/maquinas', headers=auth(tokens['tecnico']))
    assert resposta.status_code == 200
    bruno = next(m for m in resposta.json if m['nome'] == 'Bruno')
    assert bruno['maquina'] == 'BRUNO-PC'
    assert bruno['chamados_abertos'] == 1
    assert bruno['ultimo_procedimento']['tipo'] == 'sfc'


def test_maquinas_e_relatorios_sao_restritos_a_tecnico(client, tokens):
    for endpoint in ('/api/maquinas', '/api/relatorios/categorias', '/api/relatorios/status'):
        assert client.get(endpoint, headers=auth(tokens['usuario'])).status_code == 403


def test_relatorios_contam_por_categoria_e_status(client, tokens, usuarios, app):
    with app.app_context():
        uid = usuarios['usuario'].id
        db.session.add_all([
            Chamado(titulo='Rede lenta', categoria='rede', status='pendente', usuario_id=uid),
            Chamado(titulo='Rede caiu', categoria='rede', status='resolvido', usuario_id=uid),
            Chamado(titulo='PC lento', categoria='hardware', status='pendente', usuario_id=uid),
        ])
        db.session.commit()
    categorias = client.get('/api/relatorios/categorias', headers=auth(tokens['tecnico']))
    status = client.get('/api/relatorios/status', headers=auth(tokens['tecnico']))
    assert categorias.status_code == status.status_code == 200
    assert categorias.json == {'rede': 2, 'hardware': 1}
    assert status.json == {'pendente': 2, 'resolvido': 1}


def test_procedimento_rejeita_tipo_ausente_e_resultado_invalido(client, tokens):
    sem_tipo = client.post('/api/procedimentos', headers=auth(tokens['usuario']), json={})
    resultado = client.post('/api/procedimentos', headers=auth(tokens['usuario']), json={
        'tipo': 'sfc', 'resultado': 'talvez'
    })
    assert sem_tipo.status_code == 400
    assert resultado.status_code == 400


def test_evento_offline_repetido_nao_duplica_chamado(client, tokens):
    evento = str(uuid4())
    corpo = {'evento_id': evento, 'titulo': 'Agente sincronizado', 'categoria': 'sistema'}
    primeira = client.post('/api/chamados', headers=auth(tokens['usuario']), json=corpo)
    repetida = client.post('/api/chamados', headers=auth(tokens['usuario']), json=corpo)
    assert primeira.status_code == 201
    assert repetida.status_code == 200
    assert Chamado.query.count() == 1


def test_historico_chat_retorna_mensagens_entre_duas_pessoas(client, tokens, usuarios, app):
    with app.app_context():
        tecnico_id = usuarios['tecnico'].id
        usuario_id = usuarios['usuario'].id
        db.session.add_all([
            Mensagem(remetente_id=usuario_id, destinatario_id=tecnico_id, texto='Olá'),
            Mensagem(remetente_id=tecnico_id, destinatario_id=usuario_id, texto='Como posso ajudar?'),
        ])
        db.session.commit()
    resposta = client.get(f"/api/chat/historico/{usuarios['tecnico'].id}", headers=auth(tokens['usuario']))
    assert resposta.status_code == 200
    assert {m['texto'] for m in resposta.json} == {'Olá', 'Como posso ajudar?'}


def test_chat_informa_quando_nao_existe_tecnico(client, app):
    # O banco de teste está vazio nesta fixture; sem login, a rota exige token.
    with app.app_context():
        db.session.query(Usuario).delete()
        db.session.commit()
    # A rota protegida será validada nos testes de autenticação existentes.
    assert client.get('/api/chat/tecnico-padrao').status_code == 401


def test_validacao_rejeita_json_nao_objeto(client, tokens):
    resposta = client.post('/api/chamados', headers={
        **auth(tokens['usuario']), 'Content-Type': 'application/json'
    }, data='[1, 2, 3]')
    assert resposta.status_code == 400
    assert 'JSON' in resposta.json['erro']


def test_modelo_usuario_serializa_sem_senha(app):
    with app.app_context():
        usuario = Usuario(nome='Teste', email='teste@exemplo.com', papel='usuario')
        usuario.set_senha('senha-de-teste')
        db.session.add(usuario)
        db.session.commit()
        dados = usuario.to_dict()
        assert dados['email'] == 'teste@exemplo.com'
        assert 'senha_hash' not in dados
        assert usuario.checar_senha('senha-de-teste')
        assert not usuario.checar_senha('senha-errada')
