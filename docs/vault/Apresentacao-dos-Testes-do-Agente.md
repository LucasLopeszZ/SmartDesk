---
tags: [smartdesk, testes, apresentacao, agente]
---

# SmartDesk: seis testes para apresentar

Guia simplificado • 19/10/2026

## O que mudou

A apresentação foi reduzida de 14 para **6 cenários**, em 5 arquivos de agente/tests/Apresentacao. São cinco testes unitários com dependências simuladas e um teste de integração local com arquivo real. Os oito cenários mais complexos foram preservados em agente/tests/complementares, fora do comando da apresentação.

Este recorte facilita explicar o funcionamento; não é cobertura completa do sistema. A suíte técnica anterior permanece disponível.

## Um teste faz uma pergunta ao código

Exemplo: “Se eu pedir uma ação inexistente, o agente vai recusá-la sem executar comandos?” O teste prepara essa entrada, chama a função real e compara a resposta com o comportamento esperado.

~~~javascript
const test = require('node:test')
const assert = require('node:assert/strict')
const { load } = require('../../helpers/actionsHarness')

test('acao desconhecida deve ser rejeitada', async () => {
  const agente = load()
  const resultado = await agente.run('acao-inexistente')
  assert.equal(resultado.resultado, 'falha')
  assert.equal(agente.calls.length, 0)
})
~~~

**Importar:** require carrega ferramentas. test registra o cenário; assert compara resultados; load prepara o módulo com execução simulada.

**Preparar:** const agente = load() cria o ambiente. const declara um nome para guardar uma referência ou valor.

**Agir:** agente.run chama a função real executarAcao. async permite esperar operações assíncronas e await aguarda o resultado.

**Conferir:** assert.equal compara o valor produzido com o esperado. calls registra tentativas de comandos; length conta os itens.

**Por que falha pode aprovar um teste?** Recusar uma ação inexistente é correto. A ação retorna falha, mas o teste passa porque a recusa era esperada.

<!-- pagina -->

# 1 a 3: ações e conexão

## 1. Ação desconhecida

**Teste:** acoes/acoes.test.js, dentro de agente/tests/Apresentacao.

**Fonte:** agente/src/systemActions.js, função executarAcao, linhas 173-177. Regra principal na linha 174:

~~~javascript
if (typeof tipo !== 'string' || !Object.hasOwn(ACOES, tipo))
  return { resultado: 'falha', detalhes: 'Acao nao implementada.' }
~~~

A condição verifica o tipo recebido e se o identificador pertence ao catálogo ACOES. O teste envia acao-inexistente, exige falha e zero tentativas. Conferir só a mensagem não bastaria: é importante verificar que nada foi solicitado ao executor.

**Fala sugerida:** “Envio um pedido desconhecido e verifico se o agente o recusa antes de tentar executar um comando.”

## 2. Conexão confirmada / 3. Conexão indisponível

**Testes:** os dois estão em conexao/conexao.test.js.

**Fonte:** agente/src/systemActions.js, função testarConexao, linhas 73-79. A linha 77 decide o resultado com este trecho:

~~~javascript
resultado: network.conectado ? 'sucesso' : 'falha'
~~~

Leia: “Se conectado for verdadeiro, retornar sucesso; caso contrário, retornar falha.”

~~~javascript
const respostaSimulada = {
  conectado: true,
  destino: 'www.microsoft.com:443',
  interface: 'Ethernet'
}
const agente = load({ stdout: JSON.stringify(respostaSimulada) })
const resultado = await agente.run('testar-conexao')
~~~

**Cada parte:** o objeto entre chaves descreve o diagnóstico. true significa verdadeiro; false, falso. JSON.stringify transforma o objeto em texto. stdout representa a saída do PowerShell. A função real interpreta esse texto e decide o resultado.

O positivo exige sucesso e mensagem com destino e interface. O negativo usa conectado: false e exige falha. Ambos conferem uma solicitação de diagnóstico.

