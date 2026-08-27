---
tags: [smartdesk, arquitetura]
---

# Arquitetura

Ver também: [[Índice]] · [[Backend-Python]] · [[Frontend]] · [[Chat-Tempo-Real]]

## Diagrama (texto)

```
Usuário (navegador)              Técnico (navegador)
        │                                │
        │ HTTP + JWT                     │ HTTP + JWT
        ▼                                ▼
        Backend Python (Flask) — porta 3000
        ├─ /api/auth        (login, cadastro pelo técnico)
        ├─ /api/chamados
        ├─ /api/procedimentos
        ├─ /api/maquinas
        ├─ /api/relatorios
        └─ /api/chat + WebSocket (Flask-SocketIO)
                │
                ▼
        SQLite (arquivo único)
```

O mesmo backend também serve o frontend (arquivos estáticos em `frontend/`),
então tudo roda numa porta só: `http://localhost:3000`.

## Por que não é 100% "sistema web" puro
Browser não executa comandos do sistema operacional (reiniciar PC, rodar SFC).
Por isso os botões de reparo no navegador **registram** a ação no histórico,
mas quem executa de verdade é um agente local (o app Electron que existia
antes da virada pra MVP web — ver [[Decisoes-Tecnicas]]).

## Fluxo offline (pensado para o agente local)
Ideia original: o agente grava as ações numa fila local (SQLite próprio) e
sincroniza com o backend quando há internet. Ainda não implementado no MVP
atual — ver [[Pendencias]].