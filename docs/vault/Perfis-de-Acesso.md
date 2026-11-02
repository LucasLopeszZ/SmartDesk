---
tags: [smartdesk, perfis, seguranca]
---

# Perfis de Acesso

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

A rota DELETE em `/api/auth/usuarios/<id>` exige perfil técnico. A própria conta é protegida. Contas com chamados, procedimentos, mensagens enviadas ou recebidas ou recibos de sincronização são preservadas. Contas sem vínculos podem ser removidas definitivamente. A tabela auxiliar `contas_excluidas`, criada na inicialização, e a identificação de criação da conta no token impedem acesso HTTP ou via chat com tokens antigos quando o SQLite reutiliza um ID. O login após exclusão é recusado. Ver [[Frontend]].
