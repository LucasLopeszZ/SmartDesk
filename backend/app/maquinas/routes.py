from flask import Blueprint, jsonify
from app.auth.decorators import papel_requerido
from app.models import Usuario, Chamado, Procedimento

bp = Blueprint('maquinas', __name__, url_prefix='/api/maquinas')


# Lista todas as máquinas (= usuários com papel 'usuario') com um resumo:
# quantos chamados abertos e quando foi o último procedimento executado.
# É o que alimenta a tela "todos os computadores" do técnico.
@bp.get('')
@papel_requerido('tecnico')
def listar():
    usuarios = Usuario.query.filter_by(papel='usuario').order_by(Usuario.maquina).all()

    resultado = []
    for u in usuarios:
        chamados_abertos = Chamado.query.filter(
            Chamado.usuario_id == u.id, Chamado.status != 'resolvido'
        ).count()
        ultimo_procedimento = Procedimento.query.filter_by(usuario_id=u.id) \
            .order_by(Procedimento.executado_em.desc()).first()

        resultado.append({
            'usuario_id': u.id,
            'nome': u.nome,
            'maquina': u.maquina,
            'chamados_abertos': chamados_abertos,
            'ultimo_procedimento': ultimo_procedimento.to_dict() if ultimo_procedimento else None
        })

    return jsonify(resultado)
