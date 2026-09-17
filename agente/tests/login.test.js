const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')

test('login lento ignora reenvio, mostra espera e permite tentar novamente apos erro', async () => {
  let submit, rejectLogin, calls = 0
  const button = { disabled: false, textContent: 'Entrar' }
  const elements = {
    'form-login': { querySelector: () => button, addEventListener: (_name, fn) => { submit = fn } },
    email: { value: 'teste' }, senha: { value: 'teste' },
    'mensagem-erro': { textContent: '' }, 'status-login': { textContent: '' }
  }
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../renderer/login.js'), 'utf8'), {
    document: { getElementById: id => elements[id] || null },
    window: { agente: { login: () => {
      calls++
      return new Promise((_resolve, reject) => { rejectLogin = reject })
    } } }
  })
  const event = { preventDefault() {} }
  const pending = submit(event)
  await submit(event)
  assert.equal(calls, 1)
  assert.equal(button.disabled, true)
  assert.match(elements['status-login'].textContent, /90 segundos/)
  rejectLogin(new Error("Error invoking remote method 'login': Error: Servidor indisponivel."))
  await pending
  assert.equal(button.disabled, false)
  assert.equal(elements['status-login'].textContent, '')
  assert.equal(elements['mensagem-erro'].textContent, 'Servidor indisponivel.')
  const retry = submit(event)
  assert.equal(calls, 2)
  rejectLogin(new Error('Credenciais invalidas'))
  await retry
})
