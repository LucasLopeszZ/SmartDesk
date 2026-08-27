---
tags: [smartdesk, chat, websocket]
---

# Chat em Tempo Real

Ver também: [[Backend-Python]] · [[Frontend]] · [[Perfis-de-Acesso]]

## Por que WebSocket e não só `fetch()`
`fetch()` é pergunta-resposta: o navegador pergunta, o servidor responde,
acabou. Não existe jeito do servidor avisar sozinho "chegou mensagem nova".
WebSocket mantém a conexão aberta nos dois sentidos — por isso o chat usa
**Flask-SocketIO** no backend e **socket.io-client** (via CDN) no front.

## Como funciona
1. Cada usuário entra numa "sala" com o próprio id (`join_room`) ao conectar
2. Mandar mensagem = `emit('mensagem', {...})` do front
3. O backend salva no banco (tabela `Mensagem`) e reenvia pra sala de quem
   recebe **e** de quem mandou (confirmação)
4. Histórico anterior (antes de abrir a página) vem por HTTP normal:
   `GET /api/chat/historico/:outra_pessoa_id`

## Limitação atual do MVP
O usuário só conversa com "o técnico padrão" (o primeiro cadastrado —
`GET /api/chat/tecnico-padrao`). Se houver mais de um técnico, isso vira
uma escolha — ver [[Pendencias]].