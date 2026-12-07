---
tags: [smartdesk, historico, alteracoes]
---

# Registro de Alterações

## 2026-12-06 — Publicação do painel e proteção de contas

- Motivo: disponibilizar as alterações de segurança, edição e proteção das contas padrão.
- Publicação: código `622c5d6` enviado aos ramos `main` e `master`; deploy manual `dep-dcb064flk1mc73bqipj0` no Render informado como **Deploy succeeded | Live**.
- Preservação: snapshot manual Neon criado antes do deploy, sem expiração indicada. Contagem somente de leitura encontrou sete contas e ambas as contas padrão antes e depois; os números não comprovam a integridade de cada registro. As quatro tabelas novas existem após o deploy.
- Validação: 110 testes do backend, 37 do frontend e 59 do agente passaram antes da publicação; `/health` respondeu `ok`, painel e arquivo de visibilidade de senha responderam HTTP 200, e o JavaScript publicado contém edição e proteção das contas.
- Pendências: testes autenticados do painel, edição e chat em produção e restauração do snapshot ainda não realizados; instalador anterior não foi atualizado. Nenhuma conta ou registro foi alterado manualmente nesta publicação. Ver [[Hospedagem-Render]] e [[Testes-e-Validacao]].

## 2026-12-06 — Preparação para implantação com preservação das contas

- Motivo: preparar a publicação das melhorias do painel e de segurança, preservando o banco existente.
- Verificação: snapshot manual do Neon criado com sucesso em 2026-12-06 às 21:47:35, horário de São Paulo; painel informou que não expira. Uma consulta somente de leitura encontrou sete contas, incluindo as duas contas padrão. O histórico automático oferece seis horas; a restauração do snapshot ainda não foi testada.
- Código: a inicialização usa `create_all` para adicionar tabelas ausentes, sem recriar as tabelas existentes; conferir compatibilidade e permissões antes da implantação. Ver [[Hospedagem-Render]] e [[Testes-e-Validacao]].
- Validação anterior à publicação: 110 testes do backend em ambiente isolado, 37 do painel e 59 do agente passaram. Os avisos de depreciação do backend permanecem.
- Pendências: publicação e nova contagem após o deploy, testes autenticados e validação real de restauração. Os dados podem mudar entre as verificações por uso legítimo; não se deve prometer preservação absoluta.

## 2026-12-06 — Bloqueio de edição das contas padrão

- Motivo: preservar integralmente as contas padrão e alinhar visualmente os botões de edição e exclusão.
- Arquivos: `backend/app/auth/routes.py`, `backend/tests/test_edicao_contas.py`, `frontend/tecnico/app.js`, `frontend/shared/style.css`, `frontend/tests/contas.test.js`, [[Perfis-de-Acesso]], [[Frontend]], [[Testes-e-Validacao]] e este registro.
- Mudança: a API recusa qualquer edição das contas padrão, e o painel exibe “Conta protegida” sem ações para elas. O botão Editar ganhou ícone, cores e dimensões coerentes com Excluir. A alteração não impede acesso direto ao banco.
- Validação: testes de painel e de backend em ambiente isolado cobrem contas padrão e contas comuns. Revisão visual e produção pendentes; sem deploy nesta entrega. Ver [[Testes-e-Validacao]].

## 2026-12-06 — Edição de dados das contas

- Motivo: permitir ao técnico corrigir nome, e-mail, máquina e senha de contas pelo painel.
- Arquivos: `backend/app/models.py`, `backend/app/auth/routes.py`, `backend/tests/test_edicao_contas.py`, `frontend/tecnico/index.html`, `frontend/tecnico/app.js`, `frontend/shared/visual.css`, `frontend/tests/contas.test.js`, [[Perfis-de-Acesso]], [[Frontend]], [[Testes-e-Validacao]] e este registro.
- Mudança: formulário exige senha atual do técnico; edição de senha invalida sessões online anteriores no HTTP e chat, preservando histórico; auditoria registra somente identificadores e nomes de campos alterados. E-mails das contas protegidas não podem ser mudados nem atribuídos a outra conta. Não há edição de perfil.
- Validação: 108 testes do backend passaram em ambiente isolado; a suíte do painel passou com 35 testes antes do teste adicional de edição e, depois, os 8 testes de contas, incluindo o formulário. O diálogo real não foi testado visualmente. Ver [[Testes-e-Validacao]].
- Pendências: não publicado; requer criação das novas tabelas no PostgreSQL com permissão apropriada e teste de interface e implantação. Sessões offline armazenadas no dispositivo não podem ser revogadas remotamente enquanto estiver sem conexão. Técnico continua tendo poder de alterar senha de outro técnico; separação de administrador permanece pendente.

## 2026-12-06 — Contas protegidas e visualização de senha

- Motivo: impedir a exclusão das duas contas de referência e facilitar a conferência de senhas digitadas.
- Arquivos: `backend/app/auth/routes.py`, `backend/app/__init__.py`, `backend/tests/test_exclusao_contas.py`, `backend/tests/test_security.py`, `frontend/login.html`, `frontend/tecnico/index.html`, `frontend/tecnico/app.js`, `frontend/shared/senha.js`, `frontend/shared/visual.css`, `frontend/tests/contas.test.js`, `frontend/tests/senha.test.js`, `agente/renderer/login.html`, `agente/renderer/senha.js`, `agente/renderer/visual.css`, [[Perfis-de-Acesso]], [[Frontend]], [[Agente-Desktop]], [[Testes-e-Validacao]] e este registro.
- Mudança: o servidor recusa exclusão de `usuario@smartdesk.com` e `tecnico@smartdesk.com`, sem diferenciar maiúsculas; a lista apresenta conta protegida. Botões de olho mostram ou ocultam os campos de senha no login web, login do agente, cadastro e confirmação de exclusão.
- Validação: testes específicos verificaram a alternância de tipo e rótulo, o cancelamento, as proteções de contas e a preservação de seus registros em ambiente isolado. Ver [[Testes-e-Validacao]].
- Pendências: revisão visual em navegador e aplicativo real; as mudanças locais ainda não foram publicadas nem incluídas em novo instalador. A restrição atua na aplicação, não impede alterações diretas por alguém com acesso ao banco.

## 2026-12-06 — Reautenticação e avaliação do banco

- Motivo: dificultar exclusões por sessão roubada e verificar a exposição do banco online.
- Arquivos: `backend/app/auth/routes.py`, `backend/app/models.py`, `backend/app/validation.py`, `backend/tests/test_chat_http.py`, `backend/tests/test_exclusao_contas.py`, `frontend/tecnico/app.js`, `frontend/tecnico/index.html`, `frontend/tests/contas.test.js`, [[Perfis-de-Acesso]], [[Hospedagem-Render]], [[Testes-e-Validacao]] e este registro.
- Mudança: exclusão exige senha atual do técnico, usa formulário com campo protegido e grava identificadores em auditoria na mesma transação. Criar técnico também exige senha do responsável e tem limite de tentativas. Não foi criado perfil administrador nem alterado o banco online.
- Validação: 101 testes do backend em SQLite isolado e 32 do frontend passaram. O cancelamento, senha incorreta, limite, exclusão e auditoria foram testados. Não houve teste manual do diálogo nem da nova tabela no PostgreSQL.
- Verificação externa: no Render, variáveis sensíveis aparecem mascaradas. No Neon, projeto de banco mostra acesso pela internet de qualquer IP com credenciais, sem allowlist nem VPC no plano atual; recuperação histórica de seis horas e sem snapshots/schedule; um papel proprietário listado. Não foi confirmada a conexão da aplicação com identidade, certificados ou permissões desse papel.
- Histórico Git: arquivos `backend/.env` e `backend/instance/smartdesk.db` apareceram em versões antigas; o `.env` examinado usava SQLite e tinha chave JWT de 29 caracteres, sem confirmar relação com segredos atuais. Bancos históricos contêm contas e registros; conteúdo pessoal não foi exibido. Pendentes: avaliar exposição e rotação de credenciais eventualmente reutilizadas, backup e histórico do repositório, revisar TLS e privilégio mínimo, acesso de rede e perfil administrador. Nenhuma credencial foi registrada; sem deploy ou alteração da infraestrutura.

## 2026-12-06 — Proteções de sessão, chat e login

- Motivo: reduzir reutilização de sessão após saída e abuso dos limites de mensagens e login.
- Arquivos: `backend/app/models.py`, `backend/app/__init__.py`, `backend/app/auth/routes.py`, `backend/app/validation.py`, `backend/app/chat/socket_events.py`, `backend/tests/test_security.py`, `backend/tests/test_exclusao_contas.py`, `frontend/shared/api.js`, `frontend/tests/logout.test.js`, `agente/main.js`, [[Chat-Tempo-Real]], [[Modo-Offline]], [[Perfis-de-Acesso]], [[Testes-e-Validacao]] e este registro.
- Mudança: revogação persistida do token no logout online, inclusive no Socket.IO; limite de 60 mensagens por minuto por usuário no Socket.IO; limite global de login substituído por limite por endereço observado e limite por conta mantido. Exclusões limitadas por técnico e registradas em log por identificadores. Em falha, o painel e o agente informam que a sessão só foi encerrada localmente.
- Validação: 97 testes do backend passaram em SQLite isolado antes das últimas alterações; depois, 36 testes específicos de segurança e exclusão passaram. Também passaram 31 testes do frontend e 59 do agente. O teste de limite de chat gravou 60 mensagens fictícias e rejeitou a próxima; o teste de logout confirmou rejeição no HTTP e no chat.
- Pendências: validar endereço real atrás do proxy Render; limites usam memória local e não são compartilhados entre processos; conta conhecida pode ser temporariamente bloqueada; exclusão ainda permite técnico e precisa de proteção adicional; infraestrutura PostgreSQL, histórico Git, CSP e backups não auditados. Logout offline não revoga token remoto. Alterações não publicadas e instalador anterior não as inclui.

