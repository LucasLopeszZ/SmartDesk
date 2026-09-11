from pathlib import Path
from dotenv import load_dotenv

BACKEND_DIR = Path(__file__).resolve().parent
load_dotenv(BACKEND_DIR / '.env')

from app import create_app
from app.extensions import socketio

app = create_app()

if __name__ == '__main__':
    # Servidor local de desenvolvimento. Render usa Gunicorn (render.yaml).
    socketio.run(app, host='127.0.0.1', port=3000, debug=False, allow_unsafe_werkzeug=True)
