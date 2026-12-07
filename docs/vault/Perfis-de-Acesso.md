---
tags: [smartdesk, perfis, seguranca]
---

# Perfis de Acesso

As contas `usuario@smartdesk.com` e `tecnico@smartdesk.com` são protegidas contra exclusão pela API, independentemente de maiúsculas. Isso não restringe a administração direta do banco. Ver [[Registro-de-Alteracoes]].

No código local, técnicos podem editar nome, e-mail, máquina e senha de contas comuns mediante confirmação da própria senha. As duas contas padrão são protegidas contra qualquer edição e exclusão pela aplicação. A troca de senha invalida sessões online anteriores. Não foi criada separação entre técnico e administrador; acesso offline já armazenado não pode ser revogado enquanto o computador estiver desconectado.

## Exclusão com registros vinculados — 2026-12-05

Na alteração local ainda não publicada, técnicos podem excluir outras contas junto com seus chamados, procedimentos, mensagens enviadas ou recebidas e recibos de sincronização. A exclusão é permanente e também remove as mensagens para a outra pessoa na conversa. O painel avisa antes de confirmar. Registros pendentes apenas no computador do agente não são apagados. O bloqueio da própria conta e as proteções de token continuam. A operação usa uma transação e bloqueia o usuário no PostgreSQL; concorrência real nesse banco ainda não foi testada. Os relatos históricos abaixo descrevem o comportamento anterior. Ver [[Testes-e-Validacao]].

## Revisão de exclusão — 2026-11-05

O bloqueio de exclusão informa as quantidades exatas de chamados, diagnósticos/reparos, mensagens e recibos de sincronização vinculados à conta. A ausência de chamados não significa ausência desses outros vínculos. O painel mantém o motivo visível abaixo da lista, além do aviso temporário. Contas sem vínculos podem ser excluídas; histórico de outra pessoa não impede a operação. Não foi removida a proteção do histórico nem implementada desativação nesta entrega.

Tokens de contas excluídas ou incompatíveis retornam HTTP 401, permitindo que o frontend encerre a sessão. O vínculo específico da conta relatada pelo usuário no ambiente online não foi inspecionado. Ver [[Testes-e-Validacao]].

Ver também: [[Backend-Python]] · [[Frontend]] · [[Chat-Tempo-Real]] · [[Seguranca]]

Há dois papéis: usuario e tecnico. Não existe cadastro público; somente técnico cria contas em `/api/auth/usuarios`.

| Capacidade | Usuário | Técnico |
| --- | --- | --- |
| Criar chamado | Sim | Sim, a API aceita perfil autenticado |
| Listar chamados | Somente próprios | Todos, com filtros |
| Atualizar status | Não | Sim |
| Registrar procedimento | Para si | Para si, pela API |
| Consultar procedimentos | Somente próprios | Todos ou filtrados por usuário |
| Listar máquinas e contas | Não | Sim |
| Cadastrar contas | Não | Sim |
| Relatórios da API | Não | Categorias e status |
| Enviar chat | Para técnico | Para outro usuário existente |

A interface do técnico apresenta relatório por categoria; a rota de relatório por status já existe, mas sua apresentação na tela continua pendente.

## Validação

O JWT carrega identidade e papel. Antes das rotas protegidas, a aplicação verifica se o usuário existe e se o papel atual coincide com o token. O decorator papel_requerido restringe as rotas por perfil; filtros limitam os dados de usuários comuns. O chat aplica validação própria a cada envio e entrega.

Regras de senha, validade e limites de login estão em [[Backend-Python]]. Logout remove o token do navegador; não há lista de revogação individual no servidor.

## Proteções na exclusão

A rota DELETE em `/api/auth/usuarios/<id>` exige perfil técnico. A própria conta é protegida. A tabela auxiliar `contas_excluidas`, criada na inicialização, e a identificação de criação da conta no token impedem acesso HTTP ou via chat com tokens antigos quando o SQLite reutiliza um ID. O login após exclusão é recusado. Ver [[Frontend]].

## Exclusão de contas (registro histórico de 2026-11-01)

`DELETE /api/auth/usuarios/<id>` é restrito a técnicos. Permite excluir outra conta de usuário ou técnico sem histórico. A própria conta é protegida. Contas com chamados, procedimentos, mensagens enviadas ou recebidas ou recibos de sincronização são bloqueadas com HTTP 409; nenhum desses registros é apagado. Conta inexistente retorna 404. A operação não implementa desativação nem exclusão de histórico.

No PostgreSQL, o backend bloqueia as linhas dos técnicos durante a transação e revalida a presença do solicitante, para evitar exclusões simultâneas que deixem o painel sem técnico. Falhas de integridade revertem a transação. Concorrência real em PostgreSQL ainda precisa de validação.

A tabela adicional `contas_excluidas` guarda apenas IDs excluídos, sem nome, e-mail ou senha. É criada por `db.create_all()` na inicialização, sem alterar colunas existentes. Novos tokens incluem a data de criação da conta; a autenticação HTTP e do chat compara esse identificador. Tokens legados sem esse campo continuam válidos para contas que nunca tiveram seu ID excluído. Isso impede que a reutilização de IDs pelo SQLite conceda acesso com um token antigo. Não remover os marcadores da tabela como limpeza rotineira.

Uma conta excluída não consegue fazer login; sessões anteriores são recusadas nas próximas operações protegidas, no envio e na entrega de mensagens. A interface de uma sessão ociosa não é fechada instantaneamente. Ver [[Frontend]] e [[Testes-e-Validacao]].
## Sessões e exclusão — 2026-12-06

O logout online revoga o token atual para HTTP e chat. A exclusão exige a senha atual do técnico, é limitada a cinco solicitações por minuto por técnico e é registrada em tabela de auditoria na mesma transação. Criar outro técnico também exige senha do responsável. Um técnico continua podendo excluir outra conta e os registros vinculados: separação de administrador permanece pendente. Ver [[Registro-de-Alteracoes]].
