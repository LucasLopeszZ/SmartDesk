---
tags: [smartdesk, historico, alteracoes]
---

# Registro de Alterações

Ver também: [[Índice]] · [[Seguranca]] · [[Hospedagem-Render]] · [[Testes-e-Validacao]]

## Política de documentação

Toda alteração no projeto deve ser documentada neste cofre na mesma entrega. Registrar data, motivo, arquivos afetados, comportamento anterior e atual, validação e pendências. Atualizar também as notas temáticas e o [[Índice]] quando necessário. Não registrar senhas, tokens ou dados pessoais. Resultados de testes devem indicar o que foi realmente executado; preparação não significa publicação.

## 2026-09-10 — Padronização de loopback do agente e correção de fetch no login

Data local de São Paulo. O ajuste remove a resolução implícita de `localhost` em favor de `127.0.0.1` nos caminhos de configuração do agente e do aplicativo principal. Essa troca reduz o erro de rede que aparece como `Error invoking remote method 'login': TypeError: fetch failed`, porque o Flask local sob `backend/run.py` fica ligado em `127.0.0.1:3000`, enquanto a origem da aplicação do Electron vinha por `http://localhost:3000/api` e causava mismatch no loopback do Windows.

### Arquivos afetados

| Arquivos | Alteração e motivo |
| --- | --- |
| `agente/src/config.js` | Torna `API_BASE_URL` padrão compatível com o bind do backend em `127.0.0.1:3000` em vez de `localhost`. |
| `agente/main.js` | Ajusta `APP_URL` padrão para `http://127.0.0.1:3000`, mantendo a validação de `HTTPS`/`localhost` e o mesmo contrato de origem do Electron. |

### Alteração de comportamento

| Área | Comportamento anterior | Comportamento atual |
| --- | --- | --- |
| Login do agente | O cliente principal do Electron montava `http://localhost:3000/api` e podia bater na origem errada no Windows. | O cliente passa a usar `http://127.0.0.1:3000/api`, compatível com o servidor Flask local e com o limitador de origem do webhook. |
| Origem do aplicativo | `SMARTDESK_APP_URL` default apontava para `http://localhost:3000`. | `SMARTDESK_APP_URL` padrão fica em `http://127.0.0.1:3000` e evita o mismatch IPv4/IPv6 de `localhost`. |

### Validação executada

- `curl http://127.0.0.1:3000/health` retornou `200 OK` com `{"status":"ok"}` e confirmou o backend ativo.
- `node --test agente/tests/security.test.js` foi reexecutado após o ajuste e retornou `7` testes aprovados, `0` falhas e `0` cancelados.
- `python -m pytest -q` retornou `30 passed` na suíte Python com o ambiente do workspace em `venv`.

### Pendências

- Validar o fluxo de login em ambiente real do Electron com o servidor Flask e o `SMARTDESK_API_URL` apontando para `127.0.0.1` ou para a URL pública do Render.
- Validar a publicação real Bluetooth? Não é necessário.

## 2026-09-10 — Modernização dos comandos de drive do agente

Data local de São Paulo. O ajuste foi aplicado no executor de ações do agente para remover dependência de `wmic`, `defrag` e `Get-WmiObject`, que são fontes de erro em máquinas e ambientes Windows modernos. O código passou a consultar e analisar unidades com `Get-CimInstance` e `Optimize-Volume`, mantendo o mesmo contrato de retorno em `resultado` e `detalhes` para o front e a tela do agente.

### Arquivos afetados

| Arquivos | Alteração e motivo |
| --- | --- |
| `agente/src/systemActions.js` | Reescreve o fluxo de drive para `Get-CimInstance`, `Optimize-Volume` e `chkdsk C: /f`, removendo `wmic` e `defrag` de uso direto. |
| `agente/tests/security.test.js` | Acrescenta a regressão documental de código para impedir o retorno de comandos legados de drive no executor. |

### Alteração de comportamento

