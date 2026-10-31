const test = require('node:test')
const assert = require('node:assert/strict')
const { load } = require('../../helpers/actionsHarness')

test('erro ao executar diagnostico deve retornar falha', async () => {

    const erroSimulado = new Error('Acesso negado')
    const agente = load({fail:erroSimulado})

    const resultado = await agente.run('verificar-espaco-disco')

    assert.equal(agente.calls.length, 1)

    assert.equal(resultado.resultado,'falha')

    assert.equal(resultado.detalhes,
        'Acesso negado'

    )
})
