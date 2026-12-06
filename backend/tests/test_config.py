from runpy import run_path
from sqlalchemy import create_engine, text
from app.config import __file__ as config_file

def test_config_default_database_uri(monkeypatch):
    # remove a variável por um tempo
    monkeypatch.delenv('DATABASE_URL', raising=False)

    # dá reload pra ler o ambiente sem a variável
    config = run_path(config_file)["Config"]

    # garante que cria um caminho relativo para o arquivo smartdesk.db
    assert 'smartdesk.db' in config.raw_db

def test_config_custom_database_uri(monkeypatch):
    custom_uri = 'postgresql://user:pass@localhost:5432/testdb'
    monkeypatch.setenv('DATABASE_URL', custom_uri)

    # agora recarrega pra assumir a nova URI
    config = run_path(config_file)["Config"]

    assert config.raw_db == custom_uri

def test_config_jwt_and_cors(monkeypatch):
    monkeypatch.setenv('JWT_SECRET_KEY', 'minha_chave_super_secreta_com_32_caracteres')
    monkeypatch.setenv('CORS_ORIGINS', 'http://localhost:3000, http://127.0.0.1:3000')

    config = run_path(config_file)["Config"]

    cors_list = config.CORS_ORIGINS
    assert len(cors_list) == 2
    assert 'http://localhost:3000' in cors_list


def test_pool_recupera_conexao_encerrada(monkeypatch, tmp_path):
    monkeypatch.delenv('DATABASE_URL', raising=False)
    config = run_path(config_file)['Config']
    engine = create_engine(f'sqlite:///{tmp_path / "teste.db"}', **config.SQLALCHEMY_ENGINE_OPTIONS)
    try:
        with engine.connect() as conexao:
            assert conexao.execute(text('SELECT 1')).scalar_one() == 1
            conexao_fisica = conexao.connection.driver_connection
        # Simula o servidor encerrando uma conexão já devolvida ao pool.
        conexao_fisica.close()
        with engine.connect() as conexao:
            assert conexao.execute(text('SELECT 1')).scalar_one() == 1
    finally:
        engine.dispose()