| Área | Comportamento anterior | Comportamento atual |
| --- | --- | --- |
| Espaço em disco | Reagia com `wmic logicaldisk` e tudo se quebrava quando o provedor não existia. | Consulta o disco por `Get-CimInstance` e devolve saída formatada em texto. |
| Erros e análise de unidade | `chkdsk /f` era invocado sem unidade alvo. | O comando torna-se `chkdsk C: /f` para reduzir ambiguidades de execução. |
| Fragmentação e otimização | Dependia de `defrag C: /O` e `defrag C: /A`. | Usa `Optimize-Volume -DriveLetter C -Verbose` e `-Analyze -Verbose`. |
| Unidades externas | Usava `Get-WmiObject -Class Win32_LogicalDisk`. | Usa `Get-CimInstance -ClassName Win32_LogicalDisk -Filter "DriveType = 2"`. |
| Auto-test completo | Usava `wmic logicaldisk get name, freespace`. | Usa `Get-CimInstance` sobre `Win32_LogicalDisk`. |

### Validação executada

- `node --test agente/tests/security.test.js` foi executado no terminal e retornou `7` testes aprovados, `0` falhas e `0` cancelados.
- `python -m pytest -q` foi executado manualmente no workspace e retornou `30 passed` sem reprovação de testes de backend.

### Pendências

- Validar em execução real no Windows com unidade `C:` disponível e permissões do usuário/administrador para cada ação de drive.
- Revisar o restante do catálogo de ações do agente que ainda depende de comandos Windows reais e de confirmadores nativos.

## 2026-09-10 — Corrigindo a origem do SQLite em execução do backend

Data local de São Paulo. O ajuste remove o caminho relativo de fallback que fazia o backend abrir um `sqlite:///smartdesk.db` em diretório sem tabela de usuários e passa a forçar a leitura do `.env` do backend a partir de [backend/run.py](../backend/run.py). Essa correção mantém o ambiente uniforme independentemente do diretório de onde o comando de servidor foi chamado.

### Arquivos afetados

| Arquivos | Alteração e motivo |
| --- | --- |
| `backend/run.py` | Faz `load_dotenv()` a partir de `backend/.env` em vez de depender do diretório de trabalho do terminal. |
| `backend/app/config.py` | Guarda o fallback de `DATABASE_URL` apontando para `backend/instance/smartdesk.db` com a forma correta de URI do SQLite. |
| `backend/.env` | Usa o URI do banco do projeto em forma local, sem a barra dupla que se converte em erro de `unable to open database file`. |

### Comportamento anterior e atual

| Campo | Antes | Agora |
| --- | --- | --- |
| SQLite de sessão | O backend tentava o caminho novo `sqlite:///smartdesk.db` e eventualmente criava/abriu uma base sem as tabelas do modelo. | O backend usa a cadeia correta de leitura do `.env` do backend e aponta para o banco em `backend/instance/smartdesk.db`. |
| Login técnico | A conta `tecnico@smartdesk.com` ficava na base real do projeto, mas o processo de execução não a encontrava. | O banco e o processo de início ficam sincronizados com a origem que foi gravada no teste e no repositório. |

### Validação efetivamente executada

| Arquivo/Teste | Evidência |
| --- | --- |
| `d:/OneDrive/Desktop/Projetos/Projeto_Smartdesk/.venv/Scripts/python.exe -m pytest backend/tests -q` | Retorna `30 passed` em `15.16s`. |

### Pendências

- Validar com `curl` ou cliente web a rota `/api/auth/login` com a conta de técnico real dentro do SQLite de instância; a validação de teste já confirmou o contrato de código, mas o fluxo de execução em servidor local ainda depende do caminho de ambiente do terminal. |
## 2026-09-10 — Corrigindo o roteamento do login por perfil no Electron

Data local de São Paulo. O ajuste objetiva manter o login do Electron compatível com a separação documental e funcional entre usuário e técnico: o agente passa a respeitar diretamente `usuario.papel` no retorno do cliente do backend e abrir o arquivo HTML certo da web para cada perfil. Isso elimina o carregamento indiscriminado do renderer local e reduz o risco de UI igual para contas diferentes.

### Arquivos afetados

| Arquivos | Alteração e motivo |
| --- | --- |
| `agente/main.js` | Corrige o `ipcMain.handle('login')` para roteamento `tecnico` -> `frontend/tecnico/index.html` e `usuario` -> `frontend/usuario/index.html`, com fallback continuando no renderer local do agente. |
| `agente/tests/security.test.js` | Ajusta o contrato de teste para o fake do `BrowserWindow` e mantém a gravação de regressão no fluxo de login por perfil. |

### Comportamento anterior e atual

