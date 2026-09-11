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
## 6. PostgreSQL na hospedagem; SQLite no desenvolvimento

SQLite continua útil localmente. Para o Render, o disco temporário não preserva o banco entre reinícios; a aplicação agora rejeita essa combinação. A configuração aceita PostgreSQL via psycopg. Isso prepara a conexão, mas não migra dados existentes. Ver [[Hospedagem-Render]].

## 7. Mesma origem para frontend, API e chat

O Flask já serve a interface. API e Socket.IO agora usam a origem da página, eliminando localhost fixo e a necessidade de um segundo serviço para o frontend.

## 8. Gunicorn com threads

A configuração de hospedagem substitui Eventlet por Gunicorn com um worker, 20 threads e simple-websocket. Um único processo mantém consistentes as conexões e o limitador em memória no escopo atual; expansão exige nova arquitetura.

## 9. Identidade validada no servidor

O remetente de chat deixa de depender do campo enviado pelo cliente. Tokens são verificados contra usuário e perfil atuais; a entrega também verifica conexões expiradas. A chave JWT e as credenciais do primeiro técnico deixam de ter valores padrão.

## 10. Ações locais com confirmação nativa

Conteúdo web carregado no Electron tem acesso indireto a ações do computador. Por isso o agente valida origem/frame e exige confirmação fora da página antes de executar uma ação prevista. Ver [[Agente-Desktop]].

## 11. Cofre Obsidian como fonte da documentação

Por pedido do usuário, toda alteração deve ser registrada em [[Registro-de-Alteracoes]] e nas notas temáticas na mesma entrega. Guias fora do cofre apontam para a nota correspondente, evitando versões divergentes. A regra também está no AGENTS.md do projeto.

## 12. Persistência offline no agente

O agente usa seu renderer local e um arquivo criptografado via safeStorage, com gravação antes da execução. A API registra recibos transacionais por usuário/UUID para permitir reenvio após falha sem duplicar. Primeiro login exige internet; a conta salva pode ser retomada localmente, e token expirado exige reautenticação para envio. Chat e gestão técnica permanecem no portal. Ver [[Modo-Offline]].
