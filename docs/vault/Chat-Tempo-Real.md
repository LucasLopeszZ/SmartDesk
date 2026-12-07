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

A interface web do usuário inicia com o primeiro técnico cadastrado via `/api/chat/tecnico-padrao`, mas permite trocar pelo seletor de contatos. No Render gratuito, suspensões podem interromper a conexão. Históricos ainda não têm paginação.

## Revisão de 2026-11-05

- O formulário do agente estava sem envio implementado. Agora usa canais IPC específicos para contatos, histórico e envio; o processo principal chama a API sem expor token ao renderer.
- `GET /api/chat/contatos` limita usuários comuns aos técnicos. `POST /api/chat/mensagens` compartilha validação, persistência e entrega Socket.IO com o evento existente. Histórico valida contato e perfil.
- O agente consulta o histórico a cada cinco segundos enquanto aberto, sem sobrepor consultas lentas. Chat exige servidor disponível e não usa a fila offline de chamados. Rascunho preservado em falhas de envio ou confirmação.
- No painel web, **Conversar** abre explicitamente a conversa. Reconexão recarrega o histórico e erros ficam visíveis. Há seleção de contatos e rascunhos separados por conversa. Se a biblioteca Socket.IO não carregar, envio HTTP e consulta periódica permitem continuar conversando.
- IDs ordenam mensagens recebidas ao vivo e do histórico. Confirmação indica persistência, não leitura.

Validação manual local: técnico enviou pelo navegador, agente recebeu, agente respondeu e painel recebeu. Banco em memória e perfil Electron separados. Evidência em `tmp/revisao-chat/chat-validado.png`. Ver [[Testes-e-Validacao]] e [[Registro-de-Alteracoes]].

## 2026-11-26 — Chat do agente

Adicionadas rotas autenticadas para contatos e envio HTTP, com persistência compartilhada. Ver [[Testes-e-Validacao]].

## 2026-12-05 — Publicação

A interface atualizada foi publicada no commit `5e6db22`. A rota de envio sem token retornou 401; a troca autenticada entre agente e painel no serviço publicado ainda precisa de teste com contas descartáveis. Ver [[Testes-e-Validacao]].

## 2026-12-05 — Contatos após exclusão

No teste online, o seletor já aberto ainda apresentava uma conta após sua exclusão; atualização automática da lista precisa ser revista. O histórico de um usuário de teste carregou normalmente; envio e recebimento não foram testados nesta etapa. Ver [[Testes-e-Validacao]].
## Segurança local — 2026-12-06

O Socket.IO verifica tokens revogados e limita a 60 envios por minuto por usuário no processo atual. HTTP possui limite próprio. O limite em memória não é compartilhado entre processos nem instâncias; validar armazenamento compartilhado antes de escalar. Ver [[Registro-de-Alteracoes]].
