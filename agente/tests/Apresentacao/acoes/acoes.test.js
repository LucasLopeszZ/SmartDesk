const test = require('node:test')
const assert = require('node:assert/strict')
const { load } = require('../../helpers/actionsHarness')

test('acao desconhecida deve ser rejeitada sem executar comandos', async () => {
  // 1. Preparar o agente com executor de comandos simulado.
  const agente = load()

  // 2. Solicitar uma ação que não existe.
  const resultado = await agente.run('acao-inexistente')

  // 3. Confirmar que a ação foi rejeitada.
  assert.equal(resultado.resultado, 'falha')

  // 4. Confirmar que nenhum comando foi executado.
  assert.equal(agente.calls.length, 0)
})
