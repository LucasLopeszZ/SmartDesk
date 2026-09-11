from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt, get_jwt_identity
from app.extensions import db
from app.models import Procedimento
from app.offline import salvar_evento
from datetime import datetime, timezone

bp = Blueprint('procedimentos', __name__, url_prefix='/api/procedimentos')


# O próprio app de reparo (Electron) chama isso logo depois de executar
# uma ação (ex: rodou o SFC), pra ficar registrado no histórico.
@bp.post('')
@jwt_required()
def registrar():
    dados = request.get_json() or {}
    tipo = dados.get('tipo')
    if not tipo:
        return jsonify({'erro': 'tipo é obrigatório'}), 400

    procedimento = Procedimento(
        tipo=tipo,
        resultado=dados.get('resultado', 'sucesso'),
        detalhes=dados.get('detalhes'),
        usuario_id=int(get_jwt_identity())
    )
    if dados.get('executado_em') is not None:
        try:
            when = datetime.fromisoformat(dados['executado_em'].replace('Z', '+00:00'))
            if when.tzinfo is None:
                raise ValueError()
            procedimento.executado_em = when.astimezone(timezone.utc).replace(tzinfo=None)
        except (ValueError, TypeError, AttributeError):
            return jsonify(erro='executado_em deve conter data ISO com fuso horario'), 400
    return salvar_evento(procedimento, dados, 'procedimentos')


@bp.get('')
@jwt_required()
def listar():
    papel = get_jwt().get('papel')
    query = Procedimento.query

    if papel == 'usuario':
        # usuário só vê o próprio histórico
        query = query.filter_by(usuario_id=int(get_jwt_identity()))
    elif request.args.get('usuario_id'):
        # técnico pode pedir o histórico de uma máquina/usuário específico
        query = query.filter_by(usuario_id=request.args['usuario_id'])

    procedimentos = query.order_by(Procedimento.executado_em.desc()).all()
    return jsonify([p.to_dict() for p in procedimentos])


@bp.get('/offline-status')
@jwt_required()
def offline_status():
    return jsonify(protocol=1)
