"""Persistencia atomica e idempotente de eventos produzidos pelo agente."""
import hashlib
import json
from uuid import UUID
from flask import jsonify
from flask_jwt_extended import get_jwt_identity
from sqlalchemy.exc import IntegrityError
from app.extensions import db
from app.models import EventoOffline

def salvar_evento(model, dados, recurso):
    event = dados.get('evento_id')
    if event is None:
        db.session.add(model)
        db.session.commit()
        return jsonify(model.to_dict()), 201
    try:
        if not isinstance(event, str) or str(UUID(event)) != event:
            raise ValueError()
    except ValueError:
        return jsonify(erro='evento_id deve ser UUID canonico'), 400
    owner = int(get_jwt_identity())
    digest = hashlib.sha256(json.dumps(dados, sort_keys=True, ensure_ascii=False).encode()).hexdigest()
    def existing():
        receipt = db.session.get(EventoOffline, (owner, event))
        if receipt:
            if receipt.recurso != recurso or receipt.digest != digest:
                return jsonify(erro='Identificador reutilizado com outro conteudo'), 409
            return jsonify(receipt.resposta), 200
    response = existing()
    if response is not None:
        return response
    try:
        db.session.add(model)
        db.session.flush()
        result = {**model.to_dict(), 'evento_id': event}
        db.session.add(EventoOffline(usuario_id=owner, evento_id=event, recurso=recurso, digest=digest, resposta=result))
        db.session.commit()
        return jsonify(result), 201
    except IntegrityError:
        db.session.rollback()
        response = existing()
        if response is not None:
            return response
        raise