**Fala sugerida:** “Forneço duas respostas controladas e verifico se o agente interpreta corretamente as duas situações.”

**Limite:** não há conexão real nem medição de velocidade. Falha em um destino não comprova ausência geral de internet.

<!-- pagina -->

# 4 e 5: tratar erros corretamente

## 4. Erro de execução

**Teste:** execucao/erro-execucao.test.js.

**Fonte:** agente/src/systemActions.js, detalhesErro, linhas 20-24, e captura em executarAcao, linha 176.

~~~javascript
const erroSimulado = new Error('Acesso negado')
const agente = load({ fail: erroSimulado })
const resultado = await agente.run('verificar-espaco-disco')
assert.equal(agente.calls.length, 1)
assert.equal(resultado.resultado, 'falha')
assert.equal(resultado.detalhes, 'Acesso negado')
~~~

new Error cria um erro. O nome correto é **Error**, com E maiúsculo e r no final. fail instrui o auxiliar a rejeitar a execução. As três verificações exigem uma tentativa, resultado falha e preservação da mensagem.

Na produção, a linha 176 captura o erro e chama detalhesErro. A linha 23 escolhe uma mensagem disponível, incluindo error.message, onde está “Acesso negado”.

**Fala sugerida:** “Simulo uma recusa do executor e verifico se ela aparece como falha, sem anunciar sucesso.” Não mudamos permissões reais.

## 5. Tempo limite excedido

**Teste:** execucao/tempo-limite.test.js.

**Fonte:** agente/src/systemActions.js, detalhesErro, linha 21. O prazo está em powershell, linha 25.

~~~javascript
const erroSimulado = new Error('Tempo limite excedido')
erroSimulado.killed = true
const agente = load({ fail: erroSimulado })
const resultado = await agente.run('listar-maiores-arquivos')
assert.equal(resultado.resultado, 'falha')
assert.match(resultado.detalhes, /pode continuar/)
~~~

killed fornece um sinal de encerramento. assert.match procura na mensagem o trecho entre barras. Também se verifica uma tentativa. O aviso existe porque encerrar a espera não garante que todos os processos relacionados pararam.

~~~javascript
async function powershell(script, timeout = 120000)
~~~

**Prazo real dessa ação: 120.000 ms = 120 segundos = 2 minutos.** O teste simula o erro imediatamente. Não espera dois minutos nem mede o relógio. killed também pode decorrer de outros encerramentos; aqui exercita o tratamento correspondente. Outras ações podem usar outros prazos.

**Fala sugerida:** “Verifico se o agente avisa sobre uma operação que ainda pode estar em andamento, evitando incentivar uma repetição imediata.”

<!-- pagina -->

# 6: recuperar os dados salvos

## Um exemplo de integração local

Este cenário mantém uma demonstração de integração: o gerenciador e o armazenamento trabalham juntos e usam um arquivo real. A ideia é simples: “Gravo um chamado, abro o arquivo de novo e confiro se o conteúdo continua lá.”

**Teste:** armazenamento/persistencia.test.js.

**Fonte:** agente/src/offlineStore.js, createStore, linha 5. Leitura: linhas 8-11. Gravação: linhas 16-25. A preparação usa enqueue em agente/src/offlineManager.js, linhas 38-45.

~~~javascript
const { manager, store, file, encryption } = setupOffline(t)
manager.enqueue('/chamados', {
  titulo: 'Impressora sem papel', categoria: 'impressora'
})
const esperado = store.read()
const reaberto = createStore(file, encryption)
assert.deepEqual(reaberto.read(), esperado)
~~~

**setupOffline(t):** prepara sessão e pasta temporária exclusiva e agenda a limpeza. manager gerencia a fila; store cuida dos dados; file identifica o arquivo; encryption é a proteção simulada.

