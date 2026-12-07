---
tags: [smartdesk, hospedagem, render]
---

# SmartDesk no Render gratuito

## 2026-12-06 — Atualização publicada

Deploy `dep-dcb064flk1mc73bqipj0` do código `622c5d6` confirmado **Deploy succeeded | Live**. Antes e depois, a consulta ao Neon encontrou sete contas e ambas as contas padrão; as novas tabelas foram identificadas após a implantação. `/health` retornou `ok` e arquivos do painel responderam HTTP 200. Há snapshot prévio, mas sua restauração e os fluxos autenticados não foram testados. Ver [[Registro-de-Alteracoes]].

## 2026-12-06 — Snapshot antes da implantação

O Neon confirmou snapshot manual criado às 21:47:35 (São Paulo), sem expiração indicada. Consulta somente de leitura encontrou sete contas e confirmou ambas as contas padrão antes da implantação. A restauração não foi testada. Ver [[Registro-de-Alteracoes]].

## 2026-12-06 — Revisão de segurança, sem alterações online

No Render, `DATABASE_URL` e `JWT_SECRET_KEY` estavam presentes e mascaradas, sem revelar valores. No projeto Neon documentado, a interface informou acesso público por qualquer IP com credenciais; o plano atual não oferece allowlist nem VPC. Informou seis horas de histórico, sem snapshots ou agendamento, e exibiu um papel proprietário do banco. A identidade efetivamente usada pelo Render, TLS e permissões exatas não foram confirmadas; não houve conexão direta nem teste de restauração. Restringir rede exige avaliar plano e conectividade do Render para não interromper serviço. Ver [[Registro-de-Alteracoes]].

## 2026-12-05 — Conexões ociosas

Após erro de conexão SSL encerrada durante autenticação, a configuração passou a usar `pool_pre_ping`, que verifica conexões antes de reutilizá-las. Testado com conexão SQLite encerrada em ambiente local e publicado no commit `b565df8`; falta validação sob condições reais de desconexão no PostgreSQL. Não recupera automaticamente transações interrompidas durante uma operação. Ver [[Registro-de-Alteracoes]].

## 2026-12-05 — Deploy da exclusão com registros

Commit `0ec1027` publicado manualmente na `main`; Render informou serviço ativo. Health check respondeu HTTP 200, o arquivo público do painel corresponde ao commit e a rota de exclusão exige autenticação. A exclusão com registros no banco online ainda não foi testada nesta publicação. Ver [[Registro-de-Alteracoes]].

A aplicacao serve frontend e API no mesmo Web Service. O agente Electron continua instalado no computador; ele nao roda no Render.

## Banco de dados

Use um PostgreSQL persistente e informe sua URL em DATABASE_URL. Para continuar gratuitamente por mais de 30 dias, escolha um provedor externo com plano gratuito adequado ao uso. Use a URL com TLS fornecida pelo provedor, preferencialmente com verificacao do certificado (sslmode=verify-full). Nao publique credenciais no repositorio.

O PostgreSQL gratuito do Render expira em 30 dias. SQLite perde dados quando o servico gratuito reinicia, atualiza ou suspende; por isso a aplicacao recusa SQLite no Render. Dados do SQLite atual nao sao migrados automaticamente: faca backup e planeje a migracao antes de trocar o banco.

## Implantacao

1. Envie este projeto para seu repositorio Git.
2. No Render, escolha New > Blueprint e conecte o repositorio. O arquivo render.yaml define um Web Service no plano Free.
3. Informe DATABASE_URL quando solicitado. JWT_SECRET_KEY sera gerada pelo Render. Guarde-a somente nas variaveis de ambiente.
4. Aguarde o build e acesse a URL HTTPS fornecida. /health deve retornar {"status":"ok"}.
5. Crie o primeiro tecnico pelo procedimento abaixo. Depois use o painel para cadastrar os usuarios.

Se configurar manualmente: use Python, plano Free, raiz do repositorio (nao backend), build `pip install -r backend/requirements.txt` e start `gunicorn --chdir backend --workers 1 --threads 20 --bind 0.0.0.0:$PORT run:app`. Configure as mesmas variaveis do render.yaml. Nao use `python backend/run.py` como comando de producao.

CORS_ORIGINS pode ficar ausente: frontend e backend usam a mesma origem. Caso separe o frontend, informe origens HTTPS exatas, separadas por virgula. Curinga * e rejeitado.

## Primeiro tecnico sem shell no Render