| Campo | Antes | Agora |
| --- | --- | --- |
| Curva de login | Qualquer objeto com `usuario.papel` e `usuario.nome` era jogado para o renderer local. | A rota da janela fica por perfil e o arquivo de interface do frontend web fica explicitamente selecionado. |
| Cobertura | O teste de segurança reconhecia apenas a origem e o cancelamento. | A suíte agora cobre o caminho de arquivo que o fake do `BrowserWindow` recebeu após a autenticação. |

### Validação efetivamente executada

| Arquivo/Teste | Evidência |
| --- | --- |
| `node --test agente/tests/security.test.js` | Retorna `6` testes executados com `6` pass e `0` fail. |

### Pendências

- Validar a execução do Electron em ambiente Windows real, porque o processo de teste usa o fake de janela em Node e não inicia o navegador desktop. |

## 2026-09-10 — Separação de perfil no login do Electron

Data local de São Paulo. Os arquivos do agente foram ajustados para respeitar a separação formal entre conta de usuário e conta de técnico, de acordo com a documentação do cofre e com a lógica de perfil já compartilhada pela API. O objetivo é evitar que o login do Electron carregue a mesma tela para perfis diferentes e misture a jornada do usuário com a do técnico.

### Arquivos afetados

| Arquivos | Alteração e motivo |
| --- | --- |
| `agente/main.js` | O handler de `login` do Electron passa a abrir `frontend/tecnico/index.html` para o perfil `tecnico` e `frontend/usuario/index.html` para o perfil `usuario`, conforme a API responde. O fallback continua no renderer local para o cenário já conhecido do agente. |
| `agente/tests/security.test.js` | Inclui regressão para a separação de perfil no `login` do Electron e mantém os testes de origem, mensagem de cancelamento e ação permitida. |

### Comportamento anterior e atual

| Campo | Antes | Agora |
| --- | --- | --- |
| Destino após login | Qualquer objeto com `papel` e `nome` fazia o Electron carregar a mesma tela do renderer local do agente. | O `main.js` respeita `usuario.papel` e entrega a interface correta para usuário e técnico. |
| Cobertura de teste | A suíte de segurança validava origem, `cancel` e ações permitidas, mas não verificava a separação de perfil. | A regressão agora assegura que o login do Electron atualiza o arquivo localizado (`frontend/tecnico/index.html` ou `frontend/usuario/index.html`) conforme o papel. |

### Validação efetivamente executada

| Arquivo/Teste | Evidência |
| --- | --- |
| `node --test agente/tests/security.test.js` | Retorna `6` testes, `6` pass e `0` fail. |

### Pendências

- Validar em execução real do Electron, porque a suíte de segurança usa um fake do `BrowserWindow` e não executa o arquivo HTML de forma nativa. |

## 2026-09-10 — UX do agente local e resposta humana das ações

Data local de São Paulo. Objetivo: tornar o agente desktop mais intuitivo para usuários leigos e especialistas, com navegação do painel alinhada para o renderer local, textos de progresso mais legíveis e camada de feedback com modal detalhado e resposta de rede amigável. A mudança foi aplicada diretamente nos arquivos do agente sem publicar novo build nem iniciar o Electron em modo de distribuição.

### Arquivos afetados

| Arquivos | Alteração e motivo |
| --- | --- |
| `agente/renderer/app.js` | Adiciona camada de navegação de abas do painel (`inicio`, `chamados`, `historico`) com o mesmo contrato do backend e entrega feedback de processo/execução com mensagens legíveis para usuários. Também acrescenta modal de detalhes e fluxo de resultado em tela. |
| `agente/src/systemActions.js` | Ajusta a resposta de `info-sistema` para retornar texto legível com informações detalhadas em uma janela de sistema e torna `testar-conexao` amigável com resposta objetiva de conectividade. |

### Comportamento anterior e atual

| Campo | Antes | Agora |
| --- | --- | --- |
| UI de navegação | O renderer local tinha fluxo mínimo com botões e comoções sem mostrar a separação clara de início/chamados/histórico. | O renderer agora usa a mesma convenção visual do painel: área de início, área de chamados e área de histórico com navegação lateral em `index.html`/`app.js`. |
| Feedback de execução | A execução retornava somente texto curto de mensagem de toast ou falha de lançamento. | O fluxo de execução agora apresenta estados legíveis de processo, descreve o que acontece e abre o modal de detalhes para resultado e explicação. |
| Informações do sistema | O retorno de `info-sistema` era um JSON simples em texto, sem conversão de leitura humana. | O retorno foi reformulado com descrição legível por pessoa e contexto mais direto para a tela de detalhes. |
| Teste de rede | A conexão devolvia o output bruto do comando `ping` no texto. | O retorno identifica se a resposta do ping confirmou a conexão e devolve uma mensagem de falha com dica de diagnóstico. |

