---
tags: [smartdesk, arquitetura]
---

# Arquitetura

Ver também: [[Índice]] · [[Backend-Python]] · [[Frontend]] · [[Agente-Desktop]] · [[Hospedagem-Render]]

```mermaid
flowchart TD
    U[Navegador do usuário] --> F[Flask: frontend e API]
    T[Navegador do técnico] --> F
    E[Agente Electron: mesma interface web] --> F
    E --> W[Ações locais no Windows após confirmação]
    F --> D[(SQLite local ou PostgreSQL na hospedagem)]
```

O Flask serve os arquivos públicos do frontend e as rotas `/api/auth`, `/api/chamados`, `/api/procedimentos`, `/api/maquinas`, `/api/relatorios` e `/api/chat`. O chat usa Socket.IO. A API usa JWT e valida o usuário e seu perfil no banco.

## Ambientes

| Ambiente | Servidor | Banco |
| --- | --- | --- |
| Desenvolvimento | `python backend/run.py`, 127.0.0.1:3000, sem debug | SQLite por padrão |
| Docker local | Gunicorn, porta configurável, usuário sem privilégios | SQLite em volume no Compose |
| Render preparado | Gunicorn, 1 worker e 20 threads, porta de ambiente | PostgreSQL externo configurado por DATABASE_URL |

Frontend e API compartilham a origem. A API usa `/api` e o chat usa a origem da página. Não é necessário hospedar o frontend separadamente. SQLite é rejeitado quando a aplicação detecta Render para evitar perda de dados no disco temporário.

## Ações no computador

O navegador registra procedimentos, mas não executa comandos do Windows. O agente carrega a interface do servidor e expõe somente ações previstas, com validação de origem e confirmação nativa. Ele continua instalado no computador e não é hospedado no Render.

## Offline e implantação

A fila local com sincronização ainda não foi implementada. A preparação não migra o banco atual nem publica o serviço. Consulte [[Pendencias]] e [[Registro-de-Alteracoes]].

## Atualização — modo offline

A fila local do agente deixou de ser apenas planejada. Ela usa arquivo protegido e sincronização idempotente com PostgreSQL/SQLite no servidor. Consulte [[Modo-Offline]] para o fluxo atual. O backend ganhou a tabela eventos_offline, sem mudança nas colunas das tabelas existentes.