O plano gratuito nao oferece shell. Em seu computador:

1. Instale as dependencias em ambiente virtual com `python -m pip install -r backend/requirements-dev.txt`.
2. Copie .env.example para .env na raiz e configure DATABASE_URL com a conexao externa do banco e JWT_SECRET_KEY com uma chave aleatoria de pelo menos 32 caracteres. Nao envie esse arquivo ao Git.
3. Execute `python backend/seed.py`, na raiz. Informe email e senha (minimo 12 caracteres); a senha nao aparece na tela nem no log.
4. Remova as credenciais de producao do ambiente local quando terminar.

O seed cria somente uma conta tecnica e nao altera contas existentes. Se ja executou o seed antigo, troque as senhas das contas de demonstracao ou remova essas contas antes de expor o banco. Mudar a chave JWT invalida tokens antigos, mas nao altera senhas do banco.

## Agente Windows

Instale dependencias com `npm ci` dentro de agente e configure SMARTDESK_APP_URL com a URL HTTPS do Render antes de iniciar o agente. HTTP e permitido apenas para localhost/127.0.0.1. O agente bloqueia navegacao externa e pede confirmacao nativa para executar acoes. A atualizacao do Electron requer validacao manual no Windows antes de distribuir instaladores.

## Limites e verificacao

- O servico gratuito suspende apos 15 minutos sem trafego; a primeira requisicao pode levar cerca de um minuto. O chat pode reconectar apos suspensao.
- Ha 750 horas gratuitas por workspace/mes, alem de limites de banda e build. Confira as regras atuais no painel.
- O limitador de login usa memoria: 5 tentativas por email/minuto e 30 no total/minuto. Reinicios zeram os contadores. Mantenha um unico worker; para ampliar a aplicacao, use armazenamento compartilhado e reveja esses limites.
- O servidor cria tabelas em um banco vazio. Alteracoes futuras de estrutura exigem migracoes; create_all nao migra tabelas existentes.
- Valide login, perfis, criacao de chamado e chat entre duas contas depois de implantar. Configure backups no provedor do banco.
- Publicado e verificado no Render em 2026-09-10, conforme registro abaixo. Login autenticado, chamados e chat em produ??o ainda aguardam a primeira conta.

Fontes oficiais consultadas: https://render.com/docs/free e https://flask-socketio.readthedocs.io/en/latest/deployment.html.

## Banco anteriormente versionado

backend/instance/smartdesk.db estava no Git. A remocao do indice preserva o arquivo local, mas nao remove versoes antigas do historico. Nao publique o historico existente sem revisar essa exposicao. Para uma primeira publicacao, prefira um repositorio novo contendo apenas os arquivos atuais, sem .git, .env, bancos ou caches. Se o repositorio ja foi compartilhado, considere os dados antigos expostos, troque as senhas e coordene a limpeza do historico com os colaboradores. Nao foram consultados nem exibidos dados pessoais do banco nesta revisao.

Ver também: [[Seguranca]] · [[Pendencias]] · [[Registro-de-Alteracoes]]


## Configuração assistida iniciada — 2026-09-09