### Validação efetivamente executada

| Arquivo/Teste | Evidência |
| --- | --- |
| `agente/tests/security.test.js` | O teste de segurança do agente foi executado com `node --test agente/tests/security.test.js` e retornou `5` testes passados com `0` falhas, confirmando a cobertura atual do catálogo de ações. |

### Pendências

- Validação manual do Electron em ambiente Windows real, porque o teste de segurança não executa comandos do sistema. |
- Confirmação da origem correta de `window.agente` e `ipcMain.handle` entre `preload`, `main` e renderer, com o mesmo contrato de nomes do `ipcRenderer`. |
- Revisão de todos os comandos de `systemActions.js` em Windows para eliminar erros de execução observados em cenários reais. |

## 2026-09-10 — Correção do acesso ao suporte no renderer do agente

Data local de São Paulo. O ajuste foi aplicado no renderer local do Electron para corrigir o fluxo de suporte online: o texto e o botão “SUPORTE ONLINE” no rodapé do desenho do renderer eram tratados como `btn-sair`, o que puxava `window.agente.sair()` e levava o usuário ao logout. Também faltava o painel flutuante do chat no HTML do agente, então o fluxo de conversa não entrava em exibição no modo desktop.

### Arquivos afetados

| Arquivos | Alteração e motivo |
| --- | --- |
| `agente/renderer/index.html` | Define o rodapé do suporte como `btn-suporte-online`, inclui o chat flutuante local com caixa de mensagens e formulário, evita o id de saída duplicado e elimina o uso do botão de suporte como desencadeador de logout. |
| `agente/renderer/app.js` | Registra o clique em `btn-suporte-online` para abrir o chat flutuante do renderer, fecha o painel com o botão local `chat-fechar`, e adiciona envio de mensagem local com resposta simples para manter o chat exibido no Electron. |

### Comportamento anterior e atual

| Campo | Antes | Agora |
| --- | --- | --- |
| Botão de suporte | O rodapé era identificado como botão de sair por `btn-sair` e conectava diretamente ao logout do `window.agente.sair()`. | O rodapé usa `btn-suporte-online` e abre o chat flutuante somente no renderer local. |
| Chat no Electron | O HTML local não tinha o bloco de chat flutuante, então a conversa não aparecia no desktop. | O HTML carregado pelo `BrowserWindow` passa a apresentar o painel flutuante de suporte em `index.html`. |
| Resposta do chat | O fluxo de envio não existia no renderer local e o botão “SUPORTE ONLINE” não fazia a navegação correta. | O fluxo local cria uma mensagem de entrada e uma resposta do suporte em tela para demonstrar o chat flutuante no agente. |

### Validação efetivamente executada

| Arquivo/Teste | Evidência |
| --- | --- |
| `agente/tests/security.test.js` | Teste de segurança executado com `node --test agente/tests/security.test.js` retornando `5` testes e `0` falhas. |
| `get_errors` post-edição | Arquivos HTML e JavaScript do renderer do agente ficaram sem diagnósticos reportados pelo editor. |

### Pendências

- Validar a tela do Electron em execução real em ambiente Windows com a carga do renderer personalizado. |
- Conectar o chat flutuante com o backend Socket.IO de verdade no mesmo contrato do chat web, se a origem e o token estiverem disponíveis. |

## 2026-09-09 — Segurança e preparação para o Render

Data local de São Paulo. Alterações ainda no ambiente de trabalho, sem commit ou deploy nesta sessão. O objetivo foi corrigir vulnerabilidades antes da exposição pública e preparar hospedagem gratuita. Os arquivos `frontend/shared/api.js` e `frontend/usuario/app.js` já tinham mudanças locais; elas foram preservadas e complementadas.

### Servidor e autenticação

