const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')

test('tela oferece acesso offline e remove detalhes internos do erro', async () => {
  assert.match(fs.readFileSync(path.join(__dirname, '../renderer/login.html'), 'utf8'), /id="continuar-offline"/)
  let click
  const button = {}
  const nodes = { 'form-login': { querySelector: () => button, addEventListener() {} },
    'continuar-offline': { addEventListener: (_, fn) => { click = fn } }, 'mensagem-erro': {} }
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../renderer/login.js'), 'utf8'), {
    document: { getElementById: id => nodes[id] },
    window: { agente: { continuarOffline: async () => { throw new Error("Error invoking remote method 'continuar-offline': Error: Faca o primeiro login com internet neste computador.") } } }
  })
  await click()
  assert.equal(nodes['mensagem-erro'].textContent, 'Faca o primeiro login com internet neste computador.')
  assert.equal(nodes['continuar-offline'].disabled, false)
})

test('agente bloqueia campos de login preenchidos apenas com espaços', async () => {
  let submit, chamadas = 0
  const entrar = { disabled: false, textContent: 'Entrar' }
  const elementos = {
    'form-login': { querySelector: () => entrar, addEventListener: (_nome, fn) => { submit = fn } },
    email: { value: '   ' }, senha: { value: '   ' },
    'mensagem-erro': { textContent: '' }, 'status-login': { textContent: '' }
  }
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../renderer/login.js'), 'utf8'), {
    document: { getElementById: id => elementos[id] || null },
    window: { agente: { login: async () => { chamadas++ } } }
  })
  await submit({ preventDefault() {} })
  assert.equal(chamadas, 0)
  assert.equal(elementos['mensagem-erro'].textContent, 'Preencha e-mail e senha.')
})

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
