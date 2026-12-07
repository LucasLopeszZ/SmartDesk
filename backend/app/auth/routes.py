from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import create_access_token, get_jwt_identity, get_jwt, jwt_required
from datetime import datetime, timezone
from uuid import uuid4
from sqlalchemy import or_
from sqlalchemy.exc import IntegrityError
from app.extensions import db, limiter
from app.models import Usuario, Chamado, Procedimento, Mensagem, EventoOffline, ContaExcluida, TokenRevogado, AuditoriaExclusao, VersaoSessao, AuditoriaEdicao
from app.auth.decorators import papel_requerido

bp = Blueprint('auth', __name__, url_prefix='/api/auth')
CONTAS_PROTEGIDAS = frozenset({'usuario@smartdesk.com', 'tecnico@smartdesk.com'})


def login_account_key():
    import hashlib
    data = request.get_json(silent=True)
    email = data.get('email', '') if isinstance(data, dict) else ''
    return hashlib.sha256(str(email).strip().lower().encode()).hexdigest()


@bp.post('/login')
@limiter.limit('60 per minute')
@limiter.limit('5 per minute', key_func=login_account_key)
def login():
    dados = request.get_json() or {}
    email = dados.get('email', '').strip().lower()
    senha = dados.get('senha', '')
    if not email or not senha.strip():
        return jsonify({'erro': 'Preencha e-mail e senha.'}), 400

    # Serialize login with password changes to avoid issuing a new session for an old password.
    usuario = Usuario.query.filter_by(email=email).with_for_update().first()
    if not usuario or not usuario.checar_senha(senha):
        return jsonify({'erro': 'E-mail ou senha inválidos'}), 401

    # Os dados do token são revalidados com a conta atual em cada operação.
    versao = db.session.get(VersaoSessao, usuario.id)
    token = create_access_token(
        identity=str(usuario.id),
        additional_claims={'papel': usuario.papel, 'nome': usuario.nome,
                           'conta': usuario.criado_em.isoformat(), 'versao_sessao': versao.versao if versao else None}
    )
    return jsonify({'access_token': token, 'usuario': usuario.to_dict()})


@bp.post('/logout')
@jwt_required()
def logout():
    payload = get_jwt()
    agora = datetime.now(timezone.utc).replace(tzinfo=None)
    TokenRevogado.query.filter(TokenRevogado.expira_em < agora).delete(synchronize_session=False)
    db.session.add(TokenRevogado(jti=payload['jti'], expira_em=datetime.fromtimestamp(payload['exp'], timezone.utc).replace(tzinfo=None)))
    db.session.commit()
    return jsonify({'mensagem': 'Sessao encerrada.'})


# Só o técnico pode criar novas contas (usuário ou outro técnico) —
# não existe cadastro público neste MVP.
@bp.post('/usuarios')
@papel_requerido('tecnico')
@limiter.limit('10 per minute', key_func=lambda: get_jwt_identity())
def criar_usuario():
    dados = request.get_json() or {}
    campos_obrigatorios = ['nome', 'email', 'senha', 'papel']
    faltando = [c for c in campos_obrigatorios if not dados.get(c)]
    if faltando:
        return jsonify({'erro': f'Campos obrigatórios faltando: {", ".join(faltando)}'}), 400

    if dados['papel'] not in ('usuario', 'tecnico'):
        return jsonify({'erro': "papel deve ser 'usuario' ou 'tecnico'"}), 400

    if dados['papel'] == 'tecnico':
        confirmacao = dados.get('senha_confirmacao')
        responsavel = db.session.get(Usuario, int(get_jwt_identity()))
        if not isinstance(confirmacao, str) or not confirmacao or not responsavel.checar_senha(confirmacao):
            return jsonify({'erro': 'Confirme sua senha para criar uma conta técnica.'}), 403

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


