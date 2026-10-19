const test = require('node:test')
const assert = require('node:assert/strict')
const { load } = require('../../helpers/actionsHarness')

test('conexao TCP confirmada deve retornar sucesso', async () => {
  // 1. Simular um diagnostico que conseguiu conectar pela Ethernet.
  const respostaSimulada = {
    conectado: true,
    destino: 'www.microsoft.com:443',
    interface: 'Ethernet'
  }
  const agente = load({ stdout: JSON.stringify(respostaSimulada) })

  // 2. Executar a mesma acao real, agora com uma resposta positiva.
  const resultado = await agente.run('testar-conexao')

  // 3. Verificar a solicitacao e a interpretacao do diagnostico.
  assert.equal(agente.calls.length, 1)
  assert.equal(resultado.resultado, 'sucesso')
  assert.equal(resultado.detalhes,
    'Conexao TCP com www.microsoft.com:443 confirmada pela interface Ethernet.')
})

test('conexao TCP indisponivel deve retornar falha', async () => {
  // 1. Simular a resposta do PowerShell: nao conseguiu conectar ao destino.
  const respostaSimulada = {
    conectado: false,
    destino: 'www.microsoft.com:443',
    interface: ''
  }
  const agente = load({ stdout: JSON.stringify(respostaSimulada) })

  // 2. Pedir ao agente que verifique a conexao.
  const resultado = await agente.run('testar-conexao')

  // 3. Confirmar que ele solicitou o diagnostico ao executor simulado.
  assert.equal(agente.calls.length, 1)

  // 4. Confirmar que interpretou a resposta como falha de conexao.
  assert.equal(resultado.resultado, 'falha')
  assert.match(resultado.detalhes, /Nao foi possivel conectar a www\.microsoft\.com:443/)
})
