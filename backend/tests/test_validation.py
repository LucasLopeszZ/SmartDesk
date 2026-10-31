def test_validation_login_invalid_body(client):
    # Envio de body não-JSON
    response = client.post('/api/auth/login', data="não é json", content_type='text/plain')
    assert response.status_code == 400
    assert response.get_json()['erro'] == 'Envie um objeto JSON valido'

def test_validation_usuarios_short_password(client, tokens):
    payload = {
        'nome': 'João Silva',
        'email': 'joao@teste.com',
        'senha': 'curta',  # Menos de 12 caracteres
        'papel': 'usuario'
    }
    response = client.post('/api/auth/usuarios', headers={'Authorization': 'Bearer ' + tokens['tecnico']}, json=payload)
    assert response.status_code == 400
    assert 'Senha deve ter pelo menos 12 caracteres' in response.get_json()['erro']

def test_validation_procedimentos_invalid_resultado(client, tokens):
    payload = {
        'tipo': 'sfc',
        'resultado': 'invalido_status'  # Deve ser apenas 'sucesso' ou 'falha'
    }
    response = client.post('/api/procedimentos', headers={'Authorization': 'Bearer ' + tokens['usuario']}, json=payload)
    assert response.status_code == 400
    assert response.get_json()['erro'] == 'Resultado invalido'
