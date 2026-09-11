from uuid import uuid4
from app.models import Procedimento, Chamado

def auth(token):
    return {'Authorization': 'Bearer ' + token}

def test_offline_replay_is_idempotent(client, tokens):
    body = {'evento_id': str(uuid4()), 'tipo': 'info-sistema', 'resultado': 'sucesso', 'executado_em': '2026-09-10T12:00:00Z'}
    a = client.post('/api/procedimentos', json=body, headers=auth(tokens['usuario']))
    b = client.post('/api/procedimentos', json=body, headers=auth(tokens['usuario']))
    assert a.status_code == 201 and b.status_code == 200
    assert a.json == b.json
    assert a.json['executado_em'] == '2026-09-10T12:00:00'
    assert Procedimento.query.count() == 1

def test_offline_conflicting_replay_rejected(client, tokens):
    body = {'evento_id': str(uuid4()), 'tipo': 'info-sistema'}
    client.post('/api/procedimentos', json=body, headers=auth(tokens['usuario']))
    body['tipo'] = 'sfc'
    assert client.post('/api/procedimentos', json=body, headers=auth(tokens['usuario'])).status_code == 409
    assert Procedimento.query.count() == 1

def test_ticket_replay_and_account_isolation(client, tokens):
    body = {'evento_id': str(uuid4()), 'titulo': 'Rede offline', 'categoria': 'rede'}
    for role in ('usuario', 'usuario', 'tecnico'):
        assert client.post('/api/chamados', json=body, headers=auth(tokens[role])).status_code in (200, 201)
    assert Chamado.query.count() == 2

def test_invalid_event_and_time_rejected(client, tokens):
    for extra in ({'evento_id': 'bad'}, {'evento_id': []}, {'executado_em': 'sem-data'}):
        assert client.post('/api/procedimentos', json={'tipo': 'sfc', **extra}, headers=auth(tokens['usuario'])).status_code == 400
    assert Procedimento.query.count() == 0

def test_offline_capability_requires_login(client, tokens):
    assert client.get('/api/procedimentos/offline-status').status_code == 401
    assert client.get('/api/procedimentos/offline-status', headers=auth(tokens['usuario'])).json == {'protocol': 1}

