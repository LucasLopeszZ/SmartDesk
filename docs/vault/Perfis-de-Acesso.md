---
tags: [smartdesk, perfis, seguranca]
---

# Perfis de Acesso

Ver também: [[Backend-Python]] · [[Frontend]] · [[Decisoes-Tecnicas]]

Dois papéis (`papel` no modelo `Usuario`), sem self-signup — só o técnico
cadastra novas contas (`POST /api/auth/usuarios`).

## Usuário
- Botões de reparo (registram no histórico — ver [[Arquitetura]] sobre o
  limite do navegador)
- Histórico de procedimentos (só os próprios)
- Abrir chamado
- Chat com o técnico padrão (item "🎧 CONTATO COM SUPORTE" na sidebar)

## Técnico
- Lista de todas as máquinas/usuários cadastrados
- Todos os chamados (com filtro por status) + pode mudar status
- Relatório (chamados por categoria)
- Chat com qualquer usuário (botão "Conversar" na lista de máquinas)

## Como a permissão é checada
O token JWT carrega o `papel` dentro dele (`additional_claims`). O
decorator `papel_requerido('tecnico')` barra rotas exclusivas — testado
manualmente: usuário tentando acessar `/api/maquinas` recebe 403.