| Arquivos | Alteração e motivo |
| --- | --- |
| `backend/app/config.py` | Remove a chave JWT padrão; exige configuração externa, limita o corpo HTTP a 64 KiB e substitui CORS aberto por lista explícita. Tokens mantêm validade de 8 horas. |
| `backend/app/__init__.py` | Exige chave de pelo menos 32 caracteres, adapta URLs PostgreSQL para psycopg, rejeita SQLite no Render e CORS com curinga. Registra validação de entrada, limitador e eventos do chat em cada instância da aplicação. Confere usuário e perfil no banco para validar JWTs. Restringe arquivos estáticos públicos e adiciona cabeçalhos de segurança. |
| `backend/app/extensions.py` | Remove curinga do Socket.IO e configura Flask-Limiter em memória. |
| `backend/app/validation.py` (novo) | Valida objetos JSON, tipos e limites de campos antes das rotas; exige senha com 12 caracteres para novas contas e valida resultado de procedimento. |
| `backend/app/auth/routes.py` | Adiciona limites de login: 5 tentativas por e-mail/minuto e 30 globais/minuto, com chave de e-mail normalizada e resumida por hash. |
| `backend/app/chat/socket_events.py` | Vincula identidade ao JWT da conexão, ignora remetente informado pelo cliente, revalida envio e entrega, bloqueia troca de identidade, valida destinatário e texto e desconecta conexões expiradas. Mensagens têm limite de 4000 caracteres. |
| `backend/run.py` | Desliga debug e restringe servidor de desenvolvimento a 127.0.0.1:3000; produção usa Gunicorn. |
| `backend/seed.py` | Remove contas e senhas fixas; solicita credenciais ou lê ADMIN_EMAIL/ADMIN_PASSWORD, valida senha e cria apenas o técnico sem imprimir senha. Conta existente não é modificada. |

### Frontend

| Arquivos | Alteração e motivo |
| --- | --- |
| `frontend/shared/api.js` | Corrige chave de fechamento excedente na alteração local, preserva escapeHtml e usa `/api` na mesma origem para funcionar em localhost e no Render. |
| `frontend/shared/chat.js` | Conecta Socket.IO à origem atual, eliminando localhost fixo. |
| `frontend/tecnico/app.js` | Escapa dados de nomes, máquinas, chamados e usuários antes de inserir HTML. O botão Conversar usa atributo de identificação e listener, sem interpolar nome em JavaScript inline. |
| `frontend/usuario/app.js` | Complementa proteção existente com escape no histórico, resultados, erros e status de chamados. |

### Agente de desktop

| Arquivos | Alteração e motivo |
| --- | --- |
| `agente/main.js` | Exige HTTPS remoto, ativa sandbox, bloqueia novas janelas/navegação externa e permissões solicitadas. Valida origem e frame principal do IPC. A execução exige ação permitida e confirmação em diálogo nativo. |
| `agente/src/systemActions.js` | Consulta somente propriedades próprias da lista de ações, impedindo seleção de propriedades herdadas. |
| `agente/package.json`, `agente/package-lock.json` | Atualiza Electron para 44.0.0 e electron-builder para 26.15.3; fixa versões e atualiza árvore de dependências. Instalação realizada em modo package-lock-only e ignore-scripts; não valida o executável Electron. |

### Hospedagem, dependências e dados

| Arquivos | Alteração e motivo |
| --- | --- |
| `render.yaml` (novo) | Define Web Service Free, Python 3.12.10, build, health check, Gunicorn com 1 worker/20 threads, JWT gerado e DATABASE_URL informado externamente. |
| `backend/Dockerfile` | Usa contexto raiz para incluir frontend, instala runtime fixado, executa com usuário sem privilégios e Gunicorn na porta de ambiente. |
| `docker-compose.yml` | Ajusta contexto Docker, exige chave externa e remove CORS aberto; mantém volume SQLite para uso local. |
| `backend/requirements.txt` | Atualiza e fixa dependências diretas/transitivas; adiciona limitador, Gunicorn e psycopg; remove Eventlet do runtime de hospedagem. |
| `backend/requirements-dev.txt` (novo) | Separa pytest e pip-audit das dependências de produção. |
| `.env.example` (novo) | Mostra variáveis sem incluir segredo real. |
| `.gitignore`, `.dockerignore` (novo) | Excluem segredos, bancos e artefatos locais das próximas inclusões e do contexto Docker. |
| `backend/.env`, `backend/.env.example` | Ajusta o ambiente local para usar uma chave JWT com tamanho válido e CORS explícito em `http://localhost:3000`/`http://127.0.0.1:3000`, evitando a falha de criação do app pela validação de segurança. |
| `backend/instance/smartdesk.db` | Retirado somente do índice Git; arquivo local preservado. Versões antigas continuam no histórico. Não houve migração nem leitura de dados pessoais. |

