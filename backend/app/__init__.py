from flask import Flask, send_from_directory, abort
import os
from app.config import Config
from app.extensions import db, jwt, socketio, cors, limiter

FRONTEND_DIR = os.path.join(os.path.dirname(__file__), '..', '..', 'frontend')


def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)
    if not app.config['JWT_SECRET_KEY'] or len(app.config['JWT_SECRET_KEY']) < 32:
        raise RuntimeError('Configure JWT_SECRET_KEY com pelo menos 32 caracteres aleatorios.')
    uri = app.config['SQLALCHEMY_DATABASE_URI']
    if uri.startswith(('postgres://', 'postgresql://')):
        app.config['SQLALCHEMY_DATABASE_URI'] = 'postgresql+psycopg://' + uri.split('://', 1)[1]
    if os.environ.get('RENDER') and uri.startswith('sqlite:'):
        raise RuntimeError('No Render, configure DATABASE_URL com um banco PostgreSQL persistente.')
    if '*' in app.config['CORS_ORIGINS']:
        raise RuntimeError('CORS_ORIGINS deve listar origens explicitas.')

    from app.validation import validate_body
    app.before_request(validate_body)

    # Conecta as extensões (definidas em extensions.py) a este app
    db.init_app(app)
    jwt.init_app(app)
    limiter.init_app(app)
    cors.init_app(app, origins=app.config['CORS_ORIGINS'])
    socketio.init_app(app, async_mode='threading', cors_allowed_origins=app.config['CORS_ORIGINS'] or None, max_http_buffer_size=65536)

    @jwt.token_verification_loader
    def validar_usuario(header, payload):
        from app.models import conta_do_token
        return conta_do_token(payload) is not None

    @jwt.token_in_blocklist_loader
    def token_revogado(header, payload):
        from app.models import TokenRevogado
        return db.session.get(TokenRevogado, payload['jti']) is not None

    @jwt.token_verification_failed_loader
    def conta_indisponivel(header, payload):
        return {'erro': 'Sessão inválida. Entre novamente.'}, 401

    @app.after_request
    def security_headers(response):
        response.headers['X-Content-Type-Options'] = 'nosniff'
        response.headers['X-Frame-Options'] = 'DENY'
        response.headers['Referrer-Policy'] = 'same-origin'
        if response.is_json:
            response.headers['Cache-Control'] = 'no-store'
        return response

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
    from app.chat import socket_events
    socketio.on_event('entrar', socket_events.ao_entrar)
    socketio.on_event('mensagem', socket_events.ao_receber_mensagem)
    socketio.on_event('disconnect', socket_events.ao_sair)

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
        allowed = {'login.html', 'login.js', 'usuario/index.html', 'usuario/app.js',
                   'tecnico/index.html', 'tecnico/app.js', 'shared/api.js',
                   'shared/chat.js', 'shared/toast.js', 'shared/senha.js', 'shared/style.css',
                   'shared/visual.css', 'shared/visual.js', 'shared/img/logo.png',
                   'shared/vendor/fontawesome/css/fontawesome.min.css',
                   'shared/vendor/fontawesome/css/solid.min.css',
                   'shared/vendor/fontawesome/webfonts/fa-solid-900.woff2',
                   'shared/vendor/fontawesome/LICENSE.txt'}
        if caminho not in allowed:
            abort(404)
        return send_from_directory(FRONTEND_DIR, caminho)

    with app.app_context():
        db.create_all()

    return app
