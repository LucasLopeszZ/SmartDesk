const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')

for (const arquivo of ['shared/senha.js', '../agente/renderer/senha.js']) {
  test(`${arquivo}: mostrar, ocultar e restaurar a senha`, () => {
    const eventos = {}
    const campo = { type: 'password', value: 'senha-de-teste' }
    const atributos = {}
    const botao = { dataset: { senhaAlvo: 'senha' }, setAttribute: (chave, valor) => { atributos[chave] = valor } }
    const document = { addEventListener: (nome, fn) => { eventos[nome] = fn }, getElementById: () => campo }
    vm.runInNewContext(fs.readFileSync(arquivo, 'utf8'), { document })
    const clique = { target: { closest: () => botao } }
    eventos.click(clique)
    assert.equal(campo.type, 'text')
    assert.equal(atributos['aria-label'], 'Ocultar senha')
    assert.equal(atributos['aria-pressed'], 'true')
    eventos.click(clique)
    assert.equal(campo.type, 'password')
    eventos.click(clique)
    eventos.reset({ target: { querySelectorAll: () => [botao] } })
    assert.equal(campo.type, 'password')
    assert.equal(atributos['aria-label'], 'Mostrar senha')
    assert.equal(campo.value, 'senha-de-teste')
  })
}
