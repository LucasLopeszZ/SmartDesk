from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash
from app.extensions import db

# ------------------------------------------------------------------
# Usuario: tanto quem usa o app de reparo (papel="usuario") quanto
# quem atende no painel (papel="tecnico") ficam nesta mesma tabela —
# o que muda é só o campo `papel`, e é ele que o token JWT carrega.
# ------------------------------------------------------------------
class Usuario(db.Model):
    __tablename__ = 'usuarios'

    id = db.Column(db.Integer, primary_key=True)
    nome = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    senha_hash = db.Column(db.String(255), nullable=False)
    papel = db.Column(db.String(20), nullable=False)  # 'usuario' | 'tecnico'
    maquina = db.Column(db.String(120), nullable=True)  # hostname (só faz sentido pra papel='usuario')
    criado_em = db.Column(db.DateTime, default=datetime.utcnow)

    def set_senha(self, senha_texto_plano):
        self.senha_hash = generate_password_hash(senha_texto_plano)

    def checar_senha(self, senha_texto_plano):
        return check_password_hash(self.senha_hash, senha_texto_plano)

    def to_dict(self):
        return {
            'id': self.id, 'nome': self.nome, 'email': self.email,
            'papel': self.papel, 'maquina': self.maquina,
            'criado_em': self.criado_em.isoformat()
        }


class ContaExcluida(db.Model):
    """Reserva a identidade de tokens antigos, sem manter dados pessoais."""
    __tablename__ = 'contas_excluidas'
    id = db.Column(db.Integer, primary_key=True, autoincrement=False)


class TokenRevogado(db.Model):
    __tablename__ = 'tokens_revogados'
    jti = db.Column(db.String(36), primary_key=True)
    expira_em = db.Column(db.DateTime, nullable=False, index=True)


class AuditoriaExclusao(db.Model):
    __tablename__ = 'auditoria_exclusoes'
    id = db.Column(db.Integer, primary_key=True)
    responsavel_id = db.Column(db.Integer, nullable=False)
    conta_id = db.Column(db.Integer, nullable=False)
    ocorrido_em = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)


class VersaoSessao(db.Model):
    __tablename__ = 'versoes_sessao'
    usuario_id = db.Column(db.Integer, db.ForeignKey('usuarios.id'), primary_key=True)
    versao = db.Column(db.String(36), nullable=False)


class AuditoriaEdicao(db.Model):
    __tablename__ = 'auditoria_edicoes'
    id = db.Column(db.Integer, primary_key=True)
    responsavel_id = db.Column(db.Integer, nullable=False)
    conta_id = db.Column(db.Integer, nullable=False)
    campos = db.Column(db.String(120), nullable=False)
    ocorrido_em = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)


def conta_do_token(payload):
    identity = payload.get('sub')
    if not isinstance(identity, str) or not identity.isdigit():
        return None
    user = db.session.get(Usuario, int(identity))
    if not user or user.papel not in ('usuario', 'tecnico') or user.papel != payload.get('papel'):
        return None
    versao = db.session.get(VersaoSessao, user.id)
    if versao and payload.get('versao_sessao') != versao.versao:
        return None
    # SQLite pode reutilizar IDs apagados. Um token anterior não pode acessar
    # uma conta nova que recebeu o mesmo ID, nem no chat.
    if 'conta' in payload:
        return user if payload['conta'] == user.criado_em.isoformat() else None
    return user if db.session.get(ContaExcluida, user.id) is None else None


# ------------------------------------------------------------------
# Chamado: aberto pelo usuário, acompanhado pelo técnico.
# ------------------------------------------------------------------
class Chamado(db.Model):
    __tablename__ = 'chamados'

    id = db.Column(db.Integer, primary_key=True)
    titulo = db.Column(db.String(200), nullable=False)
    descricao = db.Column(db.Text, nullable=True)
    categoria = db.Column(db.String(30), nullable=False)  # hardware|impressora|rede|sistema
    status = db.Column(db.String(20), nullable=False, default='pendente')  # pendente|andamento|resolvido

    usuario_id = db.Column(db.Integer, db.ForeignKey('usuarios.id'), nullable=False)
    usuario = db.relationship('Usuario', backref='chamados')

    criado_em = db.Column(db.DateTime, default=datetime.utcnow)
    atualizado_em = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id, 'titulo': self.titulo, 'descricao': self.descricao,
            'categoria': self.categoria, 'status': self.status,
            'usuario': self.usuario.nome, 'maquina': self.usuario.maquina,
            'criado_em': self.criado_em.isoformat(), 'atualizado_em': self.atualizado_em.isoformat()
        }


# ------------------------------------------------------------------
# Procedimento: histórico do que o app de reparo já executou naquela
# máquina (ex: "SFC rodado", "cache de impressora limpo").
# ------------------------------------------------------------------
class Procedimento(db.Model):
    __tablename__ = 'procedimentos'

    id = db.Column(db.Integer, primary_key=True)
    tipo = db.Column(db.String(60), nullable=False)  # ex: 'reiniciar', 'sfc', 'dism', 'auto-test'
    resultado = db.Column(db.String(30), nullable=False, default='sucesso')  # sucesso|falha
    detalhes = db.Column(db.Text, nullable=True)

    usuario_id = db.Column(db.Integer, db.ForeignKey('usuarios.id'), nullable=False)
    usuario = db.relationship('Usuario', backref='procedimentos')

    executado_em = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id, 'tipo': self.tipo, 'resultado': self.resultado,
            'detalhes': self.detalhes, 'executado_em': self.executado_em.isoformat()
        }


# ------------------------------------------------------------------
# Mensagem: chat entre usuário e técnico.
# ------------------------------------------------------------------
class Mensagem(db.Model):
    __tablename__ = 'mensagens'

    id = db.Column(db.Integer, primary_key=True)
    remetente_id = db.Column(db.Integer, db.ForeignKey('usuarios.id'), nullable=False)
    destinatario_id = db.Column(db.Integer, db.ForeignKey('usuarios.id'), nullable=False)
    texto = db.Column(db.Text, nullable=False)
    enviado_em = db.Column(db.DateTime, default=datetime.utcnow)
    lida = db.Column(db.Boolean, default=False)

    def to_dict(self):
        return {
            'id': self.id, 'remetente_id': self.remetente_id,
            'destinatario_id': self.destinatario_id, 'texto': self.texto,
            'enviado_em': self.enviado_em.isoformat(), 'lida': self.lida
        }

# Nova tabela: nao exige alterar as tabelas de dados existentes.
class EventoOffline(db.Model):
    __tablename__ = 'eventos_offline'
    usuario_id = db.Column(db.Integer, db.ForeignKey('usuarios.id'), primary_key=True)
    evento_id = db.Column(db.String(36), primary_key=True)
    recurso = db.Column(db.String(30), nullable=False)
    digest = db.Column(db.String(64), nullable=False)
    resposta = db.Column(db.JSON, nullable=False)
