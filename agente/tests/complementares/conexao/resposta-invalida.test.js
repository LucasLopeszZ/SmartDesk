const test = require('node:test')
const assert = require('node:assert/strict')
const { load } = require('../../helpers/actionsHarness')

test('diagnosticar sem campo conectado deve retornar falha', async () =>{

    const respostaSimulada ={}
    const agente = load({
        stdout: JSON.stringify(respostaSimulada)
    })
    const resultado = await agente.run('testar-conexao')

    assert.equal(agente.calls.length, 1)

    assert.equal(resultado.resultado,'falha')

    assert.equal(
    resultado.detalhes,
    'Resposta de diagnostico de rede invalida.'
)

} )
