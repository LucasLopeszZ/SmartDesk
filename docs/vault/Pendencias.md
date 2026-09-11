---
tags: [smartdesk, pendencias, tarefas]
---

# Pendências

Ver também: [[Registro-de-Alteracoes]] · [[Hospedagem-Render]] · [[Seguranca]]

## Concluído no código

- [x] Formulário de cadastro pelo técnico.
- [x] Agente principal carrega a interface Flask e oferece ações locais.
- [x] Correções de autenticação do chat, escape de HTML e validação de entrada.
- [x] Chave JWT sem padrão e seed sem senhas fixas.
- [x] Suíte automatizada: 39 testes passaram na revisão.
- [x] Preparação de configuração para Render e PostgreSQL.
- [x] Documentação centralizada no Obsidian e regra para próximas alterações.

## Antes da publicação

- [ ] Revisar o banco presente no histórico Git e eventual exposição anterior.
- [ ] Escolher e configurar PostgreSQL persistente; plano gratuito do Render expira em 30 dias.
- [ ] Fazer backup e planejar migração do SQLite, se os dados atuais forem necessários.
- [ ] Configurar chave real e credenciais de banco no ambiente de hospedagem.
- [ ] Criar primeiro técnico e revisar senhas/contas de demonstração antigas, se existirem.
- [ ] Publicar no Render e validar login, perfis, chamados e chat por HTTPS.
- [ ] Validar manualmente Electron atualizado e instalador Windows.
- [ ] Configurar backups e monitoramento.

## Funcionalidades

- [ ] Fila local e sincronização offline no agente.
- [ ] Seleção de técnico na interface do usuário.
- [ ] Base de conhecimento.
- [ ] Controle de SLA.
- [ ] Notificações por e-mail.
- [ ] Tela de relatório por status; endpoint já existe.

## Melhorias adicionais

- [ ] CSP estrita, remoção de handlers inline e biblioteca Socket.IO local.
- [ ] Avaliar revogação individual de sessões.
- [ ] Paginação de históricos e limites de volume conforme o uso.
- [ ] Limitador compartilhado caso a arquitetura passe a vários processos.
- [ ] Migrações versionadas para alterações futuras de banco.
- [ ] Atualizar APIs Python obsoletas apontadas pelos testes.

## Atualização de 2026-09-10 — Offline implementado

A fila persistente e o painel local já foram implementados. O estado e as limitações atuais estão em [[Modo-Offline]], que substitui as referências anteriores a modo offline ainda não implementado. Validação manual do instalador, DPAPI e conexão/desconexão real continua pendente.