O usuário escolheu começar com um banco vazio, sem migrar usuários ou chamados do SQLite local. Proposta: PostgreSQL no Neon Free e aplicação no Render Free. O Neon oferece plano gratuito; limites devem ser conferidos no painel: [preços oficiais](https://neon.com/pricing).

Os painéis Render e Neon foram abertos para autenticação do usuário. Nenhum banco ou serviço foi criado nesta etapa; não foram coletadas credenciais. As correções locais ainda precisam ser incluídas no repositório que será conectado ao Render.

Próximos passos: entrar nas contas, criar o banco vazio, configurar DATABASE_URL no Render, disponibilizar o código corrigido no Git, implantar e criar o primeiro técnico. O arquivo SQLite existente permanece preservado localmente.

## Banco criado no Neon — 2026-09-09

- Projeto: `smartdesk`.
- Identificador: `late-poetry-80735043`.
- Painel: https://console.neon.tech/app/projects/late-poetry-80735043
- Região confirmada: AWS US East 2 (Ohio), mantida pela interface.
- PostgreSQL: versão 18; branch padrão `production`.
- Apenas PostgreSQL foi habilitado; armazenamento de objetos, funções, AI gateway e Neon Auth permaneceram desligados.
- A criação foi confirmada no painel. Não houve importação do SQLite, criação das tabelas SmartDesk ou cadastro do técnico.
- O Render aguarda verificação do e-mail pelo usuário. DATABASE_URL ainda não foi transferida ao Render e nenhum serviço foi publicado.

O projeto Neon foi criado pelo fluxo padrão, sem seleção de upgrade ou inserção de pagamento nesta sessão. Antes de implantar, conferir o plano e os limites no painel. O identificador acima não é uma credencial; URLs com senha não devem ser incluídas nesta documentação.

## Render autenticado; integração GitHub pendente — 2026-09-09

O e-mail foi confirmado pelo usuário e o login GitHub no Render foi retomado. O painel abriu a configuração de um novo Web Service. Nenhum serviço foi criado ou publicado.

A revisão automática bloqueou a abertura de Connect GitHub por falta de autorização explícita para o escopo da integração. Próxima aprovação solicitada: permitir que o Render acesse somente `LucasLopeszZ/SmartDesk`, sem acesso aos demais repositórios. As permissões concretas ainda precisam ser conferidas na tela GitHub antes de concedê-las.

As correções continuam locais; antes do deploy será necessário enviá-las ao repositório. DATABASE_URL não foi transferida, e nenhuma credencial foi exibida ou gravada na documentação nesta etapa.

## 2026-09-10 — Ambiente preparado, sem deploy

O usuário autorizou o acesso do Render somente ao repositório LucasLopeszZ/SmartDesk. Ao retomar, esse repositório já aparecia selecionado no formulário; não foi necessário conceder novas permissões nesta etapa e a abrangência da instalação GitHub não foi auditada.

Campos preparados no formulário de novo Web Service:

| Campo | Valor |
| --- | --- |
| Repositório | LucasLopeszZ/SmartDesk |
| Nome | SmartDesk |
| Branch | main |
| Runtime | Python 3 |
| Região | Ohio (US East) |
| Compute | Free, US$ 0/mês |
| Root Directory | vazio (raiz do repositório) |
| Build | pip install -r backend/requirements.txt |
| Start | gunicorn --chdir backend --workers 1 --threads 20 --bind 0.0.0.0:$PORT run:app |
| Health Check | /health |
| Auto-Deploy | Off selecionado |
| PYTHON_VERSION | 3.12.10 |
| DATABASE_URL | nome do campo preparado; valor ainda não preenchido |
| JWT_SECRET_KEY | nome do campo preparado; valor ainda não preenchido |

Neon confirmado visualmente no plano Free, projeto smartdesk, branch production, banco neondb e região Ohio. A tela Connect está aberta, com connection pooling habilitado. Nenhuma senha foi revelada ou copiada pelo agente.

Os valores existem apenas no formulário em aberto: não há serviço criado, configuração de serviço salva nem deploy. Não clicar em Deploy antes de concluir os segredos e disponibilizar a versão corrigida no repositório. Os comandos foram preparados para essa versão. Nenhum código foi alterado nesta etapa.

## 2026-09-10 — Variáveis preenchidas pelo usuário

O usuário informou o preenchimento de DATABASE_URL e JWT_SECRET_KEY. A interface Render confirmou valores presentes e mascarados nas três variáveis (incluindo PYTHON_VERSION). Não foram revelados nem registrados os segredos. Isso confirma preenchimento, não validade da URL/chave ou conectividade com o banco.

O formulário mantém SmartDesk/main, Free, Ohio, comandos de build/start e /health. Não foi acionado Deploy web service: ambiente preparado apenas no formulário, sem criação do serviço ou teste real de conexão. A publicação permanece para depois da conferência da versão corrigida no GitHub, conforme o pedido de preparar o ambiente antes de retomar o projeto. Mantenha a aba aberta até concluir a criação.

## 2026-09-10 — Versão validada para envio

Os 55 testes automatizados passaram antes da publicação. Banco local e caches foram removidos do índice Git, preservados no computador; histórico anterior não foi reescrito. Configuração e modo offline descritos em [[Modo-Offline]] e [[Seguranca]]. O deploy real e a criação do primeiro técnico ainda aguardam execução.


## 2026-09-10 ? Publica??o conclu?da

- URL p?blica: https://smartdesk-071s.onrender.com
- Servi?o: `srv-dahkjs1594qs73fd27b0`, plano Free.
- Deploy: `dep-dahkjsh594qs73fd295g`, estado confirmado **Deploy succeeded | Live**.
- C?digo: commit `c07fd6993a3082eec859dc53e7915b601d29fd87`, enviado para `main` no GitHub.
- Build e inicializa??o conclu?dos; Python 3.12.10 e Gunicorn confirmados nos logs.
- Verifica??es externas: `/health` HTTP 200 com `status: ok`; `/` e `/shared/api.js` HTTP 200; `/api/auth/usuarios` sem token HTTP 401; login com conta fict?cia inexistente HTTP 401. Esta ?ltima rota consulta a tabela de usu?rios e evidencia conex?o operacional com o PostgreSQL configurado. Nenhuma conta ou chamado foi criado pelos testes.
- O banco come?ou vazio conforme solicitado; a inicializa??o executou `create_all`. N?o houve importa??o do SQLite.

Pend?ncias: criar o primeiro t?cnico pelo procedimento desta nota, testar login v?lido, chamados e chat entre contas e configurar/testar o Electron com a URL p?blica. O cadastro inicial exige que o usu?rio escolha suas credenciais; nenhuma senha foi gerada ou registrada nesta entrega. Auto-Deploy foi configurado Off no formul?rio; atualiza??es posteriores de c?digo devem ser publicadas manualmente.

## 2026-09-10 ? Ajuste da mensagem de entrada

Corrigida localmente a mensagem enganosa de sess?o expirada quando o login ? recusado. O banco novo ainda precisa da primeira conta t?cnica; contas do SQLite local n?o foram migradas. Seis testes frontend passaram. Deploy da corre??o pendente neste registro. Ver [[Frontend]].

## 2026-09-11 - Transferencia dos dados locais autorizada

A decisao atual substitui a escolha de banco vazio: transferir os dados locais para o Neon. O utilitario backend/migrate_to_neon.py faz backup, valida e transfere apenas para destino sem registros. Preserva IDs, relacionamentos e hashes de senha; as senhas locais continuam sendo as credenciais das contas migradas. Nao mescla nem apaga dados existentes no destino. Durante a transferencia, fechar o backend local e evitar novas operacoes no site.

Na raiz do projeto, abrir Migrar-para-Neon.cmd. Colar somente a URL PostgreSQL do Neon no prompt oculto (sem prefixo psql e sem aspas). O lancador nao grava a URL. O script usa uma transacao para inserir e conferir o conteudo e cancela se houver divergencia. A simulacao ja passou e o backup local foi criado, mas a transferencia real ainda NAO ocorreu por faltar a conexao no prompt. A recusa de destino ocupado exige avaliar os dados existentes antes de tentar novamente.

O Electron passa a usar https://smartdesk-071s.onrender.com por padrao. Variaveis SMARTDESK_APP_URL/SMARTDESK_API_URL existentes prevalecem e devem ser removidas ou ajustadas se apontarem ao localhost. Instala??es antigas precisam ser atualizadas. Sessoes offline antigas ficam isoladas pelo servidor e nao sao automaticamente migradas; entrar novamente na conta da nuvem. Publicacao anterior da correcao de login confirmada por HTTP nesta data.

## 2026-09-20 — Publicação do frontend atualizado

Versão ativa: a286615, deploy dep-danvokn40ujc73dcecdg, estado Deploy succeeded | Live. Publicação manual concluída após envio do novo tema web para main. /health e arquivos públicos do tema responderam HTTP 200; HTML técnico referencia visual.css; login conferido visualmente com a nova logo. Não foram testados fluxos autenticados. Atualizar abas antigas com Ctrl+F5 se necessário. Auto-Deploy permanece desligado; próximos envios exigem publicação manual. Detalhes em [[Frontend]] e [[Registro-de-Alteracoes]].

## 2026-11-02 — Exclusão de contas publicada no Render

Deploy manual do commit `f50bbf4` da main, identificado por `dep-dbka470473hc73838s50`, confirmado como **Deploy succeeded | Live**. Verificações públicas após a publicação: /health retornou ok, o HTML técnico contém a coluna Ações, o JavaScript contém o fluxo de exclusão e OPTIONS no recurso de conta anuncia DELETE. A verificação em produção foi somente de leitura. Regras em [[Perfis-de-Acesso]].

## 2026-12-05 — Deploy da integração

O commit `5e6db22` da `main` foi publicado manualmente; Render informou serviço ativo e health check bem-sucedido. `/health` público respondeu 200 e arquivos do painel corresponderam ao commit. Chat autenticado e exclusão efetiva em produção permanecem pendentes de testes com contas descartáveis. Ver [[Registro-de-Alteracoes]].
