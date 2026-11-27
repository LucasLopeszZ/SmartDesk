from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models import Mensagem, Usuario
from app.extensions import db, limiter

bp = Blueprint('chat', __name__, url_prefix='/api/chat')


@bp.get('/contatos')
@jwt_required()
def contatos():
    eu = db.session.get(Usuario, int(get_jwt_identity()))
    consulta = Usuario.query.filter(Usuario.id != eu.id)
    if eu.papel != 'tecnico':
        consulta = consulta.filter_by(papel='tecnico')
    return jsonify([{'id': u.id, 'nome': u.nome} for u in consulta.order_by(Usuario.nome).all()])


@bp.post('/mensagens')
@jwt_required()
@limiter.limit('60 per minute')
def enviar_mensagem():
    from app.chat.socket_events import salvar_mensagem
    eu = db.session.get(Usuario, int(get_jwt_identity()))
    resposta = salvar_mensagem(eu, request.get_json(silent=True))
    status = 201 if resposta['ok'] else (503 if 'salvar' in resposta['erro'] else 400)
    return jsonify(resposta), status


# Neste MVP, o chat do usuário sempre fala com "o técnico padrão"
# (o primeiro cadastrado). Se no futuro houver vários técnicos,
# isso vira uma escolha, mas resolve bem pro escopo atual.
@bp.get('/tecnico-padrao')
@jwt_required()
def tecnico_padrao():
    tecnico = Usuario.query.filter_by(papel='tecnico').order_by(Usuario.id).first()
    if not tecnico:
        return jsonify({'erro': 'Nenhum técnico cadastrado ainda'}), 404
    return jsonify({'id': tecnico.id, 'nome': tecnico.nome})


# Histórico entre o usuário logado e uma outra pessoa (ex: abrir o chat
# e já carregar as mensagens anteriores, antes do WebSocket assumir).
@bp.get('/historico/<int:outra_pessoa_id>')
@jwt_required()
def historico(outra_pessoa_id):
    eu = int(get_jwt_identity())
    usuario = db.session.get(Usuario, eu)
    outra = db.session.get(Usuario, outra_pessoa_id)
    if not outra:
        return jsonify(erro='Contato não encontrado.'), 404
    if outra.id == eu or (usuario.papel != 'tecnico' and outra.papel != 'tecnico'):
        return jsonify(erro='Contato não permitido.'), 403
    mensagens = Mensagem.query.filter(
        db_or_entre(eu, outra_pessoa_id)
    ).order_by(Mensagem.enviado_em.asc()).all()
    return jsonify([m.to_dict() for m in mensagens])


def db_or_entre(a, b):
    from app.extensions import db
    from app.models import Mensagem
    return db.or_(
        db.and_(Mensagem.remetente_id == a, Mensagem.destinatario_id == b),
        db.and_(Mensagem.remetente_id == b, Mensagem.destinatario_id == a)
    )
