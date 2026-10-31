const test = require('node:test')
const assert = require('node:assert/strict')
const { loadApi } = require('../../helpers/apiHarness')

test('servidor indisponivel gera mensagem compreensivel', async () => {
  const cliente = loadApi(async () => { throw new Error('ECONNREFUSED') })
  await assert.rejects(cliente.api('/chamados'), {
    message: 'Servidor indisponivel. Os registros locais permanecem salvos.'
  })
  assert.equal(cliente.calls.length, 1)
})

test('login envia credenciais sem reutilizar token anterior', async () => {
  const resposta = { access_token: 'token-novo-ficticio', usuario: { id: 1 } }
  const cliente = loadApi(async () => ({ ok: true, json: async () => resposta }))
  const resultado = await cliente.login('aluno@example.test', 'senha-ficticia')
  const { url, options } = cliente.calls[0]

  assert.equal(cliente.calls.length, 1)
  assert.equal(url, 'https://example.test/api/auth/login')
  assert.equal(options.method, 'POST')
  assert.equal(options.headers['Content-Type'], 'application/json')
  assert.equal(Object.hasOwn(options.headers, 'Authorization'), false)
  assert.deepEqual(JSON.parse(options.body), { email: 'aluno@example.test', senha: 'senha-ficticia' })
  assert.deepEqual(resultado, resposta)
})
