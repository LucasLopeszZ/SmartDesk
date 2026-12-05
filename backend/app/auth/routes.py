from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token, get_jwt_identity
from sqlalchemy import or_
from sqlalchemy.exc import IntegrityError
from app.extensions import db, limiter
from app.models import Usuario, Chamado, Procedimento, Mensagem, EventoOffline, ContaExcluida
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
    if not email or not senha.strip():
        return jsonify({'erro': 'Preencha e-mail e senha.'}), 400

    usuario = Usuario.query.filter_by(email=email).first()
    if not usuario or not usuario.checar_senha(senha):
        return jsonify({'erro': 'E-mail ou senha inválidos'}), 401

    # Os dados do token são revalidados com a conta atual em cada operação.
    token = create_access_token(
        identity=str(usuario.id),
        additional_claims={'papel': usuario.papel, 'nome': usuario.nome,
                           'conta': usuario.criado_em.isoformat()}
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


@bp.delete('/usuarios/<int:usuario_id>')
@papel_requerido('tecnico')
def excluir_usuario(usuario_id):
    if usuario_id == int(get_jwt_identity()):
        return jsonify({'erro': 'Você não pode excluir a própria conta.'}), 409

    # Serializa exclusões no PostgreSQL para evitar que dois técnicos
    # excluam um ao outro simultaneamente e deixem o painel sem acesso.
    tecnicos = Usuario.query.filter_by(papel='tecnico').order_by(Usuario.id).with_for_update().all()
    if not any(t.id == int(get_jwt_identity()) for t in tecnicos):
        return jsonify({'erro': 'Sua conta não está mais disponível.'}), 403
    usuario = db.session.get(Usuario, usuario_id)
    if usuario is None:
        return jsonify({'erro': 'Conta não encontrada.'}), 404
    if usuario.papel == 'tecnico' and len(tecnicos) <= 1:
        return jsonify({'erro': 'Não é possível excluir o último técnico.'}), 409

    # O histórico pertence ao atendimento e não deve desaparecer com uma conta.
    vinculos = {
        'chamados': Chamado.query.filter_by(usuario_id=usuario_id).count(),
        'procedimentos': Procedimento.query.filter_by(usuario_id=usuario_id).count(),
        'mensagens': Mensagem.query.filter(or_(Mensagem.remetente_id == usuario_id,
                                              Mensagem.destinatario_id == usuario_id)).count(),
        'sincronizacoes': EventoOffline.query.filter_by(usuario_id=usuario_id).count(),
    }
    if any(vinculos.values()):
        nomes = {'chamados': 'chamado(s)', 'procedimentos': 'diagnóstico(s) ou reparo(s)',
                 'mensagens': 'mensagem(ns) de chat', 'sincronizacoes': 'registro(s) de sincronização'}
        detalhes = ', '.join(f'{n} {nomes[tipo]}' for tipo, n in vinculos.items() if n)
        return jsonify({'erro': f'Esta conta possui histórico e não pode ser excluída: {detalhes}.',
                        'vinculos': vinculos}), 409

    try:
        if db.session.get(ContaExcluida, usuario_id) is None:
            db.session.add(ContaExcluida(id=usuario_id))
        db.session.delete(usuario)
        db.session.commit()
    except IntegrityError:
        # Uma referência pode ter sido criada entre a consulta e a exclusão.
        db.session.rollback()
        return jsonify({'erro': 'A conta possui registros vinculados e não pode ser excluída.'}), 409
    return jsonify({'mensagem': 'Conta excluída com sucesso.'})
