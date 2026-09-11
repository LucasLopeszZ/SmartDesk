---
tags: [smartdesk, agente, electron]
---

# Agente Desktop

Ver também: [[Arquitetura]] · [[Frontend]] · [[Seguranca]] · [[Testes-e-Validacao]]

O Electron carrega a interface web do Flask. `SMARTDESK_APP_URL` define o servidor; o padrão local é `http://localhost:3000`. Na hospedagem, use a URL HTTPS do Render.

## Proteções implementadas

- Context isolation, sandbox e Node desabilitado na página.
- HTTPS obrigatório fora de localhost/127.0.0.1.
- Navegação e redirecionamento externos bloqueados; novas janelas negadas.
- Solicitações de permissão do conteúdo negadas.
- IPC aceita somente a janela esperada, seu frame principal e a origem configurada.
- Somente ações próprias da lista permitida podem ser executadas.
- Um diálogo nativo solicita confirmação antes da execução; cancelar impede a ação.

`preload.js` expõe executarAcao e acoesImplementadas. `src/systemActions.js` implementa as ações do Windows e agora mantém o mapa de tipos alinhado com as categorias do painel do usuário. Os testes usam substitutos dessas ações e não reiniciam, limpam ou reparam o computador.

## UX e feedback do agente

A interface local do Electron foi ampliada com uma camada de leitura humana para o usuário do computador. O renderer local em `agente/renderer/app.js` passa a orientar a navegação por `inicio`, `chamados` e `historico`, mostrar texto de processo e abrir um modal com os detalhes retornados pela ação. Isso melhora a experiência de quem não conhece a lógica do Windows e, ao mesmo tempo, mantém o caminho de diagnóstico em uma resposta acessível para especialistas.

As respostas de `info-sistema` e `testar-conexao` em `agente/src/systemActions.js` receberam forma de texto natural: o sistema detalha a máquina e o contexto, e a rede responde se o teste confirma ou não a conectividade com uma dica objeto de diagnóstico. A porta de execução real e a troca de mensagens entre `main.js` e `renderer` devem continuar validados em ambiente Windows para eliminar falhas de comandos pontuais.

## Suporte online e chat flutuante

No renderer local do agente, o bloco de rodapé “SUPORTE ONLINE” deixa de invocar `window.agente.sair()` e passa a abrir a caixa do chat flutuante do desktop, com o elemento `id="chat-flutuante"` presente no HTML do Electron e o botão com `id="btn-suporte-online"` apontando para o fluxo de abertura em `app.js`. O fecho de fechar o painel e o envio local de mensagem também ficam protegidos pelo `chat-form` e pelo `chat-fechar`, evitando a regressão de logout por confusão de ids entre UI e ação do agente.

## Separação de perfil no login

O login do Electron deve respeitar o perfil informado pelo backend. Quando a API entrega `usuario.papel === 'tecnico'`, o `main.js` carrega o HTML técnico em `frontend/tecnico/index.html`; quando o papel é `usuario`, o fluxo carrega `frontend/usuario/index.html`. Esse contrato impede o painel técnico de se confundir com o perfil de usuário e mantém a regra de conta separada descrita na documentação do cofre.

## Dependências e distribuição

Electron 44.0.0 e electron-builder 26.15.3 estão fixados no manifesto e no lock. A atualização foi feita sem executar scripts de instalação, em modo package-lock-only. O instalador e o funcionamento nativo do Electron atualizado ainda precisam de validação manual antes da distribuição.

A fila offline continua pendente. Arquivos antigos de renderer e cliente não foram removidos nesta revisão; a entrada atual é `agente/main.js`.

## Modo offline atual

O agente carrega seu próprio renderer local para não depender do servidor ao iniciar. Sessão protegida, chamados, histórico e fila de sincronização estão implementados; funcionamento, limitações e política de dados em [[Modo-Offline]]. Painel técnico e chat ficam no portal online, acessível por botão no agente. Essa descrição substitui o fluxo anterior de carregar páginas frontend locais por perfil.
