"""Cria o primeiro tecnico sem credenciais padrao. Execute python backend/seed.py."""
import os
from getpass import getpass
from dotenv import load_dotenv
load_dotenv()
from app import create_app
from app.extensions import db
from app.models import Usuario


def main():
    email = os.environ.get('ADMIN_EMAIL') or input('Email do tecnico: ')
    password = os.environ.get('ADMIN_PASSWORD') or getpass('Senha (minimo 12 caracteres): ')
    email = email.strip().lower()
    if '@' not in email or len(email) > 120 or len(password) < 12 or len(password) > 128:
        raise SystemExit('Email ou senha invalido.')
    app = create_app()
    with app.app_context():
        if Usuario.query.filter_by(email=email).first():
            print('Conta existente; nenhuma alteracao realizada.')
            return
        tecnico = Usuario(nome='Tecnico', email=email, papel='tecnico')
        tecnico.set_senha(password)
        db.session.add(tecnico)
        db.session.commit()
        print('Tecnico criado. Nenhuma senha foi registrada no log.')


if __name__ == '__main__':
    main()
