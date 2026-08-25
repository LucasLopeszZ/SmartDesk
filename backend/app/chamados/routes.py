from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt, get_jwt_identity
from app.extensions import db
from app.models import Chamado

bp = Blueprint('chamados', __name__, url_prefix='/api/chamados')

CATEGORIAS_VALIDAS = {'hardware', 'impressora', 'rede', 'sistema'}
STATUS_VALIDOS = {'pendente', 'andamento', 'resolvido'}


@bp.get('')
@jwt_required()
def listar():
    papel = get_jwt().get('papel')
    query = Chamado.query

    # Regra de acesso: usuário comum só enxerga os próprios chamados;
    # técnico enxerga todos (com filtros opcionais).
    if papel == 'usuario':
        query = query.filter_by(usuario_id=int(get_jwt_identity()))
    else:
        if request.args.get('status'):
            query = query.filter_by(status=request.args['status'])
        if request.args.get('categoria'):
            query = query.filter_by(categoria=request.args['categoria'])

    chamados = query.order_by(Chamado.criado_em.desc()).all()
    return jsonify([c.to_dict() for c in chamados])


@bp.post('')
@jwt_required()
def criar():
    dados = request.get_json() or {}
    titulo = (dados.get('titulo') or '').strip()
    categoria = dados.get('categoria')

    if len(titulo) < 3:
        return jsonify({'erro': 'título deve ter ao menos 3 caracteres'}), 400
    if categoria not in CATEGORIAS_VALIDAS:
        return jsonify({'erro': f'categoria deve ser uma de: {", ".join(CATEGORIAS_VALIDAS)}'}), 400

    chamado = Chamado(
        titulo=titulo,
        descricao=dados.get('descricao'),
        categoria=categoria,
        usuario_id=int(get_jwt_identity())  # sempre o dono é quem está logado, não vem do body
    )
    db.session.add(chamado)
    db.session.commit()
    return jsonify(chamado.to_dict()), 201


# Só o técnico atualiza status (ex: pendente -> andamento -> resolvido).
@bp.put('/<int:chamado_id>')
@jwt_required()
def atualizar(chamado_id):
    if get_jwt().get('papel') != 'tecnico':
        return jsonify({'erro': 'Somente o técnico pode atualizar um chamado'}), 403

    chamado = Chamado.query.get(chamado_id)
    if not chamado:
        return jsonify({'erro': 'Chamado não encontrado'}), 404

    dados = request.get_json() or {}
    novo_status = dados.get('status')
    if novo_status:
        if novo_status not in STATUS_VALIDOS:
            return jsonify({'erro': f'status deve ser um de: {", ".join(STATUS_VALIDOS)}'}), 400
        chamado.status = novo_status

    db.session.commit()
    return jsonify(chamado.to_dict())
