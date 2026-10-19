const test = require('node:test')
const assert = require('node:assert/strict')
const { createStore } = require('../../../src/offlineStore')
const { setupOffline } = require('../../helpers/offlineHarness')

test('nova instancia recupera os dados gravados em arquivo', t => {
  const { manager, store, file, encryption } = setupOffline(t)
  manager.enqueue('/chamados', { titulo: 'Impressora sem papel', categoria: 'impressora' })
  const esperado = store.read()

  // Abre o arquivo novamente: nao basta ler a memoria da primeira instancia.
  const reaberto = createStore(file, encryption)

  assert.deepEqual(reaberto.read(), esperado)
  assert.equal(reaberto.read().records.length, 1)
  assert.equal(reaberto.read().records[0].body.titulo, 'Impressora sem papel')
})
