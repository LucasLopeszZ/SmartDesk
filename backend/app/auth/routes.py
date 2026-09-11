from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token
from app.extensions import db, limiter
from app.models import Usuario
from app.auth.decorators import papel_requerido

bp = Blueprint('auth', __name__, url_prefix='/api/auth')


def login_account_key():
    import hashlib
    data = request.get_json(silent=True)
    email = data.get('email', '') if isinstance(data, dict) else ''
    return hashlib.sha256(str(email).strip().lower().encode()).hexdigest()


@bp.post('/login')
@limiter.limit('30 per minute', key_func=lambda: 'login-global')
@limiter.limit('5 per minute', key_func=login_account_key)
def login():
    dados = request.get_json() or {}
    email = dados.get('email', '').strip().lower()
    senha = dados.get('senha', '')

    usuario = Usuario.query.filter_by(email=email).first()
    if not usuario or not usuario.checar_senha(senha):
        return jsonify({'erro': 'E-mail ou senha inválidos'}), 401

    # additional_claims: dados extras que vão dentro do próprio token,
    # assim não precisamos consultar o banco de novo só pra saber o papel.
    token = create_access_token(
        identity=str(usuario.id),
        additional_claims={'papel': usuario.papel, 'nome': usuario.nome}
    )
    return jsonify({'access_token': token, 'usuario': usuario.to_dict()})


# Só o técnico pode criar novas contas (usuário ou outro técnico) —
# não existe cadastro público neste MVP.
@bp.post('/usuarios')
@papel_requerido('tecnico')
def criar_usuario():
    dados = request.get_json() or {}
    campos_obrigatorios = ['nome', 'email', 'senha', 'papel']
    faltando = [c for c in campos_obrigatorios if not dados.get(c)]
    if faltando:
        return jsonify({'erro': f'Campos obrigatórios faltando: {", ".join(faltando)}'}), 400

    if dados['papel'] not in ('usuario', 'tecnico'):
        return jsonify({'erro': "papel deve ser 'usuario' ou 'tecnico'"}), 400

    if Usuario.query.filter_by(email=dados['email'].strip().lower()).first():
        return jsonify({'erro': 'Já existe uma conta com esse e-mail'}), 409

    novo = Usuario(
        nome=dados['nome'],
        email=dados['email'].strip().lower(),
        papel=dados['papel'],
        maquina=dados.get('maquina')
    )
    novo.set_senha(dados['senha'])
    db.session.add(novo)
    db.session.commit()
    return jsonify(novo.to_dict()), 201


@bp.get('/usuarios')
@papel_requerido('tecnico')
def listar_usuarios():
    usuarios = Usuario.query.order_by(Usuario.nome).all()
    return jsonify([u.to_dict() for u in usuarios])
