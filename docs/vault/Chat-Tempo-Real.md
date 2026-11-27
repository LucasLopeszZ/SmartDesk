---
tags: [smartdesk, chat, websocket]
---

# Chat em Tempo Real

Ver também: [[Backend-Python]] · [[Frontend]] · [[Perfis-de-Acesso]] · [[Seguranca]]

Socket.IO mantém comunicação bidirecional; o histórico anterior é obtido por HTTP em `/api/chat/historico/:outra_pessoa_id`, limitado à conversa do usuário autenticado.

## Fluxo atual

1. O frontend conecta à mesma origem da página e envia o JWT no evento `entrar`.
2. O servidor valida token, usuário e perfil; vincula a conexão à identidade. Uma conexão autenticada não pode trocar de identidade.
3. No evento `mensagem`, o servidor revalida o JWT. O campo remetente_id do cliente não determina o remetente salvo.
4. Texto deve ser string não vazia com até 4000 caracteres. O destinatário deve existir, ser diferente do remetente e, para um usuário comum, ser técnico.
5. O servidor grava a mensagem e valida as conexões antes de entregar a remetente e destinatário. Conexões expiradas são desconectadas, inclusive as ociosas.
6. A desconexão remove o registro da conexão. Não há broker externo; a implantação preparada usa um worker.

## Confirmação de envio — 2026-09-13

O servidor responde ao callback do evento `mensagem` com `ok` e a mensagem persistida, ou um erro. Falha de banco desfaz a transação. O frontend só limpa o campo após confirmação positiva e conserva o texto em rejeição, desconexão ou espera superior a 15 segundos. Não há reenvio automático: em confirmação incerta, a interface orienta consultar o histórico antes de reenviar.

O envio exige conexão autenticada pelo evento `entrou`, limita o texto a 4.000 caracteres e bloqueia duplo envio/troca de conversa enquanto aguarda resposta. Erros aparecem em área acessível do chat. IDs evitam duplicação visual entre eco, callback e histórico. Cliente e servidor devem ser atualizados juntos; servidor antigo sem callback deixa o envio como não confirmado. A confirmação indica persistência, não leitura pelo destinatário.

A entrada ainda associa uma sala ao usuário, mas a entrega protegida ocorre por conexão validada, não por envio indiscriminado à sala.

## Limitações

A interface do usuário escolhe o primeiro técnico cadastrado via `/api/chat/tecnico-padrao`; seleção entre vários técnicos ainda é pendente. No Render gratuito, suspensões podem interromper a conexão. Históricos ainda não têm paginação.

## 2026-11-26 — Chat do agente

Adicionadas rotas autenticadas para listar contatos e enviar mensagens pelo agente. O envio HTTP e o chat do painel compartilham a persistência das mensagens. Ver [[Testes-e-Validacao]].
