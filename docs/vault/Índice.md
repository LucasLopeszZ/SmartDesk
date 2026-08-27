---
tags: [smartdesk, indice]
---

# SmartDesk — Índice

Vault de documentação do projeto SmartDesk (trabalho do curso técnico de ADS).
Abra esta pasta inteira no Obsidian ("Abrir pasta como vault") — os links
`[[assim]]` conectam as notas e formam o grafo (Ver → Grafo, no menu lateral).

## Visão geral
- [[Arquitetura]] — como as peças se conectam
- [[Backend-Python]] — API Flask, banco, autenticação
- [[Frontend]] — telas de usuário e técnico
- [[Perfis-de-Acesso]] — usuário vs técnico
- [[Chat-Tempo-Real]] — como funciona o WebSocket
- [[Decisoes-Tecnicas]] — por que cada escolha foi feita (e o que foi trocado no caminho)
- [[Pendencias]] — o que ainda falta

## Linha do tempo do projeto
1. Ideia original: app desktop (Electron) só de reparo
2. Virou MVP web: front HTML/CSS/JS + backend Python (Flask)
3. Ganhou perfis de acesso (usuário / técnico) e chat em tempo real
4. Repositório: https://github.com/LucasLopeszZ/SmartDesk

## Pitch do curso (GP/PMP)
Requisitos formais do trabalho: autenticação JWT, cadastro/login, base de
conhecimento, controle de SLA, notificações por e-mail, prazo de 16 semanas.
Ver [[Pendencias]] para o que disso ainda não foi implementado.