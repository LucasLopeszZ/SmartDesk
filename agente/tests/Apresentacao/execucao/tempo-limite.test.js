const test = require('node:test')
const assert = require('node:assert/strict')
const { load } = require('../../helpers/actionsHarness')

test('tempo limite excedido deve retornar falha', async () => {
    const erroSimulado = new Error('Tempo limite excedido')
    erroSimulado.killed = true

    const agente = load({ fail: erroSimulado })

    const resultado = await agente.run('listar-maiores-arquivos')

        assert.equal(agente.calls.length, 1)

        assert.equal(resultado.resultado,'falha')

        assert.match(resultado.detalhes, /pode continuar/)



})