### Testes e comandos

| Arquivos | Alteração e motivo |
| --- | --- |
| `backend/tests/conftest.py` | Reinicia os contadores do limitador entre testes. |
| `backend/tests/test_api.py` | Ajusta senha de criação de conta à política mínima. |
| `backend/tests/test_security.py` (novo) | Cobre falsificação e validade do chat, entradas malformadas, limites, senhas, perfis, usuário removido, chave obrigatória, SQLite no Render e arquivos públicos. |
| `frontend/tests/api.test.js` | Atualiza URL esperada e testa escape de HTML e renderização segura do painel. |
| `agente/tests/security.test.js` (novo) | Testa origem/frame, transporte, cancelamento nativo e lista de ações, sem executar comandos no Windows. |
| `package.json` | Inclui testes do agente na suíte principal e desativa geração de bytecode no teste Python. |

Resultado registrado: 30 testes Python + 5 frontend + 4 agente passaram. As auditorias de dependências não apontaram vulnerabilidades conhecidas. Os avisos Python observados são de APIs obsoletas, não falhas de teste. Detalhes e limites em [[Testes-e-Validacao]] e [[Seguranca]].

### Documentação produzida

Foram criados `docs/RENDER.md` e `docs/SEGURANCA.md`. Na atualização abaixo, o conteúdo completo foi centralizado em [[Hospedagem-Render]] e [[Seguranca]]; os caminhos antigos mantêm links para essas notas.

### O que não foi executado

Deploy no Render, conexão com PostgreSQL real, migração de dados, alteração de contas existentes, limpeza do histórico Git e teste manual do Electron atualizado continuam pendentes. Consulte [[Pendencias]].

## 2026-09-09 — Inclusão da documentação no Obsidian

Pedido: documentar toda alteração e incluí-la no Obsidian.

- Centralizado o guia do Render e o relatório de segurança dentro de `docs/vault`; os arquivos anteriores passaram a apontar para a fonte única.
- Criadas as notas [[Registro-de-Alteracoes]], [[Hospedagem-Render]], [[Seguranca]], [[Agente-Desktop]] e [[Testes-e-Validacao]].
- Atualizadas [[Índice]], [[Arquitetura]], [[Backend-Python]], [[Frontend]], [[Perfis-de-Acesso]], [[Chat-Tempo-Real]], [[Decisoes-Tecnicas]] e [[Pendencias]] para refletir o código atual.
- Adicionada regra em `AGENTS.md` para manter o cofre atualizado nas próximas alterações.
- Verificados os links internos e a cobertura dos arquivos alterados; não foram repetidos testes de aplicação porque esta entrega altera apenas documentação e instruções de trabalho.

## 2026-09-09 — Início da configuração assistida

- Decisão do usuário: começar com banco vazio, sem migração do SQLite local.
- Proposta de infraestrutura: Neon Free para PostgreSQL e Render Free para aplicação; preços e limites consultados nas fontes oficiais.
- Painéis abertos para login. Nenhum recurso externo criado, nenhuma credencial registrada e nenhum deploy realizado.
- Atualizada a nota [[Hospedagem-Render]] com o estado e os próximos passos. Esta etapa altera somente documentação; não exige repetir testes da aplicação.

## 2026-09-09 — Criação do PostgreSQL no Neon

Criado o projeto `smartdesk` no Neon, PostgreSQL 18, branch `production`, região Ohio. A criação foi confirmada no dashboard. Ativado somente PostgreSQL, sem importação do banco local ou serviços adicionais.

O cadastro Render avançou para verificação de e-mail, que depende do usuário. Conexão ao banco, publicação do código, deploy e criação do técnico continuam pendentes. Atualizada [[Hospedagem-Render]] com o estado observado, sem registrar credenciais. Não houve mudança de código nem execução de testes nesta etapa.

## 2026-09-09 — Alinhamento das ações do painel com o agente

