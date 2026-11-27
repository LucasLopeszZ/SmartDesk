---
tags: [smartdesk, testes, validacao]
---

# Testes e Validação

## 2026-10-31 — Suíte consolidada das branches

A base `origin/main` (`3892258`) já continha os testes do frontend. Da `teste` (`a9645e7`) vieram 14 cenários do agente em subpastas com seus auxiliares e os testes complementares do backend. Da `Teste-Natan` (`131f1ad`) vieram os testes de aplicação, configuração, validação, modelos e eventos offline. `desenvolvimento` e `codex/desenvolvimento` apontavam para o mesmo commit da main e não acrescentavam testes.

Os testes existentes da main foram preservados. Os cenários adicionais de modelos e offline estão em `test_models_complementar.py` e `test_offline_complementar.py`; as fixtures de usuário e autorização convivem com as da suíte original. Os testes de configuração carregam o código de configuração em um contexto isolado, e os de rotas protegidas usam tokens de teste para alcançar a validação do corpo.

Na raiz, com o ambiente Python de testes ativo, `npm.cmd test` executa os três grupos. Para rodá-los separadamente: `npm.cmd run test:frontend`, `npm.cmd run test:backend` e `npm.cmd run test:agente`. O comando do agente agora inclui subpastas e testes no primeiro nível.

Validação antes da integração, em cópia isolada da main no Windows: **17 frontend, 70 backend e 52 agente; 139 aprovados**. Executados os três grupos separadamente, incluindo os testes de PowerShell. A primeira execução do backend teve 69 aprovações e 1 erro de preparação do diretório temporário do pytest; a repetição integral passou. O backend emitiu 114 avisos de depreciação (`utcnow` e `Query.get`). Não houve acesso ao servidor de produção nem validação ponta a ponta do instalador.

Ver também: [[Registro-de-Alteracoes]] · [[Seguranca]] · [[Pendencias]]

## 2026-10-19 — Teste de sanitização do painel técnico

O teste de integração `frontend/tests/painel.test.js` reproduz a resposta da API com um nome contendo `<script>` e confirma que o painel escapa esse conteúdo antes da renderização. A falha inicial era no harness: o objeto `Sessao` definido como `const` dentro de `shared/api.js` não é acessível por `contexto.Sessao`, e o módulo carregado também substituía o mock `api` que havia sido definido antes dele. O teste agora prepara a sessão pelo `sessionStorage`, define o mock de API após carregar o módulo e fornece o elemento do nome do usuário requerido pela inicialização do painel.

Validação executada: `npm.cmd --prefix frontend test` — 17 testes passaram e nenhum falhou. O código de produção não foi alterado. As suítes backend e do agente não foram executadas nesta correção. Ver [[Frontend]] e [[Registro-de-Alteracoes]].

## Resultado da revisão de 2026-09-09

| Grupo | Resultado | Cobertura principal |
| --- | --- | --- |
| Backend | 30 passaram | API, perfis, chat autenticado, expiração, entradas, senhas, limites e configuração |
| Frontend | 5 passaram | Sessão, API, redirecionamento, escape e painel técnico |
| Agente | 4 passaram | HTTPS, origem/frame IPC, cancelamento e ação permitida |
| Dependências Python | Nenhuma vulnerabilidade conhecida apontada | Versões fixadas no requirements de produção, incluindo transitivas |
| Dependências do agente | Nenhuma vulnerabilidade apontada | Auditoria npm durante atualização do lock; 285 pacotes auditados |

Os 39 testes foram executados durante a implementação. A atualização posterior de documentação verificou links e coerência, sem repetir a suíte. Auditorias são resultados daquele momento, não garantia permanente.

## Como executar

Na raiz, com o ambiente virtual ativado e as dependências de desenvolvimento instaladas:

```text
python -m pip install -r backend/requirements-dev.txt
npm test
```

No PowerShell, se a política bloquear npm.ps1, use `npm.cmd test`. Os comandos individuais são:

```text
python -B -m pytest -q
npm.cmd --prefix frontend test
node --test agente/tests/security.test.js
```

As fixtures usam SQLite em memória e chave exclusiva para testes. Não é necessário apontar os testes ao banco real.

## Auditorias

```text
python -m pip_audit -r backend/requirements.txt --disable-pip --no-deps
npm.cmd --prefix agente audit
```