## 2026-12-05 — Novo instalador do agente Windows

- Motivo: gerar um instalador atualizado após relatos de instalação antiga que não terminava.
- Arquivos: `agente/main.js`, `agente/package.json`, `agente/package-lock.json`, `agente/tests/instalador.test.js`, [[Agente-Desktop]], [[Testes-e-Validacao]] e este registro. Artefatos gerados em `agente/out/make/squirrel.windows/x64`.
- Mudança: tratar eventos Squirrel sem iniciar a interface; versão do agente atualizada para 1.0.2. O instalador usa o ícone SmartDesk já configurado.
- Validação: 59 testes do agente aprovados; Forge concluiu `npm.cmd run make`; pacote ASAR contém versão, chat, API padrão e tratamento Squirrel; executável empacotado encerrou com código 0 em `--squirrel-obsolete`. Instalador de 153.268.224 bytes; SHA-256 em [[Agente-Desktop]].
- Pendências: instalação completa, atalhos, execução normal do agente instalado e login real não verificados; sem commit, push ou publicação em Releases nesta entrega. Não há confirmação de que a causa exata do problema anterior era o tratamento Squirrel.

## 2026-12-05 — Teste online da exclusão com histórico

- Motivo: verificar a exclusão de uma conta descartável com registros, mediante confirmação explícita.
- Resultado: após falha inicial de conexão registrada abaixo, publicada a verificação de conexões e repetida a exclusão autorizada; o painel informou sucesso e a conta não apareceu na lista depois de atualizar a página. Após recarregar, também não apareceu nos contatos do chat.
- Limites: a remoção física de cada registro no PostgreSQL não foi inspecionada diretamente; não houve teste de concorrência ou desconexão deliberada. O ajuste de conexão foi publicado no commit `b565df8`.
- Notas: [[Testes-e-Validacao]], [[Hospedagem-Render]] e [[Perfis-de-Acesso]]. Nenhuma alteração de código nesta verificação.

## 2026-12-05 — Publicação da verificação de conexões

- Motivo: evitar reutilização de conexões ociosas já encerradas após erro 500 na autenticação de uma exclusão de teste.
- Ação: commit `b565df8` enviado à `main` e `master`; deploy manual da `main` ficou `Deploy succeeded | Live` no Render.
- Validação: suíte local do backend passou com 95 testes, incluindo simulação de conexão SQLite encerrada; Render confirmou deploy e health check interno.
- Pendências: recuperação sob condições reais no PostgreSQL não comprovada; a conta de teste não foi excluída na tentativa que retornou 500. O ajuste não recupera transações que percam conexão durante a execução. Ver [[Hospedagem-Render]] e [[Testes-e-Validacao]].

## 2026-12-05 — Conexões encerradas antes da exclusão

- Motivo: teste autorizado de exclusão em produção retornou HTTP 500; logs mostraram conexão SSL do PostgreSQL encerrada durante a consulta de autenticação. A conta de teste continuou na listagem; não houve confirmação de exclusão.
- Mudança: `backend/app/config.py` ativa `pool_pre_ping` para conferir conexões antes de reutilizá-las; `backend/tests/test_config.py` simula conexão ociosa encerrada. Notas [[Hospedagem-Render]] e [[Testes-e-Validacao]] atualizadas.
- Validação executada: 95 testes do backend passaram em ambiente local, incluindo recuperação de conexão SQLite encerrada; 182 avisos de depreciação.
- Limitações: ainda não comprovada a recuperação no PostgreSQL do Render; o teste não cobre conexão perdida durante uma transação. Nova tentativa de exclusão e deploy da correção ainda não realizados neste registro.

## 2026-12-05 — Deploy da exclusão com registros

- Motivo: publicar a regra de exclusão com registros vinculados, após os testes locais documentados abaixo.
- Ação: commit `0ec1027` enviado às branches `main` e `master` e deploy manual da `main` no Render; serviço informou `Deploy succeeded | Live`.
- Validação: `/health` público respondeu HTTP 200; o JavaScript do painel publicado corresponde ao commit e contém o novo aviso; uma requisição de exclusão sem autenticação retornou HTTP 401.
- Pendências: exclusão com registros no PostgreSQL online ainda não foi executada nesta verificação; não houve exclusão de conta nesta etapa. Dados pendentes somente no computador do agente permanecem locais. Ver [[Hospedagem-Render]] e [[Testes-e-Validacao]].

## 2026-12-05 — Exclusão de conta com registros vinculados

- Motivo: permitir, a pedido do usuário, excluir uma conta mesmo quando possui histórico, removendo também seus registros vinculados.
- Arquivos: `backend/app/auth/routes.py`, `backend/tests/test_exclusao_contas.py`, `backend/tests/test_chat_http.py`, `frontend/tecnico/app.js`, `frontend/tests/contas.test.js`, [[Perfis-de-Acesso]], [[Frontend]], [[Testes-e-Validacao]] e este registro.
- Comportamento: técnicos podem excluir outras contas com chamados, procedimentos, mensagens e recibos de sincronização, apagados na mesma transação; falhas de integridade revertem a operação. O painel alerta sobre exclusão permanente, mensagens compartilhadas e pendências locais que não são removidas. Preservados os bloqueios de autoexclusão e de acesso com tokens antigos.
- Validação efetiva: 94 testes do backend em banco SQLite temporário e 30 do frontend passaram; testes verificam tipos de vínculo, isolamento de outros usuários, proteção de acesso e rollback. Backend emitiu 182 avisos de depreciação. Uma primeira execução expôs teste de regra antiga, atualizado antes da suíte final.
- Pendências: testes de concorrência em PostgreSQL, confirmação visual completa e verificação autenticada no serviço publicado. Sem commit, push, deploy ou exclusão de contas nesta alteração. Pendências ainda no agente não são apagadas.

## 2026-12-05 — Verificação online de exclusão e chat

- Motivo: verificar a versão recém-publicada usando contas de teste autorizadas.
- Validação: uma conta técnica descartável foi excluída pelo painel após confirmação explícita; o painel informou sucesso e a conta não apareceu após atualizar a página. O chat carregou o histórico de uma conta de teste, sem envio de mensagens novas.
- Achado: a lista de contatos do chat que já estava aberta ainda mostrava a conta excluída até a atualização; precisa de revisão. A transmissão e a recepção de mensagens não foram verificadas nesta etapa.
- Pendências: definir como permitir exclusão quando há histórico ou verificações pendentes; preservar registros ou apagá-los são decisões distintas. O comportamento atual bloqueia a exclusão nessas condições. Sem mudança no código.
- Notas: [[Perfis-de-Acesso]], [[Chat-Tempo-Real]] e [[Testes-e-Validacao]].

## 2026-12-05 — Publicação da versão integrada no Render

- Motivo: atualizar o painel online com as alterações de chat, login e informações sobre vínculos na exclusão de contas.
- Ação: deploy manual do commit `5e6db22` da branch `main` no serviço SmartDesk. Nenhuma alteração do código da aplicação nesta etapa.
- Validação: Render informou serviço ativo e health check HTTP 200; `/health` público respondeu 200; arquivos de chat e do painel técnico corresponderam ao commit publicado; consultas sem autenticação às rotas de contatos, mensagens e exclusão retornaram 401.
- Pendências: envio e recebimento autenticados e exclusão efetiva não testados em produção; exigem contas descartáveis autorizadas. O deploy web não atualiza executáveis instalados. Ver [[Hospedagem-Render]], [[Chat-Tempo-Real]] e [[Testes-e-Validacao]].


## 2026-12-05 — Integração segura das alterações locais

- Motivo: reunir as alterações locais e o histórico da branch teste com a main atual, antes da organização das branches.
- Arquivos: agente desktop, backend de autenticação e testes, frontend de login, chat e contas, testes associados e notas temáticas do cofre; lista completa no commit de integração.
- Comportamento: incorpora chat e acesso offline no agente, validações de login, indicação dos vínculos que bloqueiam exclusão e ícone SmartDesk no executável. PDFs marcados como removidos localmente foram preservados na integração.
- Validação executada: 30 testes de frontend, 58 do agente e 94 do backend aprovados na cópia isolada. Backend: 174 avisos de depreciação. A primeira execução restrita não completou sem erro de preparação; a repetição com acesso apropriado passou. `git diff --check` sem erros.
- Pendências: validar manualmente os fluxos publicados e o instalador em Windows; planilhas locais não foram incluídas nesta integração. Publicação e exclusão de branches ainda não realizadas no momento deste registro. Ver [[Testes-e-Validacao]].


