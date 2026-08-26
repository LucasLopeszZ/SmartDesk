from datetime import datetime

from app.models import Usuario


def test_usuario_hashes_and_checks_password(app):
    usuario = Usuario(
        nome='Teste',
        email='teste@example.com',
        papel='usuario',
    )

    usuario.set_senha('segredo')

    assert usuario.senha_hash != 'segredo'
    assert usuario.checar_senha('segredo') is True
    assert usuario.checar_senha('errada') is False


def test_usuario_to_dict_exposes_public_fields(app):
    usuario = Usuario(
        nome='Teste',
        email='teste@example.com',
        papel='usuario',
        maquina='PC-01',
        criado_em=datetime.now(),
    )
    usuario.set_senha('segredo')

    dados = usuario.to_dict()

    assert dados['email'] == 'teste@example.com'
    assert dados['maquina'] == 'PC-01'
    assert 'senha_hash' not in dados