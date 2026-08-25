from dotenv import load_dotenv
load_dotenv()

from app import create_app
from app.extensions import socketio

app = create_app()

if __name__ == '__main__':
    # socketio.run em vez de app.run: precisa ser assim pra WebSocket funcionar.
    # allow_unsafe_werkzeug=True é só pra desenvolvimento — em produção,
    # isso roda atrás de gunicorn + eventlet (ver Dockerfile).
    socketio.run(app, host='0.0.0.0', port=3000, debug=True, allow_unsafe_werkzeug=True)
