const test = require('node:test')
const assert = require('node:assert/strict')
const { loadAgent } = require('../../helpers/agentHarness')

test('cancelamento impede execucao e registro na fila', async () => {
  // O indice 0 representa o botao Cancelar da janela simulada.
  const agente = loadAgent(0)
  const resultado = await agente.handlers['executar-acao'](agente.event, 'info-sistema')

  assert.equal(resultado.cancelado, true)
  assert.equal(resultado.resultado, 'falha')
  assert.deepEqual(agente.count(), [0, 0]) // Reservas na fila, execucoes.
})
