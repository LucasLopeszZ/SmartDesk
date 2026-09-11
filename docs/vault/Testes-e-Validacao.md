---
tags: [smartdesk, testes, validacao]
---

# Testes e Validação

Ver também: [[Registro-de-Alteracoes]] · [[Seguranca]] · [[Pendencias]]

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