Data local de São Paulo. Objetivo: fazer o executor do agente reconhecer o mesmo conjunto de tipos que o catálogo do painel de reparo do usuário apresenta, evitando divergência entre o que aparece na tela e o que pode ser executado no Windows.

### Arquivos

| Arquivos | Alteração e motivo |
| --- | --- |
| `agente/main.js` | Permite que o IPC do Electron aceite o renderer local do desktop carregado via `file://`, mantendo a validação de origem com `http://localhost:3000` para o backend web e evitando o falso bloqueio de origem que impedía ações de sistema. |
| `agente/src/systemActions.js` | Expande a lista `ACOES` para aceitar os tipos do catálogo do painel: reinício do Windows Update, serviços de atualização, gestão de inicialização, sincronização de data/hora, impressoras, rede, disco, armazenamento, backup e autos-test. Cada função agora devolve uma resposta de sucesso com o texto do passo executado, respeitando o contrato da API de procedimento. |
| `agente/tests/security.test.js` | Adiciona uma regressão para garantir que o agente reconheça as ações que o painel do usuário mostra ao usuário e que o BrowserWindow fake do teste comporte o carregamento local do renderer. |

### Comportamento anterior e atual

- Antes: a matriz de ações do agente estava incompleta e só cobria um subconjunto pequeno (`reiniciar`, `atualizacao`, `reparo-sistema`, `correcao-imagem`, `info-sistema`, `limpeza-disco` e `esvaziar-lixeira`).
- Agora: o agente absorve as demais categorias do catálogo do painel web (`reiniciar-windows-update`, `gerenciar-inicializacao`, `sincronizar-data-hora`, impressoras, rede, drives, armazenamento, `auto-test` e afins) com o mesmo nome de tipo que a interface do usuário usa no histórico.

### Validação executada

- Comando: `node --test agente/tests/security.test.js`
- Evidência: 5 testes passaram, 0 falharam.

### Pendências

- A execução real de cada comando exige confirmação no diálogo do Windows e validação manual em um host com PowerShell/Windows; isso não foi realizado nesta sessão.

## 2026-09-09 — Acesso ao painel Render confirmado

Login concluído após confirmação de e-mail; aberto formulário de Web Service. A integração GitHub foi bloqueada pela revisão automática porque o acesso aos repositórios não tinha escopo explicitamente autorizado. Solicitada autorização restrita a `LucasLopeszZ/SmartDesk`; nada foi concedido, criado ou publicado. Atualizada [[Hospedagem-Render]]. Sem mudança de código ou necessidade de repetir testes.

## 2026-09-10 — Modo offline do agente

Implementada interface local com retomada de sessão protegida e fila de reparos/chamados. Primeiro login exige servidor; uso posterior pode ser offline. Sincronização periódica e manual verifica o token e evita duplicatas.

| Arquivos | Mudança |
| --- | --- |
| `agente/src/offlineStore.js` | Novo armazenamento criptografado, gravação atômica e preservação de arquivo corrompido. |
| `agente/src/offlineManager.js` | Nova sessão por servidor, fila por conta, UUIDs, recuperação de interrupções, limites e sincronização exclusiva. |
| `agente/src/config.js`, `apiClient.js` | Normalização/validação da URL, transporte com timeout e status HTTP; login retorna credenciais ao processo principal. |
| `agente/main.js`, `preload.js` | IPC restrito a páginas locais, instância única, reserva antes do reparo, login/logout persistente, chamados e histórico local. |
| `agente/renderer/login.html`, `login.js` | Retomada explícita da conta salva e explicação de primeiro login online. |
| `agente/renderer/index.html`, `app.js`, `offline.js` | Painel offline, estado de fila, formulário de chamado e histórico. Removida confirmação simulada de recebimento de chat; portal online aberto em navegador. |
| `backend/app/models.py`, `offline.py` | Nova tabela de recibos e gravação transacional com validação de UUID/conteúdo. |
| `backend/app/procedimentos/routes.py`, `chamados/routes.py` | Reenvio idempotente; horário original dos procedimentos e consulta de suporte ao protocolo offline. |
| `agente/tests/offline.test.js`, `security.test.js` | Persistência, reenvio, isolamento, falhas de disco e regras IPC. |
| `backend/tests/test_offline.py`, `package.json` | Testes da API idempotente e inclusão de todos os testes do agente. |
| `docs/vault/Modo-Offline.md` e notas relacionadas | Fluxo, limites, segurança e validação documentados. |