## 2026-10-31 — Consolidação dos testes na main

- Motivo: integrar as suítes das outras branches somente após validar a combinação completa, sem apagar testes existentes nem incluir alterações locais não relacionadas.
- Arquivos: `agente/tests/Apresentacao`, `agente/tests/complementares` e três auxiliares respectivos; `backend/tests` (fixtures, testes complementares e guia); `package.json` (descoberta recursiva dos testes do agente); esta nota e [[Testes-e-Validacao]]. Sem mudanças na lógica da aplicação.
- Integração: base `3892258`; fontes `teste` (`a9645e7`) e `Teste-Natan` (`131f1ad`). Incorporados apenas os arquivos necessários aos testes. As remoções da segunda branch não foram aplicadas; as duas versões dos testes de modelos e offline continuam ativas.
- Validação executada antes da publicação: 17 testes do frontend, 70 do backend e 52 do agente aprovados, incluindo PowerShell. Primeira execução do backend bloqueada no preparo de um diretório temporário em um caso; repetição completa com acesso apropriado passou. Comandos e limites em [[Testes-e-Validacao]].
- Pendências: avisos de depreciação do backend não tratados nesta entrega de testes. Nenhum teste em produção ou deploy manual realizado.

## 2026-11-26 — Correções das falhas classificadas no teste alfa

- Motivo: o relatório `TESTE_ALFA_PROJXXX_DDMMAAAA.pdf` classificou quatro falhas: ausência de acesso offline, chat sem envio, campos de login aceitando apenas espaços e retorno a tela protegida pelo botão Voltar após logout.
- Implementado: mantido o botão de conta salva no agente e a integração de chat entregue na revisão anterior; acrescentada rejeição de campos com apenas espaços no painel, agente e API. O logout agora usa substituição de histórico, a sessão inválida é descartada e as páginas de técnico e usuário conferem a sessão ao serem restauradas pelo navegador.
- Arquivos afetados nesta revisão: `frontend/shared/api.js`, `frontend/login.js`, `frontend/tecnico/index.html`, `frontend/tecnico/app.js`, `frontend/usuario/index.html`, `frontend/usuario/app.js`, `agente/renderer/login.js`, `backend/app/auth/routes.py`, `frontend/tests/login.test.js`, `frontend/tests/logout.test.js`, `agente/tests/login.test.js`, `backend/tests/test_api.py` e as notas [[Frontend]], [[Agente-Desktop]] e [[Testes-e-Validacao]].
- Mudança de comportamento: preenchimentos vazios ou só com espaços recebem orientação clara e não são enviados ao servidor. Após sair, Voltar não deve reabrir conteúdo protegido. Uma sessão corrompida deixa de derrubar a página e passa a ser apagada.
- Validação efetivamente executada: 13 testes de frontend, 3 do agente e 30 do backend aprovados nos casos direcionados. As suítes completas também passaram: 30 frontend, 44 agente e 76 backend. A primeira tentativa completa no ambiente restrito não criou arquivos temporários, mas a repetição no ambiente normal do Windows concluiu sem falhas. Permanecem 157 avisos preexistentes do SQLAlchemy sobre APIs obsoletas. Em computador Windows normal, diagnósticos de sistema, rede, latência, firewall, disco, unidades externas, impressoras e ambos os autotestes retornaram sucesso. Não foram executados reparos ou comandos destrutivos.
- Pendências: não foram publicados backend, frontend ou instalador; a validação visual manual em navegador/Electron e a confirmação do chat em ambiente publicado continuam necessárias. As demais anotações do teste alfa são melhorias, requisitos a confirmar ou cenários sem falha comprovada nesta rodada.

## 2026-11-01 — Exclusão de contas no painel técnico

- Motivo: permitir ao técnico remover contas pela página Cadastro.
- Implementado: coluna Ações e botão Excluir com confirmação, bloqueio de cliques repetidos, mensagens de erro e atualização da lista. Backend autoriza somente técnicos, impede autoexclusão e preserva contas com chamados, procedimentos, mensagens ou recibos offline. Exclusão sem histórico remove a conta permanentemente.
- Segurança: transação com tratamento de integridade; bloqueio de técnicos no PostgreSQL para exclusões concorrentes; nova tabela `contas_excluidas` e identificação da criação da conta nos tokens impedem que sessões antigas acessem IDs reutilizados. A verificação é compartilhada pelo HTTP e pelo chat; tabela criada automaticamente na inicialização.
- Arquivos: `backend/app/auth/routes.py`, `backend/app/models.py`, `backend/app/__init__.py`, `backend/app/chat/socket_events.py`, `frontend/tecnico/app.js`, `frontend/tecnico/index.html`, `frontend/shared/style.css`, `backend/tests/test_exclusao_contas.py`, `frontend/tests/contas.test.js` e notas [[Frontend]], [[Perfis-de-Acesso]], [[Testes-e-Validacao]].
- Validação executada: `npm.cmd run test:frontend` — 22 aprovados; `.venv/Scripts/python.exe -B -m pytest -q` — 63 aprovados, incluindo 11 casos novos de backend. Cinco casos novos de frontend. Primeira execução completa encontrou erro de permissão na pasta temporária de um teste de backup; repetição com acesso autorizado passou integralmente. Permanecem 126 avisos de APIs obsoletas (datetime.utcnow/Query.get). Links temáticos e diff do código verificados.
- Limites e pendências: testes desta cópia local no ramo `teste`, com SQLite em memória e DOM simulado. Sem validação visual, concorrência real em PostgreSQL, deploy no Render, commit ou push nesta entrega. Nenhuma conta real foi excluída. Testes do agente não repetidos porque seu código não foi alterado. Alterações locais anteriores preservadas.

## 2026-10-30 — Branch de desenvolvimento e verificação de proteção da main

- Motivo: preparar um ramo para futuras atualizações e impedir alterações diretas na main.
- Implementado: referências remotas atualizadas; branch `codex/desenvolvimento` criada a partir de `origin/main` e enviada ao GitHub. Checkout local mantido em `teste` para preservar as alterações de trabalho existentes.
- Verificação: API confirmou acesso administrativo, repositório privado e main como branch padrão. Consulta da proteção retornou HTTP 403 com exigência de GitHub Pro ou repositório público.
- Pendência: a main **não está protegida**. Não foi alterada a visibilidade nem contratado plano. A proteção desejada é exigir pull request, uma aprovação, resolução de conversas e impedir force-push/exclusão, incluindo administradores, quando o recurso estiver disponível.
- Arquivo afetado: este registro. Nenhuma alteração no código e nenhum teste da aplicação necessário nesta operação de Git.

## 2026-10-30 — Publicação do instalador Windows no GitHub Releases

