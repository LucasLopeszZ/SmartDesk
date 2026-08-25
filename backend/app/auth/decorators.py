from functools import wraps
from flask import jsonify
from flask_jwt_extended import verify_jwt_in_request, get_jwt

# Esse decorator "embrulha" uma rota e checa duas coisas antes de deixar
# ela executar: (1) se tem um token JWT válido, (2) se o papel de quem
# está logado é um dos permitidos. Uso: @papel_requerido('tecnico')
def papel_requerido(*papeis_permitidos):
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            verify_jwt_in_request()
            papel_atual = get_jwt().get('papel')
            if papel_atual not in papeis_permitidos:
                return jsonify({'erro': 'Acesso não permitido para este perfil'}), 403
            return fn(*args, **kwargs)
        return wrapper
    return decorator
