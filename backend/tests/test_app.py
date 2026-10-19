import pytest
from app import create_app
# esse teste daqui é pros __init__.py e extensions.py

def test_jwt_secret_key_validation(monkeypatch):
    # Altera isoladamente a propriedade do Config APENAS durante este teste
    monkeypatch.setattr('app.config.Config.JWT_SECRET_KEY', 'chave_curta')
    
    with pytest.raises(RuntimeError) as excinfo:
        create_app()
    assert 'Configure JWT_SECRET_KEY com pelo menos 32 caracteres' in str(excinfo.value)

def test_health_check_endpoint(client):
    response = client.get('/health')
    assert response.status_code == 200
    assert response.get_json() == {'status': 'ok'}

def test_security_headers(client):
    response = client.get('/health')
    assert response.headers.get('X-Content-Type-Options') == 'nosniff'
    assert response.headers.get('X-Frame-Options') == 'DENY'
    assert response.headers.get('Referrer-Policy') == 'same-origin'

def test_static_file_whitelist(client):
    response = client.get('/arquivo_proibido.py')
    assert response.status_code == 404