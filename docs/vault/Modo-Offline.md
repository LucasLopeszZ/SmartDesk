---
tags: [smartdesk, offline, agente, sincronizacao]
---

# Modo Offline

Ver também: [[Agente-Desktop]] · [[Arquitetura]] · [[Seguranca]] · [[Testes-e-Validacao]]

## Uso

1. Inicie o agente com a URL do servidor configurada e faça o primeiro login com internet.
2. O painel local permite executar ações implementadas, criar chamados e consultar o histórico deste computador.
3. Depois de fechar e abrir o agente sem internet, clique em **Continuar com a conta salva**. A identificação corresponde à última conta autenticada neste usuário do Windows e neste servidor.
4. Resultados e chamados ficam na fila local. O agente tenta sincronizar a cada 30 segundos, após login e novos registros; há também **Sincronizar agora**.
5. Se o token expirar, os registros continuam salvos. Saia e faça novo login com internet na mesma conta para enviá-los.

Sair remove a sessão salva, mas mantém os registros. Outra conta não vê nem envia os registros anteriores. Uma URL de servidor diferente também possui uma fila separada.

## O que funciona

- Inicialização e interface local sem carregar recursos de CDN.
- Execução das ações locais já implementadas, mediante confirmação nativa; comandos que dependem de internet ainda podem falhar sem conexão.
- Criação local de chamados, com validação de título, categoria e descrição.
- Histórico local de sucessos, falhas, chamados e estado de envio.
- Recuperação dos registros após reiniciar o aplicativo.

Chat, consultas ao servidor e painel técnico continuam online. **SUPORTE ONLINE** abre o chat no próprio agente, com seleção de contato e atualização periódica do histórico enquanto aberto. O token permanece no processo principal. O agente usa seu renderer local para ambos os perfis; a gestão do técnico está no portal. O histórico local de reparos não baixa registros feitos em outros computadores.

## Persistência e segurança

O arquivo `offline-v1.bin` fica na pasta userData do Electron, fora do repositório. Sessão e registros são criptografados com safeStorage. No Windows, a proteção utiliza DPAPI e é vinculada ao usuário do sistema; outros aplicativos executados nessa mesma conta não ficam isolados por essa proteção. Não use a sessão salva em uma conta Windows compartilhada. Senhas de login não são persistidas.

A gravação usa arquivo temporário, flush e substituição do arquivo final. Falha de leitura não apaga o original. Antes de executar um reparo, o agente reserva seu registro no disco; se não conseguir, não executa o comando. Uma execução interrompida fica com resultado desconhecido, sem repetição automática do reparo. Se faltar disco depois da execução, o registro reservado permanece para recuperação e a interface avisa.

Há limite de 500 registros ainda não sincronizados por conta/servidor; os últimos 200 sincronizados são mantidos localmente. Não há exclusão automática dos pendentes. Erros permanentes de validação ficam visíveis no histórico para análise; não há editor desses registros nesta versão.

O processo principal aceita IPC somente das duas páginas locais previstas, valida o frame principal e impede instâncias concorrentes. Sessões/tokens não são expostos ao renderer.

## Sincronização sem duplicatas

Cada evento recebe UUID antes do envio. A API grava o registro e o recibo na mesma transação na nova tabela `eventos_offline`, identificados por usuário e UUID. Reenvio idêntico retorna o recibo anterior. Reutilização do UUID com outro conteúdo retorna 409.

O agente consulta `/api/procedimentos/offline-status` autenticado antes de enviar a fila. Um servidor antigo não recebe esses eventos até ser atualizado. O horário do procedimento é o informado pelo computador, convertido a UTC; não é uma prova de horário confiável. O chamado recebe data do servidor quando sincronizado, e o horário local continua no histórico do agente.

A tabela adicional é criada pelo create_all usado pelo projeto ao iniciar o backend atualizado; não altera colunas das tabelas existentes. As regras de propriedade e perfil continuam sendo verificadas pelo backend.

## Validação e limitações

Testes automatizados simulam rede indisponível, resposta perdida, reinício, expiração, troca de conta, arquivo corrompido, falha de armazenamento e reenvio. Os testes de armazenamento substituem a criptografia do sistema; não comprovam DPAPI em um aplicativo instalado. Nenhum reparo real foi executado durante os testes. Validar manualmente login online, reinício offline e retorno da conexão no Windows antes de distribuir o instalador.

Fonte técnica: [Electron safeStorage](https://www.electronjs.org/docs/latest/api/safe-storage).

## Revisão de 2026-11-05

O botão **Continuar com a conta salva** estava ausente do HTML, apesar de existir no código. Foi restaurado com explicação das condições de uso e tratamento de erros. O primeiro acesso exige internet; sair remove o acesso salvo, preservando a fila. Não foi implementado login por senha sem servidor nem acesso offline ao painel web.

Validação manual em perfil Electron separado: login online, fechamento do aplicativo, desligamento do servidor local de teste, reabertura e entrada pela conta salva. Nenhum reparo real foi executado. Ver [[Testes-e-Validacao]].
## Saída e revogação — 2026-12-06

Ao sair, o agente remove a sessão local e tenta revogar o token no servidor. Sem conexão ou confirmação, informa que o token remoto ainda pode ser válido até expirar. Pendências locais são preservadas. Ver [[Registro-de-Alteracoes]].
