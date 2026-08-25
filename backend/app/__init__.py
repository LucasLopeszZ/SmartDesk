from flask import Flask, send_from_directory
import os
from app.config import Config
from app.extensions import db, jwt, socketio, cors

FRONTEND_DIR = os.path.join(os.path.dirname(__file__), '..', '..', 'frontend')


def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    # Conecta as extensões (definidas em extensions.py) a este app
    db.init_app(app)
    jwt.init_app(app)
    cors.init_app(app, origins=app.config['CORS_ORIGINS'])
    socketio.init_app(app)

    # Cada "blueprint" é um grupo de rotas de uma área (auth, chamados...).
    # Registrar aqui é o que efetivamente liga as rotas ao app.
    from app.auth.routes import bp as auth_bp
    from app.chamados.routes import bp as chamados_bp
    from app.procedimentos.routes import bp as procedimentos_bp
    from app.maquinas.routes import bp as maquinas_bp
    from app.relatorios.routes import bp as relatorios_bp
    from app.chat.routes import bp as chat_bp

    app.register_blueprint(auth_bp)
    app.register_blueprint(chamados_bp)
    app.register_blueprint(procedimentos_bp)
    app.register_blueprint(maquinas_bp)
    app.register_blueprint(relatorios_bp)
    app.register_blueprint(chat_bp)

    # Registra os eventos de WebSocket (o import por si só já conecta
    # os handlers @socketio.on(...) ao socketio importado acima)
    from app.chat import socket_events  # noqa: F401

    @app.get('/health')
    def health():
        return {'status': 'ok'}

    # Serve o frontend (login.html, usuario/, tecnico/, shared/) direto
    # do backend — evita precisar de um segundo servidor só pros arquivos estáticos.
    @app.get('/')
    def raiz():
        return send_from_directory(FRONTEND_DIR, 'login.html')

    @app.get('/<path:caminho>')
    def arquivos_frontend(caminho):
        return send_from_directory(FRONTEND_DIR, caminho)

    with app.app_context():
        db.create_all()

    return app