@bp.patch('/usuarios/<int:usuario_id>')
@papel_requerido('tecnico')
@limiter.limit('10 per minute', key_func=lambda: get_jwt_identity())
def editar_usuario(usuario_id):
    dados = request.get_json(silent=True)
    permitidos = {'nome', 'email', 'maquina', 'nova_senha', 'senha_confirmacao'}
    if not isinstance(dados, dict) or set(dados) - permitidos:
        return jsonify(erro='Dados de edição inválidos.'), 400
    confirmacao = dados.get('senha_confirmacao')
    if not isinstance(confirmacao, str) or not 1 <= len(confirmacao) <= 128:
        return jsonify(erro='Informe sua senha para confirmar a alteração.'), 400
    responsavel = db.session.get(Usuario, int(get_jwt_identity()))
    if not responsavel or not responsavel.checar_senha(confirmacao):
        return jsonify(erro='Senha de confirmação inválida.'), 403
    usuario = Usuario.query.filter_by(id=usuario_id).with_for_update().first()
    if not usuario:
        return jsonify(erro='Conta não encontrada.'), 404
    if usuario.email.strip().lower() in CONTAS_PROTEGIDAS:
        return jsonify(erro='Esta conta é protegida e não pode ser editada.'), 403
    nome, email, maquina = dados.get('nome'), dados.get('email'), dados.get('maquina')
    nova_senha = dados.get('nova_senha')
    if not isinstance(nome, str) or not nome.strip() or len(nome) > 120:
        return jsonify(erro='Nome inválido.'), 400
    if not isinstance(email, str) or len(email) > 120 or '@' not in email.strip():
        return jsonify(erro='E-mail inválido.'), 400
    email = email.strip().lower()
    if maquina is not None and (not isinstance(maquina, str) or len(maquina) > 120):
        return jsonify(erro='Máquina inválida.'), 400
    if nova_senha not in (None, '') and (not isinstance(nova_senha, str) or not 12 <= len(nova_senha) <= 128):
        return jsonify(erro='A nova senha deve ter entre 12 e 128 caracteres.'), 400
    email_atual = usuario.email.strip().lower()
    if email != email_atual and (email_atual in CONTAS_PROTEGIDAS or email in CONTAS_PROTEGIDAS):
        return jsonify(erro='O e-mail das contas protegidas não pode ser alterado ou atribuído a outra conta.'), 403
    if Usuario.query.filter(db.func.lower(Usuario.email) == email, Usuario.id != usuario.id).first():
        return jsonify(erro='Já existe uma conta com esse e-mail.'), 409
    campos = []
    for campo, valor in (('nome', nome.strip()), ('email', email), ('maquina', (maquina or '').strip() or None)):
        if getattr(usuario, campo) != valor:
            setattr(usuario, campo, valor)
            campos.append(campo)
    if nova_senha:
        usuario.set_senha(nova_senha)
        versao = db.session.get(VersaoSessao, usuario.id)
        if versao is None:
            versao = VersaoSessao(usuario_id=usuario.id, versao=str(uuid4()))
            db.session.add(versao)
        else:
            versao.versao = str(uuid4())
        campos.append('senha')
    if campos:
        db.session.add(AuditoriaEdicao(responsavel_id=responsavel.id, conta_id=usuario.id, campos=','.join(campos)))
    try:
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        return jsonify(erro='Não foi possível salvar a alteração; confira o e-mail.'), 409
    return jsonify(usuario.to_dict())


@bp.delete('/usuarios/<int:usuario_id>')
@papel_requerido('tecnico')
@limiter.limit('5 per minute', key_func=lambda: get_jwt_identity())
def excluir_usuario(usuario_id):
    dados = request.get_json(silent=True)
    senha = dados.get('senha') if isinstance(dados, dict) else None
    if not isinstance(senha, str) or not 1 <= len(senha) <= 128:
        return jsonify({'erro': 'Informe sua senha para confirmar a exclusão.'}), 400
    responsavel = db.session.get(Usuario, int(get_jwt_identity()))
    if not responsavel or not responsavel.checar_senha(senha):
        return jsonify({'erro': 'Senha de confirmação inválida.'}), 403
    if usuario_id == int(get_jwt_identity()):
        return jsonify({'erro': 'Você não pode excluir a própria conta.'}), 409

    # Serializa exclusões no PostgreSQL para evitar que dois técnicos
    # excluam um ao outro simultaneamente e deixem o painel sem acesso.
    tecnicos = Usuario.query.filter_by(papel='tecnico').order_by(Usuario.id).with_for_update().all()
    if not any(t.id == int(get_jwt_identity()) for t in tecnicos):
        return jsonify({'erro': 'Sua conta não está mais disponível.'}), 403
    usuario = Usuario.query.filter_by(id=usuario_id).with_for_update().first()
    if usuario is None:
        return jsonify({'erro': 'Conta não encontrada.'}), 404
    if usuario.email.strip().lower() in CONTAS_PROTEGIDAS:
        return jsonify({'erro': 'Esta conta é protegida e não pode ser excluída.'}), 403
    if usuario.papel == 'tecnico' and len(tecnicos) <= 1:
        return jsonify({'erro': 'Não é possível excluir o último técnico.'}), 409

    try:
        # Todos os registros e a conta são removidos na mesma transação.
        Mensagem.query.filter(or_(Mensagem.remetente_id == usuario_id,
                                  Mensagem.destinatario_id == usuario_id)).delete(synchronize_session=False)
        Chamado.query.filter_by(usuario_id=usuario_id).delete(synchronize_session=False)
        Procedimento.query.filter_by(usuario_id=usuario_id).delete(synchronize_session=False)
        EventoOffline.query.filter_by(usuario_id=usuario_id).delete(synchronize_session=False)
        VersaoSessao.query.filter_by(usuario_id=usuario_id).delete(synchronize_session=False)
        if db.session.get(ContaExcluida, usuario_id) is None:
            db.session.add(ContaExcluida(id=usuario_id))
        db.session.add(AuditoriaExclusao(responsavel_id=responsavel.id, conta_id=usuario_id))
        db.session.delete(usuario)
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        return jsonify({'erro': 'Não foi possível excluir a conta e seus registros.'}), 409
    current_app.logger.info('Conta excluida: responsavel_id=%s conta_id=%s', get_jwt_identity(), usuario_id)
    return jsonify({'mensagem': 'Conta e registros vinculados excluídos com sucesso.'})
