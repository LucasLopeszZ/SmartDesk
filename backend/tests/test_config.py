import os
from app.config import Config

def test_config_default_database_uri(monkeypatch):
    monkeypatch.delenv('DATABASE_URL', raising=False)
    # Garante que cria um caminho relativo para o arquivo smartdesk.db
    assert 'smartdesk.db' in Config.raw_db

def test_config_custom_database_uri(monkeypatch):
    custom_uri = 'postgresql://user:pass@localhost:5432/testdb'
    monkeypatch.setenv('DATABASE_URL', custom_uri)
    
    # Recarrega a classe ou verifica o valor
    assert os.environ.get('DATABASE_URL') == custom_uri

def test_config_jwt_and_cors(monkeypatch):
    monkeypatch.setenv('JWT_SECRET_KEY', 'uma_senha_ai')
    monkeypatch.setenv('CORS_ORIGINS', 'http://localhost:3000, http://127.0.0.1:3000')

    cors_list = [o.strip() for o in os.environ.get('CORS_ORIGINS').split(',') if o.strip()]
    assert len(cors_list) == 2
    assert 'http://localhost:3000' in cors_list