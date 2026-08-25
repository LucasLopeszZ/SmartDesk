"""
Cria a primeira conta de técnico, já que ninguém pode se auto-cadastrar.
Rode uma vez: python seed.py
"""
from dotenv import load_dotenv
load_dotenv()

from app import create_app
from app.extensions import db
from app.models import Usuario

app = create_app()

with app.app_context():
    if Usuario.query.filter_by(email='tecnico@smartdesk.com').first():
        print('Já existe um técnico com esse e-mail — nada a fazer.')
    else:
        tecnico = Usuario(nome='Técnico Padrão', email='tecnico@smartdesk.com', papel='tecnico')
        tecnico.set_senha('tecnico123')  # troque depois do primeiro login
        db.session.add(tecnico)

        # um usuário de exemplo, pra já ter algo pra testar
        usuario = Usuario(nome='Usuário Teste', email='usuario@smartdesk.com',
                           papel='usuario', maquina='PC-TESTE-01')
        usuario.set_senha('usuario123')
        db.session.add(usuario)

        db.session.commit()
        print('Criado: tecnico@smartdesk.com / tecnico123')
        print('Criado: usuario@smartdesk.com / usuario123')
