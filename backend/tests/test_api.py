from app.extensions import db
from app.models import Chamado, Procedimento


def auth(token):
    return {'Authorization': f'Bearer {token}'}


def test_health(client):
    resposta = client.get('/health')

    assert resposta.status_code == 200
    assert resposta.get_json() == {'status': 'ok'}


def test_login_returns_token_and_public_user(client, usuarios):
    resposta = client.post(
        '/api/auth/login',
        json={'email': 'ANA@EXAMPLE.COM', 'senha': 'senha-tecnico'},
    )

    assert resposta.status_code == 200
    dados = resposta.get_json()
    assert dados['access_token']
    assert dados['usuario']['email'] == 'ana@example.com'
    assert 'senha_hash' not in dados['usuario']


def test_login_rejects_invalid_password(client, usuarios):
    resposta = client.post(
        '/api/auth/login',
        json={'email': 'ana@example.com', 'senha': 'errada'},
    )

    assert resposta.status_code == 401
    assert resposta.get_json()['erro'] == 'E-mail ou senha inválidos'


def test_login_rejects_fields_containing_only_spaces(client, usuarios):
    for payload in (
        {'email': '   ', 'senha': 'senha-tecnico'},
        {'email': 'ana@example.com', 'senha': '   '},
    ):
        resposta = client.post('/api/auth/login', json=payload)
        assert resposta.status_code == 400
        assert resposta.get_json()['erro'] == 'Preencha e-mail e senha.'


def test_protected_route_requires_token(client):
    resposta = client.get('/api/chamados')

    assert resposta.status_code == 401


def test_user_can_create_and_only_list_own_calls(client, tokens, usuarios):
    criar = client.post(
        '/api/chamados',
        headers=auth(tokens['usuario']),
        json={'titulo': 'Computador lento', 'categoria': 'sistema'},
    )
    listar = client.get('/api/chamados', headers=auth(tokens['usuario']))

    assert criar.status_code == 201
    assert criar.get_json()['usuario'] == 'Bruno'
    assert len(listar.get_json()) == 1


def test_call_validates_title_and_category(client, tokens):
    titulo = client.post(
        '/api/chamados',
        headers=auth(tokens['usuario']),
        json={'titulo': 'No', 'categoria': 'sistema'},
    )
    categoria = client.post(
        '/api/chamados',
        headers=auth(tokens['usuario']),
        json={'titulo': 'Válido', 'categoria': 'invalida'},
    )

    assert titulo.status_code == 400
    assert categoria.status_code == 400


def test_only_technician_can_create_users(client, tokens):
    usuario = client.post(
        '/api/auth/usuarios',
        headers=auth(tokens['usuario']),
        json={
            'nome': 'Novo',
            'email': 'novo@example.com',
            'senha': 'senha-segura-teste',
            'papel': 'usuario',
        },
    )
    tecnico = client.post(
        '/api/auth/usuarios',
        headers=auth(tokens['tecnico']),
        json={
            'nome': 'Novo',
            'email': 'novo@example.com',
            'senha': 'senha-segura-teste',
            'papel': 'usuario',
        },
    )

    assert usuario.status_code == 403
    assert tecnico.status_code == 201


def test_only_technician_can_update_call(client, tokens, usuarios, app):
    with app.app_context():
        chamado = Chamado(
            titulo='Impressora',
            categoria='impressora',
            usuario_id=usuarios['usuario'].id,
        )
        db.session.add(chamado)
        db.session.commit()
        chamado_id = chamado.id

    usuario = client.put(
        f'/api/chamados/{chamado_id}',
        headers=auth(tokens['usuario']),
        json={'status': 'resolvido'},
    )
    tecnico = client.put(
        f'/api/chamados/{chamado_id}',
        headers=auth(tokens['tecnico']),
        json={'status': 'resolvido'},
    )

    assert usuario.status_code == 403
    assert tecnico.status_code == 200
    assert tecnico.get_json()['status'] == 'resolvido'


def test_procedure_history_is_private_to_user(client, tokens, usuarios, app):
    with app.app_context():
        db.session.add(Procedimento(tipo='sfc', usuario_id=usuarios['usuario'].id))
        db.session.commit()

    usuario = client.get('/api/procedimentos', headers=auth(tokens['usuario']))
    tecnico = client.get('/api/procedimentos', headers=auth(tokens['tecnico']))

    assert len(usuario.get_json()) == 1
    assert len(tecnico.get_json()) == 1
