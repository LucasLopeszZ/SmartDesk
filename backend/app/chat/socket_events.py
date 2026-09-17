from flask import session, request, current_app
from flask_socketio import join_room, emit, disconnect
from flask_jwt_extended import decode_token
from app.extensions import socketio, db
from app.models import Mensagem, Usuario
from sqlalchemy.exc import SQLAlchemyError


def authenticated_user(token):
    payload = decode_token(token)
    if payload.get('type') != 'access':
        raise ValueError('Token invalido')
    user = db.session.get(Usuario, int(payload['sub']))
    if not user or user.papel not in ('usuario', 'tecnico') or user.papel != payload.get('papel'):
        raise ValueError('Usuario invalido')
    return user


@socketio.on('entrar')
def ao_entrar(dados):
    # A identidade fica vinculada a esta conexao, nunca ao remetente do body.
    if session.get('chat_token'):
        emit('erro', {'mensagem': 'Conexao ja autenticada'})
        return
    try:
        token = dados.get('token') if isinstance(dados, dict) else None
        user = authenticated_user(token)
    except Exception:
        emit('erro', {'mensagem': 'Token invalido'})
        disconnect()
        return
    session['chat_token'] = token
    current_app.extensions.setdefault('chat_connections', {})[request.sid] = token
    join_room(f'usuario-{user.id}')
    emit('entrou', {'usuario_id': str(user.id)})


@socketio.on('mensagem')
def ao_receber_mensagem(dados):
    # Revalidar em cada mensagem tambem impede uso depois da expiracao.
    try:
        user = authenticated_user(session.get('chat_token'))
    except Exception:
        emit('erro', {'mensagem': 'Autenticacao necessaria'})
        disconnect()
        return {'ok': False, 'erro': 'Autenticacao necessaria'}
    if not isinstance(dados, dict):
        emit('erro', {'mensagem': 'Mensagem invalida'})
        return {'ok': False, 'erro': 'Mensagem invalida'}
    recipient_id = dados.get('destinatario_id')
    text = dados.get('texto')
    if type(recipient_id) is not int or not isinstance(text, str) or not 1 <= len(text.strip()) <= 4000:
        emit('erro', {'mensagem': 'Destinatario ou texto invalido (maximo 4000 caracteres)'})
        return {'ok': False, 'erro': 'Destinatario ou texto invalido (maximo 4000 caracteres)'}
    recipient = db.session.get(Usuario, recipient_id)
    if not recipient or recipient.id == user.id or (user.papel != 'tecnico' and recipient.papel != 'tecnico'):
        emit('erro', {'mensagem': 'Destinatario nao permitido'})
        return {'ok': False, 'erro': 'Destinatario nao permitido'}
    mensagem = Mensagem(remetente_id=user.id, destinatario_id=recipient.id, texto=text.strip())
    try:
        db.session.add(mensagem)
        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        return {'ok': False, 'erro': 'Nao foi possivel salvar a mensagem. Tente novamente.'}
    payload = mensagem.to_dict()
    # Uma conexao ociosa tambem perde acesso quando o token expira.
    connections = current_app.extensions.setdefault('chat_connections', {})
    for sid, token in list(connections.items()):
        try:
            viewer = authenticated_user(token)
        except Exception:
            socketio.server.disconnect(sid, namespace='/')
            connections.pop(sid, None)
            continue
        if viewer.id in (recipient.id, user.id):
            emit('mensagem', payload, to=sid)
    # Socket.IO acknowledgement confirms persistence, not that the recipient read it.
    return {'ok': True, 'mensagem': payload}


@socketio.on('disconnect')
def ao_sair(reason=None):
    current_app.extensions.setdefault('chat_connections', {}).pop(request.sid, None)
