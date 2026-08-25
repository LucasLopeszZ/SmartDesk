# Instanciamos as extensões aqui, "soltas", e conectamos no app dentro de
# create_app() (padrão chamado de "Application Factory"). Isso evita
# import circular entre os módulos de rotas e o app principal.
from flask_sqlalchemy import SQLAlchemy
from flask_jwt_extended import JWTManager
from flask_socketio import SocketIO
from flask_cors import CORS

db = SQLAlchemy()
jwt = JWTManager()
socketio = SocketIO(cors_allowed_origins='*')
cors = CORS()
