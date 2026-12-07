---
tags: [smartdesk, agente, electron]
---

# Agente Desktop

## 2026-12-05 — Instalador Windows 1.0.2

O agente foi atualizado para tratar eventos do Squirrel sem abrir a janela e gerado com ícone SmartDesk em `agente/out/make/squirrel.windows/x64/smartdesk-agente-1.0.2 Setup.exe`. A aplicação empacotada usa a API pública padrão e inclui o chat. O arquivo tem 153.268.224 bytes e SHA-256 `FD382A914AF9115B0D7E0DD8DFD9DA925300AE581057E185E7D883EA5679FAD2`.

Validação: 59 testes do agente passaram; Forge gerou o instalador; pacote conferido quanto a versão, tratamento Squirrel, chat e endereço padrão; executável empacotado encerrou com código 0 no evento `--squirrel-obsolete`. A instalação completa, criação de atalhos, início normal do aplicativo instalado e login real ainda não foram testados. Sem publicação em Releases. Ver [[Registro-de-Alteracoes]].

## Distribuição do instalador

Versão publicada em 2026-10-30: [SmartDesk 1.0.0 - Windows x64](https://github.com/LucasLopeszZ/SmartDesk/releases/tag/v1.0.0). Baixar `SmartDesk-1.0.0-Setup.exe` em Assets. Pacote gerado do commit `a9645e76bf32461cc9f0a387803d65239691941a`, ramo `teste`; essa versão não implica publicação do painel web.

O instalador Windows x64 é distribuído pelos assets de GitHub Releases, separado do histórico de código. A pasta `agente/out/` permanece ignorada pelo Git; o executável ultrapassa o limite de arquivos de commits comuns.

Para preparar uma versão, executar `npm.cmd run make` na pasta `agente`, conferir o sucesso do Electron Forge e usar o instalador em `out/make/squirrel.windows/x64`. Publicar uma release vinculada ao commit usado na geração, verificar tamanho e SHA-256 do asset e registrar o resultado em [[Registro-de-Alteracoes]]. A conclusão do empacotamento não substitui o teste de instalação em outro computador.

Ver também: [[Arquitetura]] · [[Frontend]] · [[Seguranca]] · [[Testes-e-Validacao]]

O Electron carrega páginas locais para funcionar offline. `SMARTDESK_API_URL` ou `SMARTDESK_APP_URL` configuram a API; o padrão atual é o servidor HTTPS do Render. Painel técnico e chat online ficam no portal. Consulte [[Modo-Offline]].

## Proteções implementadas

- Context isolation, sandbox e Node desabilitado na página.
- HTTPS obrigatório fora de localhost/127.0.0.1.
- Navegação e redirecionamento externos bloqueados; novas janelas negadas.
- Solicitações de permissão do conteúdo negadas.
- IPC aceita somente a janela esperada, seu frame principal e os arquivos locais de login/painel permitidos.
- Somente ações próprias da lista permitida podem ser executadas.
- Um diálogo nativo solicita confirmação antes da execução; cancelar impede a ação.

`preload.js` expõe executarAcao e acoesImplementadas. `src/systemActions.js` implementa as ações do Windows e agora mantém o mapa de tipos alinhado com as categorias do painel do usuário. Os testes usam substitutos dessas ações e não reiniciam, limpam ou reparam o computador.

## UX e feedback do agente

A interface local do Electron foi ampliada com uma camada de leitura humana para o usuário do computador. O renderer local em `agente/renderer/app.js` passa a orientar a navegação por `inicio`, `chamados` e `historico`, mostrar texto de processo e abrir um modal com os detalhes retornados pela ação. Isso melhora a experiência de quem não conhece a lógica do Windows e, ao mesmo tempo, mantém o caminho de diagnóstico em uma resposta acessível para especialistas.

As respostas de `info-sistema` e `testar-conexao` em `agente/src/systemActions.js` receberam forma de texto natural: o sistema detalha a máquina e o contexto, e a rede responde se o teste confirma ou não a conectividade com uma dica objeto de diagnóstico. A porta de execução real e a troca de mensagens entre `main.js` e `renderer` devem continuar validados em ambiente Windows para eliminar falhas de comandos pontuais.

## Suporte online e chat flutuante

No renderer local do agente, o bloco de rodapé “SUPORTE ONLINE” deixa de invocar `window.agente.sair()` e passa a abrir a caixa do chat flutuante do desktop, com o elemento `id="chat-flutuante"` presente no HTML do Electron e o botão com `id="btn-suporte-online"` apontando para o fluxo de abertura em `app.js`. O fecho de fechar o painel e o envio local de mensagem também ficam protegidos pelo `chat-form` e pelo `chat-fechar`, evitando a regressão de logout por confusão de ids entre UI e ação do agente.

## Perfis e entrada local

O login abre o painel local do agente; acesso ao painel técnico ocorre no portal. O backend continua verificando o perfil nas rotas, conforme [[Perfis-de-Acesso]]. A sessão e a fila permanecem isoladas por servidor e conta.

## Dependências e distribuição

Electron 44.0.0 e electron-builder 26.15.3 estão fixados no manifesto e no lock. A atualização foi feita sem executar scripts de instalação, em modo package-lock-only. O instalador e o funcionamento nativo do Electron atualizado ainda precisam de validação manual antes da distribuição.

A fila offline está implementada; a entrada atual é `agente/main.js`. Detalhes e limitações em [[Modo-Offline]].

## Modo offline atual

O agente carrega seu próprio renderer local para não depender do servidor ao iniciar. Sessão protegida, chamados, histórico e fila de sincronização estão implementados; funcionamento, limitações e política de dados em [[Modo-Offline]]. Painel técnico e chat ficam no portal online, acessível por botão no agente. Essa descrição substitui o fluxo anterior de carregar páginas frontend locais por perfil.

## 2026-09-11 - Nuvem como destino padrao e comandos Windows

O destino padrao agora e o Render; variaveis explicitas continuam permitindo desenvolvimento local. Espera da API ampliada para 90 segundos devido a inicializacao do plano gratuito. Sem conexao, permanece o mecanismo offline existente.

Comandos PowerShell usam argumento codificado, sem passagem por cmd, preservando filtros com aspas e variaveis como $_. Correcao de calculo do espaco livre. Reparos elevados conferem o codigo de saida e nao registram sucesso se a elevacao/comando falhar. O usuario precisa aceitar UAC quando solicitado. Verificacao de disco usa /scan; arquivos temporarios de resultado sao unicos e removidos individualmente.

Testes simulados passaram; nenhum reparo real nem instalador foi executado. Permanecem pendentes ensaios de UAC e revisao das demais funcoes, especialmente acoes cujos nomes prometem mais do que os comandos implementam (impressora, velocidade e compactacao). Reparos continuam exclusivos do computador com Electron; o navegador nao executa comandos Windows.

## 2026-09-11 - Encerramento de sessao durante reparos

Sair remove o acesso offline e retorna ao login sem interromper um comando Windows ja iniciado. O resultado fica no registro da conta original para envio apos novo login. Enquanto o comando termina, nova entrada fica bloqueada. Se sair enquanto a confirmacao ainda esta aberta, o comando nao inicia. Falhas ao sair sao exibidas, e cliques repetidos sao ignorados durante a solicitacao. Validado por testes simulados; requer carregar a nova versao do Electron.

## 2026-09-13 — Revisão dos reparos e resultados

O catálogo completo, causas de erro e limites de execução estão em [[Reparos-Windows]], fonte atual para os 36 comandos. Todos usam PowerShell por execFile. Reparos administrativos pedem UAC; cada etapa nativa confere o código de saída e conserva o diagnóstico. A limpeza de temporários preserva a raiz, itens recentes e links, e registra falhas parciais.

As interfaces web e desktop descrevem o que realmente é feito: gerenciar driver/padrão abre configurações; latência não é velocidade de download; consulta de impressora não mede toner; listagem não compacta arquivos. IDs existentes são mantidos no histórico offline.

O retorno `salvoLocalmente` separa a execução do reparo da gravação do resultado. O renderer não anuncia sucesso de reparo só porque o registro foi salvo, nem diz que salvou se o disco falhou. O histórico mostra separadamente resultado e estado de sincronização.

Para usar alterações locais, reinicie o agente após concluir ações ativas. A instalação já distribuída só muda quando um novo instalador é gerado e instalado. Nenhum instalador ou deploy foi produzido nesta entrega.

## 2026-09-13 — Espera no login do Electron

A tela ignora reenvios por clique/Enter, desabilita Entrar e informa espera de até 90 segundos. Após falha, libera nova tentativa e remove o prefixo interno do erro IPC. O botão offline ausente não interrompe o script. O processo principal distingue login pendente de reparo ativo; entrar após logout continua bloqueado até concluir o reparo para preservar a conta do registro.

Validação: 38 testes do agente passaram, incluindo login lento, nova tentativa após erro e entrada bloqueada durante reparo/liberada após conclusão. Login real e geração de instalador pendentes. Reinicie o agente local após concluir reparos ativos; instalações distribuídas exigem novo instalador. Ver [[Registro-de-Alteracoes]].

## 2026-09-14 — Ícones locais padronizados

A integração local adicionada pelo usuário foi preservada e ajustada para carregar apenas o CSS base e o estilo sólido do Font Awesome Free 7.3.1. Início, chamados, histórico, saída e suporte usam ícones sólidos com rótulos visíveis, aria-hidden, largura fixa e 12 px de espaçamento. Os arquivos em renderer/vendor/fontawesome acompanham o Electron e dispensam internet para exibir ícones. Arquivos adicionais já copiados pelo usuário não foram removidos. Guia de integração e atualização em [[Frontend]]. Reinicie a execução local para carregar o HTML; uma instalação distribuída exige novo instalador.

## 2026-09-17 — Novo layout do agente

O renderer usa a logo fornecida no lugar do título textual. Menu lateral, cabeçalho, categorias e cartões foram aproximados da referência, preservando o catálogo e a confirmação nativa das ações. Ícones e tema são locais. Incluídos no HTML offline-status, sincronizar e portal-online, já esperados por offline.js, para exibir o estado real da fila e permitir sincronização manual. Não foram adicionados indicadores fictícios ou funcionalidades de configuração sem implementação.

Tema e apresentação da logo têm fonte documental em [[Frontend]]. Conferidos visualmente Sistema, Auto-test e o login web em prévia de navegador com funções IPC substituídas e ações desabilitadas. A execução real do Electron, reparos e autenticação continuam pendentes nesta entrega.

## 2026-09-18 — Substituição da logo

O renderer usa a nova logo transparente fornecida pelo usuário, sem filtros de cor. Enquadramento preservado. A mesma imagem é usada no login e no painel. Detalhes e fonte do guia em [[Frontend]].

## 2026-09-18 — Remoção da faixa de sincronização

Removida, a pedido do usuário, a faixa com estado do servidor, contadores e botões Sincronizar/Abrir painel web. offline.js não consulta mais os elementos removidos nem atualiza a faixa a cada cinco segundos. A sincronização automática do processo principal e ao recuperar conexão continua ativa. Histórico mantém o estado por registro. Esta decisão substitui a inclusão desses controles em 17 de setembro.

## 2026-09-18 — Instalador Electron Forge/Squirrel

A configuração atual adicionada pelo usuário usa Electron Forge e Squirrel por npm run make na pasta agente. O erro Authors is required vinha da ausência de author em package.json. Campo preenchido com o identificador de autoria informado pelo usuário, sem e-mail. O electron-winstaller instalado utiliza esse campo para gerar authors no nuspec.

Validação: npm.cmd run make concluído com sucesso para win32/x64; artefatos em agente/out/make/squirrel.windows/x64. Não foi executado o instalador nem validada a instalação. O script dist ainda referencia electron-builder, ausente das dependências atuais; o fluxo validado é make. Ver [[Registro-de-Alteracoes]].

## 2026-11-02 — Ícone do agente no Windows

A janela do Electron e o empacotador Forge usam o mesmo `agente/logo.ico` (símbolo branco em fundo azul). A opção `packagerConfig.icon` define o ícone do aplicativo, e `setupIcon` define o do instalador Squirrel. Para gerar os executáveis, execute `npm.cmd run make` em `agente`. Veja [[Registro-de-Alteracoes]] para as verificações da entrega.

## Revisão de 2026-11-05

Chat integrado ao servidor por IPC específico e HTTP autenticado, com consulta periódica enquanto aberto. Botão de entrada pela conta salva restaurado. Detalhes em [[Chat-Tempo-Real]] e [[Modo-Offline]]. Envio/recebimento e entrada offline conferidos em perfil temporário. Novo instalador ainda não gerado.

## 2026-11-26 — Validação do formulário de login

O formulário do agente deixa de aceitar e-mail ou senha contendo somente espaços e exibe “Preencha e-mail e senha.” sem enviar a tentativa ao servidor. Isso evita uma mensagem de credencial inválida para um preenchimento que, na prática, está vazio. O acesso pela conta salva permanece disponível para quem já concluiu um login online neste computador. Cobertura automatizada em `agente/tests/login.test.js`; ver [[Testes-e-Validacao]] e [[Registro-de-Alteracoes]].
## Visibilidade de senha — 2026-12-06

O login do agente possui botão de olho para mostrar ou ocultar a senha digitada. É preciso gerar um novo instalador para incluir essa alteração. Ver [[Registro-de-Alteracoes]].
