const test = require('node:test')
const assert = require('node:assert/strict')
const { loadAgent } = require('../../helpers/agentHarness')

test('chamado invalido e rejeitado antes de entrar na fila', () => {
  const agente = loadAgent()
  const invalidos = [
    null,
    { titulo: 'ab', categoria: 'rede' },
    { titulo: '   ', categoria: 'rede' },
    { titulo: 'a'.repeat(201), categoria: 'rede' },
    { titulo: 'Sem conexao', categoria: 'inexistente' },
    { titulo: 'Sem conexao', categoria: 'rede', descricao: 123 },
    { titulo: 'Sem conexao', categoria: 'rede', descricao: 'a'.repeat(10001) }
  ]
  for (const chamado of invalidos) {
    assert.throws(() => agente.handlers['criar-chamado-local'](agente.event, chamado), /Chamado invalido/)
  }
  assert.deepEqual(agente.count(), [0, 0])
})