**enqueue:** adiciona o chamado. **read:** devolve uma cópia dos dados. **createStore:** abre o mesmo arquivo por outra instância. **deepEqual:** compara o conteúdo completo dos objetos. Também conferimos quantidade e título do chamado.

## Onde a aplicação lê e grava

Leitura real, em offlineStore.js, linha 10:

~~~javascript
state = JSON.parse(encryption.decryptString(fs.readFileSync(file)))
~~~

readFileSync lê os bytes; decryptString aplica a conversão recebida; JSON.parse transforma o texto em objeto.

Gravação real, linhas 23-25, formatada para leitura:

~~~javascript
try {
  fs.writeFileSync(fd, encrypted)
  fs.fsyncSync(fd)
} finally { fs.closeSync(fd) }
fs.renameSync(temporary, file)
state = next
~~~

O código grava, sincroniza e fecha o arquivo temporário. Depois o renomeia para o destino e atualiza a memória. A nova instância verifica a recuperação do arquivo, não apenas a memória do objeto original.

**Limite:** a gravação é real, mas a criptografia é simulada. Não usamos dados do usuário nem validamos a proteção DPAPI do Windows.

<!-- pagina -->

# Executar e apresentar

## Comandos na pasta agente

Na raiz do projeto, execute **cd agente**. Não copie o prefixo PS do terminal. O ambiente Python .venv não interfere no Node.js.

Todos os **6 testes da apresentação**, no PowerShell:

~~~powershell
$arquivos = @(Get-ChildItem .\tests\Apresentacao -Recurse -Filter *.test.js |
  Select-Object -ExpandProperty FullName)
node --test @arquivos
~~~

A primeira instrução reúne os arquivos apenas da pasta Apresentacao. A segunda os entrega ao executor de testes. A quebra após a barra vertical continua o comando no PowerShell.

Um arquivo específico:

~~~powershell
node --test .\tests\Apresentacao\execucao\erro-execucao.test.js
~~~

O arquivo conexao/conexao.test.js contém dois cenários. É possível executar somente um com a opção --test-name-pattern e o trecho do nome desejado, antes do caminho do arquivo.

## Roteiro de 8 a 10 minutos

**1 minuto:** explique preparar, agir e verificar. O teste passa quando o comportamento corresponde ao esperado, inclusive ao recusar um pedido inválido.

**5 a 6 minutos:** apresente os seis cenários. Abra a função real, mostre entrada e verificações, execute e interprete. Use Ctrl+G no editor para chegar à linha indicada. Os números correspondem à consulta de 19/10/2026 e podem mudar com futuras edições.

**2 minutos:** destaque o arquivo real do teste de persistência e a simulação imediata do tempo limite. Mostre o resultado geral e explique os limites.

## Resultados e material complementar

Validação em 19/10/2026: **6 testes de apresentação e 8 complementares passaram**, total de 14 aprovados e 0 falhas. O comando acima executa apenas os 6. O resultado dos 32 testes técnicos anteriores pertence à revisão de 18/10/2026; não é uma nova execução nesta alteração.

pass conta aprovados; fail conta reprovados. Uma reprovação pode indicar defeito da aplicação, expectativa incorreta, erro de preparo ou restrição do ambiente. Leia a mensagem antes de concluir.

**Fora da apresentação:** resposta incompleta, cancelamento, chamado inválido, dois cenários de API, logout e dois de sincronização ficaram em agente/tests/complementares. Os auxiliares continuam em agente/tests/helpers. Nenhum reparo real ou servidor de produção é acessado por esses testes.

Fonte única deste guia: docs/vault/Apresentacao-dos-Testes-do-Agente.md. PDF: output/pdf/SmartDesk-Guia-Explicativo-dos-Testes.pdf. Os exemplos são trechos de leitura; consulte os arquivos para executar o teste completo.

Ver também: [[Testes-e-Validacao]] · [[Registro-de-Alteracoes]] · [[Agente-Desktop]].