- Motivo: disponibilizar o executável para download, mantendo os artefatos grandes de `agente/out/` fora dos commits.
- Ações: novo `npm.cmd run make` executado na pasta `agente`; instalador anterior de setembro substituído por um pacote gerado em 2026-10-30. Release `v1.0.0` criada e publicada no commit `a9645e76bf32461cc9f0a387803d65239691941a` do ramo `teste`.
- Resultado: [Release SmartDesk 1.0.0](https://github.com/LucasLopeszZ/SmartDesk/releases/tag/v1.0.0), asset `SmartDesk-1.0.0-Setup.exe`, 153.293.824 bytes. Upload inicialmente em rascunho; publicação após validação.
- Validação executada: Electron Forge concluiu make com sucesso; API confirmou release pública (`draft: false`), asset uploaded, tamanho correspondente e SHA-256 remoto igual ao local: `0cb25479c5703ec8ee41eb582a553a90b727b17ce6cc1aa949c36acc81c79905`.
- Arquivos documentais: [[Agente-Desktop]] e este registro. Instalador permanece ignorado pelo Git. Demais alterações locais preexistentes foram preservadas.
- Pendências: instalação e abertura em outra máquina ainda não validadas nesta publicação. Sem deploy do painel web; notas desta etapa ainda não commitadas.

## 2026-10-19 — Integração dos testes no ramo teste

- Motivo: sincronizar e publicar no ramo `teste` os testes e o guia preparados nesta conversa.
- Integração: referências remotas atualizadas; ramo local criado a partir de `origin/teste` e commits de `main` integrados por merge sem conflitos, preservando os testes de backend já existentes no destino.
- Arquivos ajustados nesta etapa: `docs/vault/#U00cdndice.md` renomeado para `docs/vault/Índice.md`, restaurando o destino dos links `[[Índice]]`; este registro atualizado.
- Validação: merge concluído, alterações integradas conferidas e destino do índice verificado. Testes não repetidos, pois não houve nova alteração de lógica ou conteúdo dos testes; resultados da revisão anterior permanecem registrados em [[Testes-e-Validacao]].
- Publicação: envio ao remoto `origin/teste` preparado nesta entrega; o resultado do envio será confirmado no retorno ao usuário. Sem deploy da aplicação.

## 2026-10-19 — Redução da apresentação e atualização da base Git

- Motivo: reduzir a quantidade de cenários e facilitar a explicação, mantendo um exemplo de integração local.
- Base: `fetch origin` e atualização fast-forward de `d0c1dc5` para `3892258`, incorporando os dois commits novos antes do commit desta entrega. Alterações locais preservadas temporariamente em stash e reaplicadas; conflito somente neste registro resolvido mantendo os históricos local e remoto.
- Arquivos: seis arquivos transferidos de `agente/tests/Apresentacao` para `agente/tests/complementares` (API, chamados, resposta incompleta, cancelamento, sessão e sincronização); guia [[Apresentacao-dos-Testes-do-Agente]], [[Testes-e-Validacao]], [[Índice]], este registro e `output/pdf/SmartDesk-Guia-Explicativo-dos-Testes.pdf`. A entrega inclui os testes e auxiliares ainda não commitados das etapas anteriores.
- Comportamento: apresentação com 6 cenários em 5 arquivos, sendo 5 unitários e 1 de integração local; 8 cenários avançados preservados fora da apresentação. PDF refeito com 5 páginas, termos simples, trechos e localização do código-fonte. Sem mudança no código de produção.
- Validação: execução conjunta dos 6 cenários de apresentação e 8 complementares, 14 aprovados e 0 falhas. PDF com 5 páginas confirmado por extração e revisão visual de todas as páginas. Links e referências conferidos. Testes técnicos anteriores e suítes frontend/backend não repetidos nesta revisão.
- Pendências: cobertura didática não integral; criptografia e rede continuam simuladas. Publicação remota e deploy não executados nesta entrega.

## 2026-10-18 — Mapa do código-fonte no PDF dos testes

- Motivo: mostrar no código de produção onde cada teste atua, além de explicar o próprio teste.
- Arquivos: `output/pdf/SmartDesk-Guia-Explicativo-dos-Testes.pdf`, [[Apresentacao-dos-Testes-do-Agente]] e este registro.
- Alteração: PDF ampliado de 8 para 13 páginas, preservando as oito anteriores. Cinco páginas novas relacionam os 14 cenários aos módulos, funções, números de linha e trechos reais extraídos dos arquivos consultados; explicam como localizar as linhas no editor.
- Validação: conferência dos trechos no código-fonte, extração/contagem de 13 páginas, renderização e revisão visual das cinco páginas acrescentadas, sem cortes observados. Sem alterações na aplicação ou testes; testes não repetidos nesta entrega documental.
- Pendências: linhas devem ser conferidas novamente se o código-fonte mudar. Sem commit, push ou deploy.

## 2026-10-18 — PDF explicativo dos testes para iniciantes

- Motivo: disponibilizar material resumido, com explicações acessíveis das partes do código e dos 14 cenários.
- Arquivos afetados: `output/pdf/SmartDesk-Guia-Explicativo-dos-Testes.pdf`, [[Apresentacao-dos-Testes-do-Agente]] (link para o PDF) e este registro.
- Conteúdo: 8 páginas com fundamentos, termos JavaScript, exemplos comentados, localização do código testado, simulações, limites e comandos. Diferencia o limite real de 2 minutos da simulação imediata de encerramento.
- Validação executada: extração de texto das 8 páginas, renderização com Poppler e inspeção visual de todas as páginas; sem cortes ou sobreposições observados. Link relativo do PDF conferido. Os resultados 14/14 e 32/32 são da revisão anterior; não houve nova execução dos testes para esta entrega documental.
- Pendências: nenhuma para entrega do PDF. Código da aplicação inalterado; sem commit, push ou deploy.

## 2026-10-18 — Conclusão e revisão dos 14 testes de apresentação

- Motivo: solicitação de finalizar os testes faltantes, revisar os acrescentados e preparar material explicativo.
- Arquivos afetados: `agente/tests/Apresentacao/conexao/conexao.test.js` (import corrigido), `execucao/cancelamento.test.js` (preenchido), novos arquivos sob `Apresentacao/api`, `chamados`, `sessao`, `armazenamento` e `sincronizacao`; `agente/tests/helpers/agentHarness.js` (declarações e caminhos corrigidos), novos `apiHarness.js` e `offlineHarness.js`; notas [[Testes-e-Validacao]], [[Apresentacao-dos-Testes-do-Agente]], [[Índice]] e este registro.
- Comportamento: suíte didática concluída com 14 cenários em 11 arquivos. API/Electron/processos simulados; quatro cenários integram módulos locais e arquivos temporários reais com criptografia simulada. Código de produção não alterado.
- Validação executada: apresentação 14/14; arquivos existentes login/security/systemActions/offline 32/32. Primeira tentativa na restrição do ambiente: 10 aprovados e 4 falhas EPERM ao renomear arquivo; repetição autorizada fora da restrição: todos aprovados. Links locais e internos da documentação conferidos; diff sem erros de whitespace.
- Pendências: cobertura não é integral; integração real com Windows, Electron, servidor, criptografia DPAPI e banco não realizada. Guia detalha os limites de cada cenário. Sem commit, push ou deploy nesta entrega.

## 2026-10-18 — Pastas para escrita manual dos testes

- Motivo: usuário deseja escrever os testes pessoalmente, com orientação.
- Alterações: criadas oito subpastas vazias em `agente/tests/Apresentacao`: `acoes`, `conexao`, `execucao`, `chamados`, `api`, `sessao`, `armazenamento`, `sincronizacao`; atualizado o roteiro em [[Testes-e-Validacao]] e este registro.
- Comportamento: nenhum código de teste ou produção criado ou alterado nesta etapa. Arquivos existentes preservados.
- Validação: listagem confirmou as oito pastas; instruções e links conferidos. Testes não executados, pois só houve organização e documentação.
- Pendências: usuário escrever os testes; pastas vazias não entram no Git. Sem commit, push ou deploy.

Ver também: [[Índice]] · [[Seguranca]] · [[Hospedagem-Render]] · [[Testes-e-Validacao]]

## Política de documentação

Toda alteração no projeto deve ser documentada neste cofre na mesma entrega. Registrar data, motivo, arquivos afetados, comportamento anterior e atual, validação e pendências. Atualizar também as notas temáticas e o [[Índice]] quando necessário. Não registrar senhas, tokens ou dados pessoais. Resultados de testes devem indicar o que foi realmente executado; preparação não significa publicação.

## 2026-10-19 — Correção do teste de sanitização do painel técnico

Data local de São Paulo. O teste de integração de carregamento de máquinas falhava por configurar incorretamente o contexto `vm`: `Sessao` é um `const` lexical do módulo e não fica exposto como `contexto.Sessao`; além disso, carregar `shared/api.js` substitui o mock inicial de `api`. O harness agora configura a sessão pelo `sessionStorage`, injeta a resposta simulada depois de carregar o módulo e fornece o elemento do nome do usuário usado na inicialização do painel.

### Arquivos afetados

| Arquivos | Alteração e motivo |
| --- | --- |
| `frontend/tests/painel.test.js` | Ajusta o contexto DOM, a sessão simulada e o mock de API para testar o fluxo de renderização com `escapeHtml` real. |
| `docs/vault/Testes-e-Validacao.md` | Registra a causa da falha e o resultado atualizado da suíte frontend. |
| `docs/vault/Registro-de-Alteracoes.md` | Registra motivo, arquivos afetados, mudança, validação e pendências. |

### Alteração de comportamento

Nenhum comportamento de produção foi alterado. O teste agora alcança a renderização da tabela e verifica que o conteúdo com `<script>` é escapado antes de ser inserido no HTML.

### Validação executada

- `npm.cmd --prefix frontend test`: 17 testes passaram, 0 falharam.
- Uma execução anterior à correção reproduziu 1 falha em 17 testes, com `TypeError` ao acessar `contexto.Sessao.salvar`.

### Pendências

- Nenhuma pendência relacionada a esta correção. As suítes backend e do agente não foram executadas nesta alteração restrita ao teste frontend.
## 2026-10-18 — Terceiro teste didático: conexão confirmada

- Motivo: complementar o cenário negativo com a interpretação de um diagnóstico positivo.
- Arquivos: `agente/tests/Apresentacao/conexao.test.js`, `docs/vault/Testes-e-Validacao.md` e este registro (incluindo reposicionamento do texto da política sob seu título).
- Comportamento: novo teste exige sucesso e mensagem com destino e interface quando a resposta simulada informa conexão confirmada. Código de produção inalterado.
- Validação executada: `node --test agente/tests/Apresentacao/conexao.test.js`, 2 aprovados, 0 falhas. Instruções e referência a [[Testes-e-Validacao]] conferidas; nenhuma nota nova.
- Pendências: demais cenários e integração real. Sem commit, push ou deploy.

## 2026-10-18 — Segundo teste didático: conexão indisponível

- Motivo: avançar na apresentação com a interpretação de uma resposta de diagnóstico simulada.
- Arquivos: `agente/tests/Apresentacao/conexao.test.js`, `docs/vault/Testes-e-Validacao.md` e este registro.
- Comportamento: adicionado cenário unitário que exige resultado de falha e mensagem do destino quando o diagnóstico informa `conectado: false`, mesmo sem erro do processo. Código de produção inalterado.
- Validação executada: `node --test agente/tests/Apresentacao/conexao.test.js`, 1 aprovado, 0 falhas. Guia atualizado em [[Testes-e-Validacao]], sem novas notas; links internos existentes preservados.
- Pendências: cenário positivo e demais testes didáticos; integração real não executada. Sem commit, push ou deploy.

## 2026-10-18 — Primeiro teste didático do agente

- Motivo: iniciar a construção gradual dos testes para apresentação acadêmica, com execução individual e explicação do comportamento.
- Arquivos afetados: `agente/tests/Apresentacao/acoes.test.js`, `docs/vault/Testes-e-Validacao.md` e este registro.
- Mudança: pasta de apresentação anteriormente vazia passa a conter um teste de rejeição de ação desconhecida, com verificação de ausência de chamadas de processo. Código de produção e testes existentes permanecem inalterados.
- Validação executada: `node --test agente/tests/Apresentacao/acoes.test.js`, 1 aprovado, 0 falhas. Guia e link para [[Testes-e-Validacao]] conferidos; nenhuma nota nova criada.
- Pendências: próximos cenários serão construídos gradualmente; este exemplo não comprova integração real nem cobertura completa. Sem commit, push ou deploy nesta entrega.

## 2026-09-10 — Padronização do suporte online do chat compartilhado

Data local de São Paulo. O ajuste garante que o rodapé de suporte em qualquer painel web do SmartDesk crie e abra o painel de chat compartilhado do módulo `frontend/shared/chat.js`, evitando o comportamento de `toggleChat()` ficar dependente de um `iniciarChat()` anterior e permitindo a abertura do suporte com um único clique na sidebar, sem depender de um HTML inline diferente por perfil.

### Arquivos afetados

| Arquivos | Alteração e motivo |
| --- | --- |
| `frontend/shared/chat.js` | Centraliza a criação do `chat-painel`, registra o formulário local e faz `toggleChat()` criar a caixa automaticamente quando o painel existe no DOM e ainda não foi montado. |
| `frontend/tecnico/index.html` | Mantém o rodapé de suporte com `id="btn-suporte-online"` para o mesmo seletor de suporte usado em qualquer perfil. |
| `frontend/usuario/index.html` | Mantém o rodapé de suporte com `id="btn-suporte-online"` para sincronizar o botão com o chat compartilhado. |

### Alteração de comportamento

| Área | Comportamento anterior | Comportamento atual |
| --- | --- | --- |
| Suporte online em web | O botão do rodapé só alternava o `chat-painel` quando a conversa já tiver sido iniciada com `iniciarChat()`. | O rodapé usa `toggleChat()` e o módulo de chat cria o painel em memória quando ele ainda não existe, preservando o fluxo de abertura consistente entre os painéis. |
| Painel de chat | O formulário ficava preso ao percurso de montagem do `iniciarChat()` e não era reutilizável como caixa de apoio. | A caixa de chat passa a ser gerada por um gerador compartilhado com o mesmo namespace (`chat-painel`, `chat-form`, `chat-fechar`). |

### Validação executada

- Validação estática do arquivo de chat compartilhado com `get_errors` em `frontend/shared/chat.js` retornou `No errors found`. A execução do front web não foi iniciada nesta sessão, então a verificação é de estrutura e encaixe do fluxo, não de cenário de navegador completo.

### Pendências

- Validar o clique do botão de suporte em ambos os perfis no navegador com uma sessão real autenticada e um técnico existente.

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

## 2026-09-11 - Preparacao de migracao definitiva e reparos Windows

Usuario alterou a escolha anterior: transferir dados SQLite para Neon e usar Render como principal. Arquivos: backend/migrate_to_neon.py, backend/tests/test_migration.py, Migrar-para-Neon.cmd, agente/src/config.js, apiClient.js, systemActions.js e agente/tests/systemActions.test.js. Motivo: falhas de entrada, comandos de sistema, drives e armazenamento.

Implementado: destino padrao do Electron no Render, espera de API de 90s para partida do servico gratuito; PowerShell via execFile/EncodedCommand para evitar problemas de aspas; campos FreeSpace/Size corrigidos; elevacao com UAC e codigo de saida conferido para SFC/DISM, verificacao de disco, otimizacao, Update, spooler e horario. CHKDSK usa /scan na unidade do sistema, sem pergunta interativa de /f. Outros comandos ainda exigem revisao; nao declarar todas as funcoes validadas.

Migrador: backup consistente, leitura sem alterar origem, contagens, validacao de integridade, destino PostgreSQL com TLS, bloqueio das tabelas, recusa de destino nao vazio, transacao, preservacao de IDs/hashes e comparacao de conteudo. Reinicia sequencias para novos IDs. Nao importa senhas em texto. Backup .db permanece ignorado no Git. Nenhum dado enviado nesta etapa.

Validacao: simulacao no SQLite real passou; 4 usuarios, 1 chamado, 5 mensagens, 64 procedimentos e 27 recibos offline. Dois testes de backup/destino e tres testes simulados de PowerShell passaram, assim como os 15 testes existentes do agente. Sintaxe JS verificada. Correcao anterior do login confirmada no arquivo publico e health HTTP 200.

Pendentes: usuario informar URL Neon no prompt oculto do lancador, execucao e validacao real da transferencia PostgreSQL, login com conta migrada, teste manual Windows/UAC, novo instalador e sincronizacao. Nao foram executados comandos de reparo reais. Alteracoes preexistentes em chat, HTML, app.js e testes frontend foram preservadas. Detalhes em [[Hospedagem-Render]] e [[Agente-Desktop]].

## 2026-09-11 - Botao Sair no Electron

Motivo: usuario confirmou login funcional, mas Sair nao respondia. O bloqueio busy impedia logout durante reparo e a promessa IPC nao tinha tratamento visual. Arquivos: agente/main.js, agente/renderer/index.html, agente/renderer/offline.js e agente/tests/security.test.js; nota [[Agente-Desktop]] atualizada.

Implementado: logout limpa acesso salvo e retorna ao login mesmo com reparo ativo. Resultado segue associado ao registro original; nao cancela comando Windows. Login continua bloqueado enquanto o reparo termina. Saida durante confirmacao cancela a execucao antes da reserva; versao da sessao impede login pendente de restaurar acesso depois de sair. Botao mostra SAINDO e erro visivel se falhar.

Validacao: 20 testes agente passaram, incluindo logout durante reparo e durante confirmacao. Nenhum comando Windows real executado. Alteracao local; exige reiniciar o Electron executado deste projeto depois de concluir reparos ativos. Instalador existente ainda precisa ser reconstruido. Login funcional informado pelo usuario nao equivale a auditoria da migracao do banco.

## 2026-09-13 — Correção de comandos de reparo e chat

Motivo: pedido do usuário para corrigir os problemas encontrados na revisão e analisar reparos que retornam erro.

Arquivos: agente/src/systemActions.js, agente/src/cleanTemporary.ps1, agente/main.js, agente/renderer/app.js, agente/renderer/offline.js; frontend/usuario/app.js, frontend/shared/chat.js; backend/app/chat/socket_events.py; agente/tests/systemActions.test.js, agente/tests/powershell.test.js, agente/tests/helpers/actionsHarness.js, agente/tests/security.test.js; frontend/tests/chat.test.js; backend/tests/test_chat_ack.py; notas [[Agente-Desktop]], [[Reparos-Windows]], [[Chat-Tempo-Real]], [[Testes-e-Validacao]], [[Índice]] e este registro.

Implementado: limites de caminho e remoção sem curingas na limpeza; preservação de arquivos recentes/links e contagem de falhas; comandos administrativos de rede/impressão com UAC; substituição do método CIM incorreto por Remove-PrintJob; impressão na impressora padrão com código de retorno; verificação de cada etapa nativa, códigos DISM/CHKDSK e mensagens reais; TCP com resultado conferido; diagnóstico completo com resultados parciais; nomes e descrições alinhados às funções disponíveis, mantendo IDs antigos. Abertura de tela não é mais anunciada como driver reinstalado ou configuração aplicada. Gravação local e resultado do reparo aparecem separadamente.

Chat: confirmação após persistência, rollback em falha de banco, limite de caracteres e manutenção do texto em rejeição/desconexão/timeout. Sem reenvio automático; o usuário consulta o histórico quando a confirmação é incerta. Eco e callback não duplicam a bolha.

Validação efetivamente executada: 40 backend, 14 frontend, 37 agente (91 casos distintos), incluindo parser PowerShell e limpeza de arquivos fictícios com junction. Houve ajustes no harness de testes para reproduzir a saída real de execFile e evitar o limite de tamanho da linha de comando do Windows. A rodada final pertinente passou. Sintaxe JavaScript e links internos conferidos antes da aplicação. Alterações feitas sobre a cópia do estado local, incluindo modificações preexistentes.

Pendências: ensaio real no equipamento de destino para UAC, SFC/DISM, rede e periféricos; gerar instalador para atualizar instalações distribuídas; publicação conjunta de cliente/backend para habilitar confirmação do chat no site. Ambiente Python original continua apontando para instalação ausente e precisa ser recriado para uso convencional. Nenhum reparo real, migração, instalação de dependências ou deploy executado nesta entrega.

## 2026-09-13 — Correção da espera no login do Electron

Motivo: erro IPC “Aguarde a acao atual” ao entrar. O código permitia reenvios sem indicação de espera; a mensagem também abrangia reparos ativos. Não foi determinada qual operação estava ativa no momento do relato.

Arquivos: agente/main.js, agente/renderer/login.js, agente/renderer/login.html, agente/tests/login.test.js, agente/tests/security.test.js, docs/vault/Agente-Desktop.md e docs/vault/Registro-de-Alteracoes.md.

Implementado: prevenção de envio duplicado, indicação de espera, recuperação após falha, erro IPC legível, tratamento do botão offline ausente e mensagens distintas para login/reparo. Mantida a proteção de troca de conta durante reparos. Guia em [[Agente-Desktop]].

Validação: 38 testes do agente passaram após execução autorizada fora do sandbox (primeira tentativa bloqueada por spawn EPERM). Testes PowerShell usam análise e comandos substitutos, com limpeza restrita a arquivos fictícios. git diff --check passou. Pendências: login real na interface e novo instalador. Nenhum deploy, mudança de banco ou reparo real executado. Gravação inicial destas notas negada pelo Windows; repetida com permissão ampliada.

## 2026-09-14 — Font Awesome no Electron e painel técnico

Motivo: melhorar a integração local de ícones adicionada pelo usuário. Implementado: menus com ícones sólidos, alinhamento uniforme, espaçamento, rótulos preservados e ícones decorativos ocultos de leitores de tela. Electron carrega CSS base e sólido locais. Painel técnico recebe CSS, fonte e licença locais; backend permite apenas os quatro arquivos públicos necessários.

Arquivos afetados: agente/renderer/index.html; frontend/tecnico/index.html; frontend/shared/style.css; frontend/shared/vendor/fontawesome/css/fontawesome.min.css; frontend/shared/vendor/fontawesome/css/solid.min.css; frontend/shared/vendor/fontawesome/webfonts/fa-solid-900.woff2; frontend/shared/vendor/fontawesome/LICENSE.txt; backend/app/__init__.py; backend/tests/test_security.py; docs/vault/Frontend.md; docs/vault/Agente-Desktop.md; docs/vault/Registro-de-Alteracoes.md.

Validação executada: 20 testes de segurança backend passaram (21 avisos preexistentes de datetime.utcnow), incluindo HTTP 200 do CSS/fonte/licença e HTTP 404 de arquivos não permitidos. Verificados os caminhos locais de CSS/fontes e as 11 classes de ícones nos dois menus. A primeira checagem de classes não reconhecia seletores CSS agrupados; ajustada a checagem, passou sem alterar os ícones. git diff --check passou antes desta documentação. Cópia inicial dos arquivos bloqueada pelo Windows e concluída com permissão ampliada.

Pendências: inspeção visual no Electron e navegador, novo instalador e deploy. Nenhuma alteração de banco, reparo ou publicação executada. Detalhes em [[Frontend]] e [[Agente-Desktop]].

## 2026-09-16 — Consolidação das alterações em commit

Motivo: pedido do usuário para commitar as mudanças locais. Escopo: correções do agente (login, saída, reparos e destino da API), confirmação de mensagens no chat, utilitário de migração para Neon, Font Awesome local com licença, testes e documentação temática. Arquivos afetados estão nos registros de 11 a 14 de setembro; esta entrega acrescenta o presente registro e inclui os arquivos vendor do Font Awesome já existentes no projeto.

Validação: revisão anterior desta conversa concluiu 93 testes (41 backend, 38 agente e 14 frontend). Não foram repetidos neste passo, pois o código não foi alterado desde a revisão. Conferidos estado Git, lista de novos arquivos e git diff --check. Busca por padrões de credenciais no diff de código encontrou apenas URL fictícia de localhost no teste de migração; não é uma auditoria exaustiva. Arquivos .env, bancos e dependências locais permanecem ignorados.

Ação desta entrega: preparar e criar commit local das alterações solicitadas. Push, deploy no Render, novo instalador e validação autenticada em produção continuam pendentes. Guias: [[Agente-Desktop]], [[Frontend]], [[Chat-Tempo-Real]], [[Hospedagem-Render]] e [[Testes-e-Validacao]].

## 2026-09-17 — Frontend inspirado na referência e logo fornecida

Motivo: pedido para aproximar o frontend da imagem de referência e substituir nome/subtítulo pela logo enviada. Implementado tema azul com barra lateral, cartões, categorias, títulos, foco por teclado, regras responsivas e logo local. Aplicado ao Electron, login e painéis web. Preservados dados e ações existentes. Incluídos os controles de sincronização que offline.js esperava no HTML. Métricas ilustrativas da referência não foram inventadas.

Arquivos afetados: agente/renderer/app.js, index.html, login.html, visual.css, visual.js e img/logo.png; frontend/login.html, tecnico/index.html, usuario/index.html, shared/visual.css, shared/visual.js e shared/img/logo.png; backend/app/__init__.py e backend/tests/test_security.py; docs/vault/Frontend.md, Agente-Desktop.md e Registro-de-Alteracoes.md.

Validação executada: 20 testes de segurança backend, 14 frontend e 12 de login/segurança do agente passaram (46 no total). Sintaxe JavaScript e git diff --check conferidos. Inspeção visual em navegador a 1280 pixels do Electron (Sistema e Auto-test), painel técnico e login; navegação técnica para chamados conferida. Prévia isolada em localhost com dados fictícios e ações desabilitadas, sem banco. Tentativa de reduzir viewport não alterou a largura efetiva do navegador; não considerar mobile visualmente validado. Nenhum reparo real executado.

Pendências: validação visual em dispositivo menor, Electron real, login autenticado, novo instalador, commit/push e deploy. A logo original tem pouco contraste e textura que permanece após tratamento CSS; original transparente de maior qualidade pode melhorar o resultado. Guias em [[Frontend]] e [[Agente-Desktop]].

## 2026-09-18 — Aplicação da logo com transparência real

Motivo: usuário forneceu nova exportação após orientação sobre transparência. Arquivos: frontend/shared/img/logo.png, agente/renderer/img/logo.png, frontend/shared/visual.css, agente/renderer/visual.css, docs/vault/Frontend.md, Agente-Desktop.md e Registro-de-Alteracoes.md.

Implementado: substituição das duas cópias da imagem e remoção dos filtros usados para compensar o fundo branco anterior. PNG original preservado. Validação: canal alpha confirmado e dimensões 960x540 conferidas; sem alteração de lógica, testes da aplicação não repetidos. Pendências: conferir visualmente no aplicativo reiniciado, commit/push, instalador e deploy. Guias: [[Frontend]] e [[Agente-Desktop]].

## 2026-09-18 — Remoção da faixa solicitada no Electron

Motivo: usuário solicitou remover a área de estado do servidor e os dois botões mostrados na captura. Arquivos: agente/renderer/index.html, agente/renderer/offline.js, docs/vault/Agente-Desktop.md e Registro-de-Alteracoes.md. Implementado: remoção da faixa, listeners e atualização periódica exclusivos dela; sincronização automática preservada.

Validação executada: node --check do script passou; git diff --check passou; conferidas chamadas automáticas de sincronização em main.js. Não executados testes da aplicação para esta alteração visual pontual. Pendências: reiniciar o Electron para conferir a tela, commit e atualização do instalador. Guia: [[Agente-Desktop]].

## 2026-09-18 — Correção de Authors is required no Squirrel

Motivo: geração do instalador falhava na criação do nuspec por autor ausente. Alterado apenas author em agente/package.json; preservadas a migração para Forge e as demais alterações locais do usuário. Documentação atualizada em docs/vault/Agente-Desktop.md e docs/vault/Registro-de-Alteracoes.md.

Validação efetivamente executada: npm.cmd run make terminou com código 0, incluindo empacotamento e criação do instalador Squirrel win32/x64; git diff --check passou. Artefatos gerados em agente/out/make, ignorados pelo Git. Nenhum teste da aplicação repetido para a mudança de metadado. Pendências: instalação real e teste do aplicativo distribuído, assinatura, commit/push e deploy. Guia: [[Agente-Desktop]].

## 2026-09-20 — Preparação do novo frontend para publicação

Relato: painel técnico na web ainda exibia o visual antigo. Conferência local confirmou que HEAD fdcd08c não continha visual.css, visual.js nem a marcação do novo tema; alterações continuavam no diretório de trabalho. Preparado commit restrito ao frontend web, rotas públicas necessárias, teste dessas rotas e documentação. Alterações do Electron e do instalador permanecem locais.

Validação: git diff --check passou; reaproveitados os 20 testes de segurança backend e 14 frontend aprovados em 17 de setembro, sem mudanças posteriores na lógica web. A logo transparente foi atualizada em 18 de setembro. Render abriu a tela de login, portanto o deploy depende de autenticação do usuário. Push e deploy serão confirmados separadamente; este registro não declara publicação concluída. Ver [[Frontend]] e [[Hospedagem-Render]].

## 2026-09-20 — Novo frontend publicado

Commit a286615 enviado para main e publicado manualmente no Render, deploy dep-danvokn40ujc73dcecdg confirmado como Deploy succeeded | Live. O servidor ainda utilizava d16d4fb; o novo tema estava somente nos arquivos locais antes desta entrega. A sessão existente permitiu autenticação, resolvendo a pendência registrada na preparação.

Validação executada: /health retornou 200 nos logs do Render; /shared/visual.css, /shared/visual.js, /shared/img/logo.png e /tecnico/index.html responderam HTTP 200. HTML técnico referencia o novo CSS. Login público conferido visualmente com tema azul e logo transparente. Fluxos autenticados não foram testados nesta publicação. Se uma aba antiga mantiver o visual anterior, atualizar com Ctrl+F5. Alterações do Electron continuam locais. Ver [[Frontend]] e [[Hospedagem-Render]].

## 2026-09-21 — Plano de implantação para o TCC

Motivo: elaborar planejamento técnico, logístico e humano de implantação no cliente. Arquivos: Plano-de-Implantacao.md, Índice.md e Registro-de-Alteracoes.md. Criado plano com seis eixos da avaliação, cronograma de 48 horas, proposta de SLA e estimativa de 55 horas-pessoa. Sem alteração do comportamento da aplicação.

Validação: leitura de configurações, modelos e migrador; Node local conferido; documentação oficial Render consultada; coerência e links internos revisados. Sem repetição de testes da aplicação por ser entrega documental. Pendências: confirmar porte do cliente, homologar dimensionamento, contratar recursos, ensaiar recuperação, produzir manuais finais e executar o plano. Ver [[Plano-de-Implantacao]].

## 2026-09-21 — Revisão acadêmica do cronograma de implantação

Motivo: estruturar cronograma com referências acadêmicas relevantes. Arquivos: Plano-de-Implantacao.md (versão 1.1) e Registro-de-Alteracoes.md. Substituída a programação genérica por preparação, janela detalhada de 48 horas e acompanhamento, com dependências, responsáveis, entregas, marcos, critérios de aceite e evidências. Mantidos 44 h planejadas + 11 h de reserva; 14 h-pessoa dentro da janela. Ajustada a duração de calendário na viabilidade para eliminar conflito com a preparação. Nenhuma alteração de código ou produção.

Validação: consultados programa capstone da CMU, estudo de implantação da UFSC e orientação institucional SEI; conferidas somas de esforço e links internos. Os prazos são estimativas SmartDesk, não resultados dos estudos. Testes da aplicação não repetidos por ser alteração documental. Pendências: confirmar calendário e equipe com o cliente, medir produtividade do piloto e executar/homologar etapas. Ver [[Plano-de-Implantacao]].

## 2026-09-22 — PDF do plano de implantação

Motivo: fornecer documento-base para entrega acadêmica. Arquivos: output/pdf/SmartDesk-Plano-de-Implantacao.pdf e notas Plano-de-Implantacao.md e Registro-de-Alteracoes.md. Exportado o plano completo para 21 páginas com capa, sumário paginado e tabelas. Nenhuma alteração na aplicação.

Validação realizada: PDF reaberto com pypdf, presença de texto em todas as páginas, renderização das 21 páginas com Poppler e revisão visual de distribuição, sumário e tabelas. Pendências: preencher curso/integrantes e validar requisitos específicos com o professor. Sem repetição de testes da aplicação. Fonte única: [[Plano-de-Implantacao]].

## 2026-09-22 — Revisão crítica aplicada ao plano e ao PDF

Motivo: corrigir inconsistências e problemas de apresentação apontados na análise da cópia fornecida pelo usuário. Arquivos: docs/vault/Plano-de-Implantacao.md (versão 1.2), output/pdf/SmartDesk-Plano-de-Implantacao-Revisado.pdf e este registro. Equipe padronizada em três papéis sem atribuir disponibilidade individual; contagem D+ e recuperação em horas de cobertura esclarecidas; memória de cálculo e limites do esforço acrescentados; parametrização técnica separada de evoluções de negócio. Recuperado texto de exclusões, referências consolidadas e consulta das notas internas explicada. PDF original preservado; identificação da capa mantida somente no artefato, sem dados pessoais neste cofre.

Validação: arquivo revisado reaberto com pypdf, 20 páginas com texto; todas as páginas renderizadas com Poppler e revisadas visualmente; capa sem número, sumário correspondente à paginação impressa, quadros identificados e cronograma dividido para legibilidade. Esforço mantido em 44 h + 11 h de reserva, janela de 14 h. Não executados novos testes de aplicação. Pendências: confirmar responsáveis nominais, calendário, dimensionamento e aceitação do formato pela unidade. Ver [[Plano-de-Implantacao]].

## 2026-10-18 — Consolidação das alterações pendentes para GitHub

Motivo: solicitação de versionar e enviar todas as atualizações pendentes antes dos exercícios de testes. Escopo: configuração Forge e metadados/lockfile do agente, renderer e logo, notas do cofre, plano de implantação e dois PDFs finais em output/pdf. Acrescentado /tmp/ ao .gitignore para manter imagens de revisão e scripts temporários apenas no computador. Comportamento consolidado: novo visual e fluxo de empacotamento já documentados; esta entrega não modifica a lógica dos reparos.

Validação executada: 32 testes de login, segurança, ações simuladas e persistência passaram; git diff --check sem erros. Busca por padrões comuns de credenciais nos arquivos novos de código/documentação não encontrou correspondências; isso não é auditoria completa de segurança. Não repetidos build do instalador, testes PowerShell, reparos reais ou deploy. O script dist ainda depende de electron-builder ausente; usar make, conforme [[Agente-Desktop]]. PDFs são exportações históricas de [[Plano-de-Implantacao]], cuja nota permanece fonte editável. Commit/push verificados separadamente ao concluir o envio; não equivalem à publicação no Render.

Conferência do índice: .gitattributes acrescentado para tratar PDFs como binários e evitar conversão de finais de linha; removida linha vazia excedente ao final do plano. Nenhum conteúdo dos PDFs alterado.

## 2026-11-02 — Exclusão de contas no painel técnico web

- Motivo: disponibilizar no painel online o fluxo já validado localmente.
- Comportamento e arquivos: confirmação no cadastro (`frontend/tecnico/index.html`, `app.js`, `frontend/shared/style.css`); autorização, preservação de histórico e validação da identidade no HTTP e no chat (`backend/app/auth/routes.py`, `models.py`, `__init__.py` e `chat/socket_events.py`).
- Validação: 81 testes do backend e 22 do frontend aprovados. Inclui `test_exclusao_contas.py` e `contas.test.js`. Referências: [[Frontend]], [[Perfis-de-Acesso]] e [[Testes-e-Validacao]].
- Antes da publicação, o serviço no Render respondeu em /health, mas o JavaScript não continha a ação e OPTIONS não listava DELETE. A confirmação do deploy será feita após o envio. Nenhuma exclusão em produção faz parte dessa verificação.

## 2026-11-26 — Correção do chat do agente

- Motivo: agente recebia erro 404 ao consultar contatos no servidor online.
- Arquivos: backend/app/chat/routes.py, backend/app/chat/socket_events.py, backend/tests/test_chat_http.py e notas [[Chat-Tempo-Real]] e [[Testes-e-Validacao]].
- Mudança: disponibiliza contatos e envio HTTP autenticado, integrado ao chat do painel.
- Validação: 12 testes direcionados passaram; 28 avisos de depreciação.
- Pendência: publicação no Render e teste entre agente e painel online.

- Validação complementar: suíte completa do backend com 90 testes aprovados e 164 avisos de depreciação.

## 2026-10-19 - Plano acadêmico de manutenção da Comercial Alpha

- Motivo: elaborar a atividade AS_MS_01 fornecida em DOCX, com linguagem adequada à graduação em ADS.
- Arquivos afetados: `output/docx/Plano_de_Manutencao_Comercial_Alpha.docx`, [[Plano-de-Manutencao-Comercial-Alpha]], [[Índice]] e este registro.
- Implementado: documento com procedimentos, falhas críticas, recursos, indicadores e relatórios, além de continuidade e cronograma. Sem mudança de comportamento no SmartDesk ou execução de manutenção na Comercial Alpha.
- Validação executada: leitura integral do enunciado; abertura do DOCX e verificação das cinco áreas solicitadas e de quatro tabelas; links acrescentados ao cofre conferidos. Renderização tentada, sem êxito por falta do LibreOffice; Word indisponível. Inspeção visual não realizada. Testes da aplicação não repetidos, por se tratar apenas de documentação.
- Pendências: preencher identificação e conferir paginação em editor compatível; metas e infraestrutura ainda dependem de validação para uso real. Sem commit, push ou deploy.

## 2026-10-19 - Identificação do trabalho da Comercial Alpha

- Motivo: atender ao comentário de revisão do documento acadêmico.
- Arquivos afetados: `output/docx/Plano_de_Manutencao_Comercial_Alpha.docx`, [[Plano-de-Manutencao-Comercial-Alpha]] e este registro.
- Alteração implementada: preenchimento dos campos de aluno, docente, turma e turno; remoção do campo de data de entrega. Dados pessoais omitidos deste cofre. Sem alteração no comportamento da aplicação.
- Validação executada: reabertura do DOCX, comparação dos parágrafos confirmando uma única alteração, conferência dos valores solicitados, ausência do campo de data e preservação das quatro tabelas. Links da nota temática verificados. Testes da aplicação não executados por se tratar apenas de documentação.
- Pendências: inspeção visual da paginação em editor compatível; renderizador indisponível conforme diagnóstico da entrega anterior. Sem commit, push ou deploy.

## 2026-10-25 - Guia de estudos das disciplinas de ADS

- Data local: 25/10/2026, America/Sao_Paulo.
- Motivo: solicitação de PDF para estudo dos assuntos das 14 disciplinas resumidas na conversa.
- Arquivos afetados: `docs/vault/Guia-de-Estudos-ADS.md` (fonte editorial única), `output/pdf/Guia-de-Estudos-ADS.pdf` (exportação), [[Índice]] e este registro.
- Implementado: guia com conceitos, exemplos didáticos, 14 fixações, 8 questões integradoras, gabarito comentado, oficina de CRUD e roteiro de revisão; PDF com 23 páginas e sumário navegável. Nenhuma mudança de comportamento da aplicação.
- Validação executada: extração textual das 23 páginas; presença dos 14 capítulos e das 22 questões; conferência da paginação e dos destinos do sumário; renderização e inspeção visual das 23 páginas em folhas de contato, sem cortes ou sobreposições observados; links da nova nota e inclusão no índice verificados.
- Não executado: exemplos de código nos projetos, testes da aplicação, publicação de código ou deploy. Entrega apenas documental.
- Pendências: confrontar o escopo geral com a ementa e critérios do docente, se fornecidos. Exemplos não comprovam o estado atual dos projetos. Ver [[Guia-de-Estudos-ADS]].

## 2026-10-25 - Aprofundamento em métodos e algoritmos de ordenação

- Data local: 25/10/2026, America/Sao_Paulo.
- Motivo: solicitação de PDF detalhado sobre Scrum, Kanban e outros modelos, além de Bubble Sort, Merge Sort e outros algoritmos.
- Arquivos afetados: `docs/vault/Guia-Metodos-e-Ordenacao.md` (fonte editorial única), `output/pdf/Metodos-e-Algoritmos-de-Ordenacao.pdf`, [[Guia-de-Estudos-ADS]] (link de aprofundamento), [[Índice]] e este registro.
- Implementado: PDF com 39 páginas, 36 capítulos, sumário navegável, modelos de desenvolvimento, Scrum, Kanban, métricas, XP, Lean, DevOps, oito algoritmos de ordenação, rastreamentos, diagrama de Merge Sort, tabelas de custos, 20 questões comentadas e referências em Python. Fontes oficiais e técnicas consultadas; 31 links bibliográficos incorporados. Não houve alteração de comportamento da aplicação.
- Validação executada: extração de texto, contagem de 39 páginas, conferência dos 36 destinos do sumário e presença dos 31 links externos; links internos da nova nota conferidos. Renderização de todas as páginas e inspeção visual em folhas de contato, com inspeção ampliada do diagrama, tabela de complexidade e código de Merge Sort; sem cortes ou sobreposições observados.
- Exemplos executados: seis blocos Python extraídos da nota; Bubble e Merge avaliados em 207 entradas cada (414 verificações), incluindo vazios, duplicatas, negativos e entradas pseudoaleatórias com semente fixa; dois testes de estabilidade e quatro verificações de rastreamento (Bubble em duas entradas, partição de Quick e passagens de Radix). Todos passaram. Cálculos e gabaritos revisados.
- Não executado: testes da aplicação SmartDesk, benchmark de desempenho, implementação completa dos demais algoritmos, commit, push ou deploy. Os testes acima são apenas dos exemplos didáticos.
- Pendências: confrontar conteúdo com a ementa e critérios específicos do docente, se fornecidos. Modelos e contagens dependem das hipóteses declaradas. Ver [[Guia-Metodos-e-Ordenacao]].


## 2026-11-01 — Restabelecimento do painel local

- Motivo: usuário informou `Failed to fetch` no login local; conexão a `127.0.0.1:3000` era recusada porque o servidor estava parado.
- Ação executada: iniciado `backend/run.py` pelo Python da `.venv`. Primeira execução ficou inacessível por restrição de rede; encerrada e reiniciada com acesso autorizado. Inicialização aplica `db.create_all()`, incluindo a tabela auxiliar da exclusão de contas.
- Validação: GET `/health` e `/login.html` retornaram HTTP 200 em `http://127.0.0.1:3000`. Login com credenciais reais não executado. Nenhuma senha alterada ou conta excluída; nenhuma mudança no código nesta correção operacional.
- Orientação: acessar o painel pela URL servida pelo backend; manter o servidor em execução durante o uso local. Ver [[Frontend]]. Sem publicação no Render.

## 2026-11-02 — Restaurado o ícone do SmartDesk no agente Windows

- Motivo: a execução do agente exibia um ícone diferente da identidade do SmartDesk.
- Arquivos: `agente/forge.config.js` configura o ícone do executável e do Setup; `agente/main.js` define o ícone da janela. Ambos usam o arquivo existente `agente/logo.ico`. Guia em [[Agente-Desktop]].
- Validação: Forge concluiu `npm.cmd run make` para Windows x64. O recurso de ícone no executável corresponde byte a byte à imagem do ICO original. A imagem também foi localizada no Setup e o ICO foi conferido dentro do pacote ASAR.
- Pendências: aparência no atalho de uma instalação existente e instalação do novo Setup não verificadas. Entrega local, sem publicação.

## 2026-11-02 — Publicação manual da exclusão de contas

Motivo: ativar no painel online a versão já testada, pois o envio à main não iniciou o deploy automático. Serviço SmartDesk atualizado para `f50bbf4`. Estado Live confirmado, com saúde, HTML, JavaScript e método DELETE conferidos no endereço público. Operação de deploy sem edição do código. Notas afetadas: este registro e [[Hospedagem-Render]]. Fluxo autenticado de exclusão em produção não exercitado.

## 2026-11-04 — Organização dos testes manuais por módulo

Motivo: pedido para alterar apenas a posição dos testes da planilha fornecida. Arquivos afetados: entrega `outputs/testes-por-modulo/TESTE_SISTEMA_SMARTDESK_27112026 organizado.xlsx`, [[Testes-e-Validacao]] e este registro. Comportamento da aplicação inalterado. Foram reorganizados 77 cenários, mantendo IDs, textos, status, estilos, alturas e 14 imagens. Apenas o XML da aba Cenários difere do original, com referências dos IDs ajustadas para preservar os números. Validação efetiva: comparação integral das demais partes do XLSX, conteúdo/estilos por cenário, IDs recalculados independentemente e integridade ZIP/XML. A ferramenta de planilhas não ficou disponível na execução; usada edição pontual do XML para preservar os recursos originais. Pendência: inspeção visual no Excel não realizada. Nenhum teste do sistema foi reexecutado.

## 2026-11-05 — Correções de chat, exclusão e entrada offline

- Motivo: relato de mensagens sem envio, exclusão recusada sem chamados aparentes e falha de acesso offline.
- Arquivos do agente: `main.js`, `preload.js`, `src/apiClient.js`, `renderer/app.js`, `renderer/chat.js`, `renderer/index.html`, `renderer/login.html`, `renderer/login.js`, `tests/chat.test.js` e `tests/login.test.js`.
- Arquivos do servidor: `backend/app/__init__.py`, `auth/routes.py`, `chat/routes.py`, `chat/socket_events.py` e `backend/tests/test_chat_http.py`. Frontend: `shared/chat.js`, `shared/style.css`, `tecnico/app.js`, `tecnico/index.html` e `tests/chat.test.js`.
- Comportamento: chat do agente envia/consulta por HTTP via IPC específico, interoperando com Socket.IO do painel. Contatos respeitam perfil; reconexão, rascunhos e falhas recebem tratamento. Botão de conta salva restaurado. Exclusão mantém histórico e informa tipos e quantidades dos vínculos. JWT de conta inválida retorna 401. Sem alteração de esquema nesta entrega.
- Validação: 144 testes aprovados (75 backend, 26 frontend, 43 agente), com repetição isolada de uma fixture bloqueada pelo ambiente. Mensagens nos dois sentidos e reabertura offline verificadas manualmente com banco em memória e perfil Electron separado. Evidência local em `tmp/revisao-chat/chat-validado.png`. Sem exclusão de dados reais ou execução de reparos reais.
- Documentação: [[Chat-Tempo-Real]], [[Modo-Offline]], [[Perfis-de-Acesso]], [[Testes-e-Validacao]], [[Frontend]] e [[Agente-Desktop]].
- Pendências: causa específica do bloqueio da conta online não auditada; publicar backend/frontend e gerar/distribuir novo instalador. Histórico do chat segue sem paginação. Não houve commit, push ou deploy. Alterações anteriores da área de trabalho foram preservadas.
