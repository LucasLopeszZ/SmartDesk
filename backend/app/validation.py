"""Limites de entrada antes das rotas e do processamento de senhas."""
from flask import request, jsonify

SCHEMAS = {
    '/api/auth/login': {'email': (120, False), 'senha': (128, False)},
    '/api/auth/usuarios': {'nome': (120, False), 'email': (120, False), 'senha': (128, False), 'senha_confirmacao': (128, False), 'papel': (20, False), 'maquina': (120, True)},
    '/api/chamados': {'titulo': (200, False), 'categoria': (30, False), 'descricao': (10000, True)},
    '/api/procedimentos': {'tipo': (60, False), 'resultado': (30, False), 'detalhes': (10000, True)},
}


def validate_body():
    if not request.path.startswith('/api/') or request.method not in ('POST', 'PUT', 'PATCH'):
        return
    if request.path == '/api/auth/logout':
        return
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify(erro='Envie um objeto JSON valido'), 400
    schema = SCHEMAS.get(request.path, {'status': (20, False)})
    for field, (limit, nullable) in schema.items():
        if field not in data:
            continue
        value = data[field]
        if nullable and value is None:
            continue
        if not isinstance(value, str) or len(value) > limit:
            return jsonify(erro=f'Campo {field} invalido (limite {limit})'), 400
    if request.path == '/api/auth/usuarios':
        if len(data.get('senha', '')) < 12:
            return jsonify(erro='Senha deve ter pelo menos 12 caracteres'), 400
        if '@' not in data.get('email', '') or not data.get('nome', '').strip():
            return jsonify(erro='Nome ou email invalido'), 400
    if request.path == '/api/procedimentos' and data.get('resultado', 'sucesso') not in ('sucesso', 'falha'):
        return jsonify(erro='Resultado invalido'), 400
