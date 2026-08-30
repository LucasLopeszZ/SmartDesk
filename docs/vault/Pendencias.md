---
tags: [smartdesk, pendencias, tarefas]
---

# Pendências

Ver também: [[Índice]] · [[Arquitetura]] · [[Chat-Tempo-Real]]

## Do MVP atual
- [x] Tela de cadastro de usuário/técnico (o endpoint já existe:
      `POST /api/auth/usuarios` — falta só o formulário)
- [ ] Conectar o agente Electron de verdade na API Python (hoje ele ainda
      aponta pro backend Node antigo)
- [ ] Fila local + sincronização offline no agente (ver [[Arquitetura]])
- [ ] Chat: suportar mais de um técnico (hoje só fala com "o padrão")

## Do pitch do curso (ainda não começados)
- [ ] Base de conhecimento
- [ ] Controle de SLA
- [ ] Notificações por e-mail
- [ ] Relatório de status (categoria já existe, falta o de status)

## Boas práticas pendentes
- [ ] Trocar `JWT_SECRET_KEY` de exemplo por uma chave real antes de
      qualquer deploy público
- [ ] Testes automatizados (hoje a validação foi só manual, via curl)