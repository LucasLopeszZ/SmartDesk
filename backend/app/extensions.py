# Instanciamos as extensões aqui, "soltas", e conectamos no app dentro de
# create_app() (padrão chamado de "Application Factory"). Isso evita
# import circular entre os módulos de rotas e o app principal.
from flask_sqlalchemy import SQLAlchemy
from flask_jwt_extended import JWTManager
from flask_socketio import SocketIO
from flask_cors import CORS

db = SQLAlchemy()
jwt = JWTManager()
socketio = SocketIO()
cors = CORS()

from flask_limiter import Limiter
from flask_limiter.util import get_remote_address

limiter = Limiter(key_func=get_remote_address, storage_uri='memory://')
