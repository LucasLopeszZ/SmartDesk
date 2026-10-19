import os
import pytest
from importlib import reload
import app.config

def test_config_default_database_uri(monkeypatch):
    # remove a variável por um tempo
    monkeypatch.delenv('DATABASE_URL', raising=False)
    
    # dá reload pra ler o ambiente sem a variável
    reload(app.config)
    
    # garante que cria um caminho relativo para o arquivo smartdesk.db
    assert 'smartdesk.db' in app.config.Config.raw_db

def test_config_custom_database_uri(monkeypatch):
    custom_uri = 'postgresql://user:pass@localhost:5432/testdb'
    monkeypatch.setenv('DATABASE_URL', custom_uri)
    
    # agora recarrega pra assumir a nova URI
    reload(app.config)
    
    assert app.config.Config.raw_db == custom_uri

def test_config_jwt_and_cors(monkeypatch):
    monkeypatch.setenv('JWT_SECRET_KEY', 'minha_chave_super_secreta_com_32_caracteres')
    monkeypatch.setenv('CORS_ORIGINS', 'http://localhost:3000, http://127.0.0.1:3000')

    reload(app.config)

    cors_list = app.config.Config.CORS_ORIGINS
    assert len(cors_list) == 2
    assert 'http://localhost:3000' in cors_list