---
tags: [smartdesk, backend, python]
---

# Backend Python

Ver também: [[Arquitetura]] · [[Perfis-de-Acesso]] · [[Seguranca]] · [[Hospedagem-Render]]

## Componentes

Flask e SQLAlchemy fornecem API e persistência. SQLite serve ao desenvolvimento; PostgreSQL com psycopg serve à hospedagem. Flask-JWT-Extended autentica requisições; Flask-SocketIO atende o chat e Flask-Limiter limita tentativas de login. Gunicorn com threads e simple-websocket substitui Eventlet na hospedagem preparada.

## Estrutura

| Caminho | Responsabilidade |
| --- | --- |
| `backend/app/__init__.py` | Criação da aplicação, validação de configuração, extensões, rotas, eventos e arquivos públicos |
| `backend/app/config.py` | Banco, chave JWT, validade do token, origens e limite HTTP |
| `backend/app/extensions.py` | SQLAlchemy, JWT, Socket.IO, CORS e limitador |
| `backend/app/validation.py` | Tipos JSON, limites e requisitos de senha |
| `backend/app/models.py` | Usuários, chamados, procedimentos e mensagens |
| `backend/app/auth`, `chamados`, `procedimentos`, `maquinas`, `relatorios`, `chat` | Rotas por domínio |
| `backend/run.py` | Entrada da aplicação e servidor local |
| `backend/seed.py` | Criação do primeiro técnico sem senha padrão |
| `backend/requirements.txt`, `requirements-dev.txt` | Dependências de execução e desenvolvimento |

## Regras atuais

- JWT_SECRET_KEY obrigatório com pelo menos 32 caracteres; tokens duram 8 horas.
- A identidade e o perfil do token precisam corresponder a um usuário atual no banco.
- Login: 5 tentativas por e-mail/minuto e 30 globais/minuto; contadores em memória.
- Novas contas exigem senha de 12 a 128 caracteres, além da permissão de técnico.
- Corpo HTTP limitado a 64 KiB; campos têm limites próprios.
- CORS não aceita curinga; na origem única não é necessário configurá-lo.
- As tabelas são criadas se ausentes; `create_all` não substitui migrações de estrutura ou dados.

Veja [[Chat-Tempo-Real]] para as regras específicas de mensagens e [[Testes-e-Validacao]] para evidências.

## Protocolo offline

Reparos e chamados podem incluir evento_id UUID. O servidor armazena recibos por usuário na tabela eventos_offline para impedir duplicação em reenvios. Procedimentos aceitam executado_em com fuso horário; detalhes em [[Modo-Offline]].
