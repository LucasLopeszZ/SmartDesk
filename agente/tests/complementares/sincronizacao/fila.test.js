const test = require('node:test')
const assert = require('node:assert/strict')
const { setupOffline } = require('../../helpers/offlineHarness')

test('envio confirmado marca pendencia como sincronizada', async t => {
  const envios = []
  const { manager, store } = setupOffline(t, async (route, options) => {
    if (route === '/procedimentos/offline-status') return { protocol: 1 }
    envios.push({ route, options })
    return { evento_id: options.body.evento_id, id: 42 }
  })
  const body = { titulo: 'Sem rede', categoria: 'rede' }
  const id = manager.enqueue('/chamados', body)
  assert.equal(manager.status().pending, 1)

  await manager.sync()

  assert.equal(envios.length, 1)
  assert.equal(envios[0].route, '/chamados')
  assert.equal(envios[0].options.method, 'POST')
  assert.deepEqual(envios[0].options.body, { ...body, evento_id: id })
  assert.equal(manager.status().pending, 0)
  assert.equal(store.read().records[0].state, 'synced')
  assert.equal(store.read().records[0].remoteId, 42)
  await manager.sync()
  assert.equal(envios.length, 1) // Registro confirmado nao deve ser reenviado.
})

test('falha no envio preserva registro pendente para nova tentativa', async t => {
  const ids = []
  const { manager, store } = setupOffline(t, async (route, options) => {
    if (route === '/procedimentos/offline-status') return { protocol: 1 }
    ids.push(options.body.evento_id)
    throw new Error('Conexao interrompida')
  })
  const body = { titulo: 'Sem rede', categoria: 'rede' }
  const id = manager.enqueue('/chamados', body)

  await manager.sync()

  assert.deepEqual(ids, [id])
  assert.equal(manager.status().connection, 'offline')
  assert.equal(manager.status().pending, 1)
  assert.equal(store.read().records[0].state, 'pending')
  assert.deepEqual(store.read().records[0].body, body)
  await manager.sync()
  assert.deepEqual(ids, [id, id]) // Reutiliza o identificador, nao cria outro evento.
})