O comando Python assume que todas as transitivas permanecem fixadas no arquivo. Se alterar dependências, atualize essa lista e repita a auditoria. Nesta máquina, downloads exigiram certificados confiáveis do Windows; a validação TLS não foi desativada.

## Limites

Os testes do agente simulam Electron e ações do sistema. Não houve teste de instalador, execução de reparos, PostgreSQL real, Docker em execução ou deploy no Render. Avisos de datetime.utcnow e Query.get apareceram no pytest; os testes passaram, mas essas APIs merecem atualização futura.

## 2026-09-10 — Validação do modo offline

Foram executados e passaram 35 testes Python, 15 testes do agente e 5 testes do frontend (55 no total). A suíte do agente inclui persistência após reinício, resposta de rede perdida, UUID estável, expiração, isolamento por conta, falha de gravação, arquivo corrompido, servidor antigo e IPC. A API foi testada para replay sem duplicação, conflito de conteúdo, isolamento e horário original.

Também foi verificada a sintaxe dos scripts do agente. Os testes de armazenamento usam substituto de safeStorage, sem testar DPAPI real. Não foram executados comandos de reparo, instalador ou deploy. A validação manual do fluxo no Electron Windows permanece pendente. Consulte [[Modo-Offline]].

## 2026-09-10 ? Primeira publica??o real

55 testes locais passaram (35 backend, 5 frontend, 15 agente). Render confirmou deploy Live do commit c07fd69. Verifica??es HTTP externas: health/p?gina inicial/api.js 200; usu?rios sem token e login fict?cio inexistente 401. A consulta de usu?rio no PostgreSQL ocorreu sem erro. Sem cria??o de dados de teste. Login v?lido, chamados, chat e Electron em produ??o continuam pendentes. Detalhes em [[Hospedagem-Render]].

## 2026-09-13 — Reparos Windows e confirmação do chat

Validação da cópia de trabalho: 40 testes backend, 14 frontend e 37 agente passaram (91 casos distintos). Os dois casos adicionais de resultado/gravação do agente foram executados em uma rodada direcionada após os 35 primeiros passarem. Testes de backend usam SQLite em memória. Avisos preexistentes de datetime.utcnow e Query.get permanecem.

O executável do ambiente `.venv` original não funciona nesta máquina, pois aponta para uma instalação Python ausente. Para esta validação foi usado o Python disponível com os pacotes já instalados no ambiente original. Não foi recriado o ambiente virtual nem alterado o banco real.

Cobertura nova: confirmação de persistência/rejeição/falha de banco no chat, texto preservado em erro/timeout/desconexão, bloqueio de envio antes de autenticar, deduplicação visual; elevação dos reparos, saída nativa intermediária, DISM 3010, erro CIM, conexão TCP negativa, resultado parcial e distinção entre reparo e gravação local.

Os scripts de todas as ações foram analisados pelo parser do Windows PowerShell. Testes nativos usam funções substitutas; a limpeza foi executada apenas contra arquivos fictícios em pasta temporária isolada, conferindo raiz, arquivo antigo com colchetes, arquivo recente, pasta vizinha e junction. Não foram executados reparos reais, UAC, impressão física, instalador ou deploy. Consulte [[Reparos-Windows]] e [[Chat-Tempo-Real]].

O conjunto completo do agente pode ser executado na raiz com `npm.cmd run test:agente`. Os testes específicos de PowerShell são ignorados em sistemas que não sejam Windows.

## 2026-11-02 — Entrega de exclusão de contas para o painel online

A versão preparada a partir da main passou em 81 testes do backend e 22 do frontend. Os 11 cenários em `backend/tests/test_exclusao_contas.py` utilizam dados de teste e cobrem papéis, histórico, exclusão, sessões e falha de integridade. Os 5 em `frontend/tests/contas.test.js` cobrem confirmação, cancelamento, envio duplicado e erros. Consultar [[Perfis-de-Acesso]]. Verificação do serviço publicado deve distinguir disponibilidade do botão e execução com conta autenticada.

## 2026-11-26 — Chat do agente

Doze testes direcionados passaram, cobrindo envio entre agente e painel, histórico, permissões e entradas inválidas. Foram registrados 28 avisos de depreciação. A validação em produção permanece pendente.

Suíte completa do backend na cópia de publicação: 90 testes aprovados e 164 avisos de depreciação.
