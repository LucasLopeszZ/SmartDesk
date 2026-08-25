from flask import Blueprint, jsonify
from app.extensions import db
from app.auth.decorators import papel_requerido
from app.models import Chamado

bp = Blueprint('relatorios', __name__, url_prefix='/api/relatorios')


def _contar_agrupado(coluna):
    linhas = db.session.query(coluna, db.func.count(Chamado.id)).group_by(coluna).all()
    return {valor: total for valor, total in linhas}


@bp.get('/categorias')
@papel_requerido('tecnico')
def por_categoria():
    return jsonify(_contar_agrupado(Chamado.categoria))


@bp.get('/status')
@papel_requerido('tecnico')
def por_status():
    return jsonify(_contar_agrupado(Chamado.status))
