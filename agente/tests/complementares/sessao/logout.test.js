const test = require('node:test')
const assert = require('node:assert/strict')
const { setupOffline } = require('../../helpers/offlineHarness')

test('logout limpa sessao e acesso offline sem apagar pendencias', t => {
  const { manager, session, store } = setupOffline(t)
  const id = manager.enqueue('/chamados', { titulo: 'Sem rede', categoria: 'rede' })
  assert.equal(session.estaLogado(), true)

  manager.logout()

  assert.equal(session.token, null)
  assert.equal(session.usuario, null)
  assert.equal(session.estaLogado(), false)
  assert.throws(() => manager.resume(), /primeiro login com internet/)
  assert.deepEqual(store.read().profiles, {})
  assert.equal(store.read().records[0].id, id)
  assert.equal(store.read().records[0].state, 'pending')
})
