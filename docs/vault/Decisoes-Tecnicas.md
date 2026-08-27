---
tags: [smartdesk, decisoes, historico]
---

# Decisões Técnicas

Ver também: [[Índice]] · [[Arquitetura]]

Registro de por que cada escolha foi feita — e o que mudou de rumo no meio
do caminho (útil pra defender o projeto no curso).

## 1. Electron → Backend Python + Frontend web
Início: app desktop único (Electron) fazendo tudo. Virou dois papéis
(usuário/técnico) e o pitch formal do curso pedia "sistema web
responsivo" — daí a virada pra backend Python + frontend HTML/CSS/JS puro.
O Electron não morreu de vez: continua sendo o candidato a "agente local"
pra ações que realmente mexem no sistema operacional.

## 2. PostgreSQL → SQLite
Primeira versão (ainda em Node) usava PostgreSQL. Trocado por SQLite:
banco real, mas um arquivo só — sem container de banco separado, sem
configuração de rede entre serviços. Mais leve pro escopo do projeto.

## 3. Node.js → Python
Pedido explícito: manter Python no backend (Flask + SQLAlchemy), já que
o pitch do curso menciona "bibliotecas" e o aluno queria essa stack.

## 4. Identidade visual: restaurada
Na primeira versão do MVP web, o layout foi refeito do zero (header no
topo, cards genéricos) e a logo se perdeu no caminho. Foi revertido pra
manter a sidebar azul, a logo, os cards com botão "Entrar" e o toast de
notificação do app original — só adaptando pra ter login e os dois perfis.

## 5. Cadastro fechado (sem self-signup)
Decisão explícita: só o técnico/admin cadastra novas contas. Evita que
qualquer pessoa vire "técnico" sozinha.