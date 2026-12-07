---
tags: [smartdesk, seguranca, auditoria]
---

# Revisao de seguranca para hospedagem

## Correcoes aplicadas

- Chat: identidade derivada do JWT, revalidacao no envio e na entrega, rejeicao de conexoes nao autenticadas e de destinatarios nao permitidos. Remetente enviado pelo navegador nao define a identidade.
- Frontend: escape de HTML em nomes, maquinas, chamados e historico; removida interpolacao de nome dentro de codigo onclick. Preservadas as alteracoes locais existentes.
- Autenticacao: chave JWT obrigatoria, verificacao do usuario e perfil atuais no banco e limitacao de tentativas de login. Contas novas exigem senha de pelo menos 12 caracteres.
- Entrada: limites de tamanho e validacao dos tipos JSON; corpo HTTP limitado a 64 KiB e mensagem de chat a 4000 caracteres.
- Configuracao: CORS sem curinga, depurador desligado, arquivos publicos limitados e cabecalhos contra enquadramento e interpretacao incorreta de conteudo.
- Credenciais: seed sem contas/senhas fixas; .env e bancos ignorados; banco local retirado do indice Git, sem apagar o arquivo.
- Agente: HTTPS remoto, sandbox, verificacao de origem e frame do IPC, bloqueio de navegacao externa e novas janelas, confirmacao nativa para executar acoes e lista de acoes sem propriedades herdadas.
- Dependencias: runtime Python atualizado e fixado com transitivas; Electron e empacotador atualizados com package-lock. Eventlet removido do runtime de hospedagem; Gunicorn com threads e simple-websocket.

## Evidencias

30 testes Python, 5 testes do frontend e 4 testes das protecoes IPC passaram. Os testes do agente usam simulacoes e nao executam comandos no Windows. pip-audit nao apontou vulnerabilidades conhecidas nas dependencias fixadas de backend/requirements.txt. A auditoria npm durante a atualizacao do lock do agente reportou zero vulnerabilidades. Isso nao constitui garantia de ausencia de falhas.

## Limites e tarefas de implantacao

- Configurar PostgreSQL, testar a conexao real, criar tecnico e validar o fluxo HTTPS/WebSocket no Render.
- Validar manualmente o Electron atualizado antes de distribuir instaladores.
- O banco antigo estava versionado: a remocao atual nao apaga o historico. Revisar dados ja compartilhados e trocar senhas de demonstracao existentes; consultar [[Hospedagem-Render]].
- O frontend ainda usa handlers inline e uma biblioteca Socket.IO de CDN. Uma CSP estrita, a hospedagem local dessa biblioteca e a remocao de handlers inline sao melhorias futuras.
- Tokens continuam em sessionStorage. Logout local remove o token do navegador; uma copia roubada permanece valida ate expirar ou ate a chave/usuario/perfil mudar.
- O limitador de login usa memoria por processo e reinicia com o servico. Limites de volume, paginacao dos historicos, monitoramento e backups precisam ser dimensionados conforme o uso.
- Nenhum deploy, migracao de dados, alteracao de contas existentes ou reescrita do historico Git foi executado.

Ver também: [[Registro-de-Alteracoes]] · [[Testes-e-Validacao]] · [[Agente-Desktop]]


## Offline no desktop

A sessão do agente é persistida com proteção do usuário Windows; a sessão do navegador continua em sessionStorage. Todos os novos canais IPC validam as páginas locais exatas. Token expirado impede sincronização, mas não apaga os registros nem impede ações locais da conta salva. Detalhes e limites em [[Modo-Offline]].
## Revisão em 2026-12-06

O histórico Git contém versões antigas de um SQLite com registros e de um `.env` com configuração local. Não registrar os valores; verificar se senhas foram reutilizadas e coordenar remediação do histórico com os colaboradores. O Neon informou acesso público com credenciais, sem restrição de IP no plano atual, e janela de recuperação de seis horas, sem snapshots configurados. A aplicação local recebeu reautenticação e auditoria na exclusão e na criação de técnicos, sem novo perfil administrador. Ver [[Registro-de-Alteracoes]] e [[Hospedagem-Render]].
