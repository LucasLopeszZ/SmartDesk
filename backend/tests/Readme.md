# Plano e execução dos testes — João Emanuel Santos Santana

## Escopo
Responsável pelo backend Flask do SmartDesk. Os testes cobrem autenticação e cadastro, permissões, chamados, máquinas, procedimentos, relatórios, histórico do chat, validação de entradas, persistência e sincronização idempotente de eventos offline.

## Arquivos de teste
- `test_api.py`: endpoints principais, login, permissões e chamados.
- `test_security.py`: controles de segurança e acesso.
- `test_models.py`: modelos e senha.
- `test_offline.py`: sincronização offline, UUID e prevenção de duplicatas.
- `test_chat_ack.py`: comportamento do chat.
- `test_migration.py`: migração/estrutura do banco.
- `test_joao_backend.py`: testes complementares de máquinas, relatórios, histórico do chat, validações e persistência.

## Classes, métodos e funções do código relacionados
- Modelos: `Usuario.set_senha()`, `Usuario.checar_senha()`, `Usuario.to_dict()`, `Chamado.to_dict()`, `Procedimento.to_dict()`, `Mensagem.to_dict()`.
- Autenticação: `login()`, `criar_usuario()`, `listar_usuarios()`.
- Chamados: `listar()`, `criar()`, `atualizar()`.
- Máquinas: `listar()`.
- Procedimentos: `registrar()`, `listar()`, `offline_status()`.
- Relatórios: `_contar_agrupado()`, `por_categoria()`, `por_status()`.
- Chat: `tecnico_padrao()`, `historico()`, `db_or_entre()`, eventos Socket.IO `ao_entrar()`, `ao_receber_mensagem()` e `ao_sair()`.
- Offline/validação: `salvar_evento()` e `validate_body()`.

## Como executar no Windows
Abra o terminal na pasta `backend` e execute:

```powershell
py -m venv .venv
.venv\Scripts\Activate.ps1
py -m pip install -r requirements-dev.txt
py -m pytest -v
```

O `conftest.py` configura banco SQLite em memória e uma chave JWT exclusiva para testes. Não use dados reais de produção para executar a suíte.

## Critério de aprovação
Cada teste deve terminar como `PASSED`. Em caso de falha, anote o nome do teste, o resultado esperado, o resultado obtido e os passos para reproduzir. Estes testes são automatizados; os testes completos de integração com o painel web e o agente desktop também dependem de executar esses módulos e verificar a comunicação ponta a ponta.
