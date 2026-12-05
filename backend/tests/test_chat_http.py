import pytest
from app.extensions import db, socketio
from app.models import Mensagem, Usuario, Procedimento


def auth(token):
    return {'Authorization': 'Bearer ' + token}


def test_agente_http_entrega_ao_painel_e_resposta_volta_no_historico(client, app, usuarios, tokens):
    tecnico = socketio.test_client(app)
    tecnico.emit('entrar', {'token': tokens['tecnico']})
    tecnico.get_received()
    resposta = client.post('/api/chat/mensagens', headers=auth(tokens['usuario']), json={
        'destinatario_id': usuarios['tecnico'].id, 'texto': '  Preciso de ajuda 🙂  ',
        'remetente_id': usuarios['tecnico'].id,
    })
    assert resposta.status_code == 201
    assert resposta.json['mensagem']['remetente_id'] == usuarios['usuario'].id
    assert any(e['name'] == 'mensagem' for e in tecnico.get_received())
    ack = tecnico.emit('mensagem', {'destinatario_id': usuarios['usuario'].id, 'texto': 'Vou ajudar'}, callback=True)
    assert ack['ok']
    historico = client.get(f"/api/chat/historico/{usuarios['tecnico'].id}", headers=auth(tokens['usuario']))
    assert [m['texto'] for m in historico.json] == ['Preciso de ajuda 🙂', 'Vou ajudar']
    assert Mensagem.query.count() == 2
    tecnico.disconnect()


@pytest.mark.parametrize('dados', [None, [], {}, {'destinatario_id': True, 'texto': 'oi'},
                                 {'destinatario_id': 999999, 'texto': 'oi'},
                                 {'destinatario_id': 1, 'texto': ' '},
                                 {'destinatario_id': 1, 'texto': 'x' * 4001}])
def test_chat_http_rejeita_entradas_invalidas(client, tokens, dados):
    resposta = client.post('/api/chat/mensagens', headers=auth(tokens['usuario']), json=dados)
    assert resposta.status_code == 400
    assert Mensagem.query.count() == 0


def test_chat_contatos_e_historico_respeitam_perfil(client, usuarios, tokens):
    outro = Usuario(nome='Outro', email='outro@example.invalid', papel='usuario')
    outro.set_senha('senha-de-teste')
    db.session.add(outro); db.session.commit()
    contatos = client.get('/api/chat/contatos', headers=auth(tokens['usuario'])).json
    assert [c['id'] for c in contatos] == [usuarios['tecnico'].id]
    assert client.get(f'/api/chat/historico/{outro.id}', headers=auth(tokens['usuario'])).status_code == 403
    assert client.post('/api/chat/mensagens', headers=auth(tokens['usuario']), json={
        'destinatario_id': outro.id, 'texto': 'não permitido'}).status_code == 400
    assert client.get('/api/chat/contatos').status_code == 401


def test_conta_sem_chamados_mas_com_diagnostico_informa_vinculo_exato(client, usuarios, tokens):
    uid = usuarios['usuario'].id
    db.session.add(Procedimento(usuario_id=uid, tipo='info-sistema'))
    db.session.commit()
    resposta = client.delete(f'/api/auth/usuarios/{uid}', headers=auth(tokens['tecnico']))
    assert resposta.status_code == 409
    assert resposta.json['vinculos'] == {'chamados': 0, 'procedimentos': 1, 'mensagens': 0, 'sincronizacoes': 0}
    assert '1 diagnóstico(s)' in resposta.json['erro']


def test_historico_de_outra_conta_nao_bloqueia_exclusao(client, usuarios, tokens):
    db.session.add(Procedimento(usuario_id=usuarios['tecnico'].id, tipo='info-sistema'))
    db.session.commit()
    assert client.delete(f"/api/auth/usuarios/{usuarios['usuario'].id}", headers=auth(tokens['tecnico'])).status_code == 200
    assert Procedimento.query.count() == 1


def test_conta_excluida_recebe_401_e_nao_envia_chat(client, usuarios, tokens):
    assert client.delete(f"/api/auth/usuarios/{usuarios['usuario'].id}", headers=auth(tokens['tecnico'])).status_code == 200
    resposta = client.post('/api/chat/mensagens', headers=auth(tokens['usuario']), json={
        'destinatario_id': usuarios['tecnico'].id, 'texto': 'teste'})
    assert resposta.status_code == 401
    assert Mensagem.query.count() == 0
