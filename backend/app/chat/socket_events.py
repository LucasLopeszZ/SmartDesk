from flask_socketio import join_room, emit
from flask_jwt_extended import decode_token
from app.extensions import socketio, db
from app.models import Mensagem

# Diferente de fetch() (pergunta-resposta), WebSocket mantém a conexão
# aberta: o servidor pode "empurrar" uma mensagem nova pro navegador sem
# ele precisar perguntar. É isso que dá o efeito de chat em tempo real.
#
# Cada usuário entra numa "sala" (room) que tem o próprio id — assim,
# quando alguém manda mensagem pra ele, só quem está naquela sala recebe.


@socketio.on('entrar')
def ao_entrar(dados):
    """O front chama isso logo após conectar, mandando o token JWT.
    Validamos o token e colocamos o socket na sala do usuário."""
    token = dados.get('token')
    try:
        payload = decode_token(token)
    except Exception:
        emit('erro', {'mensagem': 'Token inválido'})
        return

    usuario_id = payload['sub']
    join_room(f'usuario-{usuario_id}')
    emit('entrou', {'usuario_id': usuario_id})


@socketio.on('mensagem')
def ao_receber_mensagem(dados):
    """dados = { remetente_id, destinatario_id, texto }"""
    remetente_id = dados.get('remetente_id')
    destinatario_id = dados.get('destinatario_id')
    texto = (dados.get('texto') or '').strip()

    if not texto or not remetente_id or not destinatario_id:
        emit('erro', {'mensagem': 'remetente_id, destinatario_id e texto são obrigatórios'})
        return

    mensagem = Mensagem(remetente_id=remetente_id, destinatario_id=destinatario_id, texto=texto)
    db.session.add(mensagem)
    db.session.commit()

    payload = mensagem.to_dict()
    # Envia pra sala de quem recebe (o outro navegador aberto) ...
    emit('mensagem', payload, room=f'usuario-{destinatario_id}')
    # ... e devolve uma confirmação pra quem mandou (pra ele saber que salvou)
    emit('mensagem', payload, room=f'usuario-{remetente_id}')