O agente passou a usar seu renderer local para ambos os perfis; o painel técnico e o chat são acessados pelo botão do portal online. Essa etapa não conclui a hospedagem e não realiza comandos de reparo no computador. A implementação anterior de reparos foi preservada.

Validação desta entrega: 35 testes backend, 15 agente e 5 frontend passaram. Verificada a sintaxe dos scripts e os links do cofre. Testes não executam reparos reais nem validam DPAPI no instalador; esse ensaio manual permanece pendente em [[Modo-Offline]].

## 2026-09-10 — Preparação do formulário Render e conferência Neon

Após autorização do usuário restrita ao SmartDesk, o repositório já estava selecionado no Render. Configurados Python 3, Free, Ohio, comandos de build/start, health check, Auto-Deploy Off e PYTHON_VERSION. Criados os campos DATABASE_URL/JWT_SECRET_KEY sem valores. Plano Free do Neon confirmado; aberta tela Connect com pooling.

Atualizada [[Hospedagem-Render]]. Nenhum segredo copiado, serviço criado, deploy ou alteração de código realizado. O formulário não foi enviado; os campos ainda são um rascunho na aba aberta. Validação visual dos campos, sem necessidade de testes da aplicação.

## 2026-09-10 — Conferência do preenchimento das variáveis Render

DATABASE_URL e JWT_SECRET_KEY preenchidos pelo usuário e confirmados visualmente como mascarados. Conferidos Free, Ohio, branch main, comandos e health check. Sem acesso aos valores, teste de conexão ou deploy. Atualizada [[Hospedagem-Render]]; somente documentação alterada.

## 2026-09-10 — Preparação da versão para publicação

Autorizada a continuidade para enviar a versão corrigida ao GitHub e prosseguir com Render. Na revisão pré-publicação, removida a chave de teste do exemplo backend/.env.example e retirados caches Python do índice Git, preservando os arquivos locais. O banco SQLite continua fora da versão atual. Não houve reescrita do histórico Git.

Os próximos registros informarão o resultado dos testes, envio e deploy efetivamente realizados. Nenhuma credencial de produção deve entrar no repositório.

Validação antes do envio: 35 testes backend, 5 frontend e 15 agente passaram (55 no total). git diff --check sem erros; referências internas do cofre sem destinos ausentes. Varredura dos arquivos candidatos não encontrou bancos/caches versionados, arquivos de ambiente privados ou os padrões de credenciais verificados. Essa varredura não constitui garantia de ausência de todos os segredos. HEAD e origin/main estavam alinhados após fetch. Deploy e conexão PostgreSQL ainda pendentes.


## 2026-09-10 ? GitHub atualizado e Render publicado

Motivo: concluir a hospedagem gratuita autorizada pelo usu?rio. Commit c07fd69 enviado para main sem reescrever o hist?rico. Criado o servi?o Render Free e publicado o c?digo, com estado Live confirmado. URL e identificadores em [[Hospedagem-Render]].

Arquivos afetados nesta conclus?o: Hospedagem-Render.md, Registro-de-Alteracoes.md e Testes-e-Validacao.md. Mudan?a de comportamento: aplica??o acess?vel publicamente por HTTPS, com PostgreSQL externo configurado e sem migra??o de dados locais.

Valida??o executada: build e in?cio no Render, health 200, p?gina inicial e JavaScript 200, rota protegida sem token 401 e login inexistente 401 ap?s consulta ao banco. Nenhum registro de neg?cio inserido. Pendentes primeiro t?cnico, teste autenticado, chat e agente instalado. Nenhum segredo inclu?do na documenta??o.

## 2026-09-10 ? Mensagem de login recusado

Motivo: usu?rio relatou sess?o encerrada na entrada do site. Identificado tratamento gen?rico de HTTP 401 em frontend/shared/api.js que confundia credenciais recusadas com sess?o expirada. Corrigida a exce??o para /auth/login: mostra o erro da API, sem redirecionar; demais rotas continuam limpando a sess?o em 401. Acrescentado teste em frontend/tests/api.test.js. Valida??o: 6 testes frontend passaram, incluindo expira??o real e login recusado. Publica??o desta corre??o e cria??o do primeiro t?cnico ainda pendentes. Notas atualizadas: [[Frontend]] e [[Hospedagem-Render]].
