from app.models import Usuario, Chamado, Procedimento, Mensagem, EventoOffline
from app.extensions import db

def test_usuario_password_hashing(app):
    user = Usuario(nome="Ana", email="ana@teste.com", papel="usuario")
    user.set_senha("senha12345678")

    assert user.senha_hash != "senha12345678"
    assert user.checar_senha("senha12345678") is True
    assert user.checar_senha("senha_errada") is False

def test_usuario_to_dict(test_user):
    data = test_user.to_dict()
    assert data['email'] == 'teste@empresa.com'
    assert data['papel'] == 'usuario'
    assert 'senha_hash' not in data

def test_chamado_creation_and_to_dict(app, test_user):
    chamado = Chamado(
        titulo="Impressora sem papel",
        descricao="A impressora do RH travou",
        categoria="impressora",
        usuario_id=test_user.id
    )
    db.session.add(chamado)
    db.session.commit()

    data = chamado.to_dict()
    assert data['titulo'] == "Impressora sem papel"
    assert data['status'] == "pendente"
    assert data['usuario'] == "Usuario Teste"

def test_procedimento_creation(app, test_user):
    proc = Procedimento(
        tipo="sfc",
        resultado="sucesso",
        detalhes="Nenhum arquivo corrompido",
        usuario_id=test_user.id
    )
    db.session.add(proc)
    db.session.commit()

    data = proc.to_dict()
    assert data['tipo'] == "sfc"
    assert data['resultado'] == "sucesso"

def test_mensagem_to_dict(app, test_user):
    msg = Mensagem(
        remetente_id=test_user.id,
        destinatario_id=test_user.id,
        texto="Olá, suporte!"
    )
    db.session.add(msg)
    db.session.commit()

    data = msg.to_dict()
    assert data['texto'] == "Olá, suporte!"
    assert data['lida'] is False
