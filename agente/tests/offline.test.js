const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { createStore } = require('../src/offlineStore')
const { createOfflineManager } = require('../src/offlineManager')
function setup(t, send = async () => { throw new Error('offline') }) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'smartdesk-test-'))
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }))
  const encryption = { isEncryptionAvailable: () => true, encryptString: s => Buffer.from(s), decryptString: b => b.toString() }
  const file = path.join(dir, 'state.bin')
  const store = createStore(file, encryption)
  const session = { salvar(token, usuario) { this.token = token; this.usuario = usuario }, limpar() { this.token = null; this.usuario = null } }
  const manager = createOfflineManager({ store, server: 'https://a/api', send, session })
  manager.saveLogin('token', { id: 1, nome: 'A' })
  return { manager, store, session, file, encryption }
}
test('persiste fila e sessao ao reiniciar; nao repete reparos interrompidos', t => {
  const x = setup(t)
  x.manager.enqueue('/procedimentos', { tipo: 'info-sistema' }, 'running')
  const manager = createOfflineManager({ store: createStore(x.file, x.encryption), server: 'https://a/api', send: async () => {}, session: x.session })
  manager.resume()
  assert.equal(manager.history()[0].state, 'interrupted')
  assert.equal(manager.history()[0].resultado, 'falha')
})
test('reenvia o mesmo UUID apos falha de rede, uma unica sincronizacao por vez', async t => {
  let fail = true
  const ids = []
  const x = setup(t, async (route, options) => {
    if (route.endsWith('offline-status')) return { protocol: 1 }
    ids.push(options.body.evento_id)
    if (fail) throw new Error('resposta perdida')
    return { evento_id: options.body.evento_id, id: 3 }
  })
  x.manager.enqueue('/procedimentos', { tipo: 'info-sistema', resultado: 'sucesso' })
  await Promise.all([x.manager.sync(), x.manager.sync()])
  assert.equal(ids.length, 1)
  fail = false
  await x.manager.sync()
  assert.equal(ids[0], ids[1])
  assert.equal(x.manager.status().pending, 0)
})
test('sessao expirada preserva fila e pede login', async t => {
  const x = setup(t, async () => { throw Object.assign(new Error('expired'), { status: 401 }) })
  x.manager.enqueue('/chamados', { titulo: 'Rede' })
  assert.equal((await x.manager.sync()).connection, 'login-required')
  assert.equal(x.manager.status().pending, 1)
})
test('isola fila por conta e logout apaga apenas acesso offline', t => {
  const x = setup(t)
  x.manager.enqueue('/chamados', { titulo: 'Conta A' })
  x.manager.logout()
  assert.throws(() => x.manager.resume())
  x.manager.saveLogin('b', { id: 2 })
  assert.equal(x.manager.history().length, 0)
  x.manager.saveLogin('a', { id: 1 })
  assert.equal(x.manager.history().length, 1)
})
test('nao envia nada para servidor antigo', async t => {
  let posts = 0
  const x = setup(t, async (_r, options) => { if (options.method) posts++; return {} })
  x.manager.enqueue('/chamados', { titulo: 'Teste' })
  await x.manager.sync()
  assert.equal(posts, 0)
})
test('falha de disco nao modifica estado em memoria', t => {
  const x = setup(t)
  const previous = x.store.read()
  const broken = { ...x.encryption, encryptString: () => { throw new Error('disco cheio') } }
  const store = createStore(x.file, broken)
  assert.throws(() => store.update(s => { s.records.push({}) }), /disco/)
  assert.deepEqual(store.read(), previous)
})
test('arquivo corrompido nao e sobrescrito', t => {
  const x = setup(t)
  fs.writeFileSync(x.file, 'corrompido')
  assert.throws(() => createStore(x.file, x.encryption), /recuperacao/)
  assert.equal(fs.readFileSync(x.file, 'utf8'), 'corrompido')
})
test('erro permanente fica visivel sem descartar registro', async t => {
  const x = setup(t, async r => {
    if (r.endsWith('offline-status')) return { protocol: 1 }
    throw Object.assign(new Error('Rejeitado'), { status: 400 })
  })
  x.manager.enqueue('/chamados', { titulo: 'Teste' })
  await x.manager.sync()
  assert.equal(x.manager.history()[0].state, 'error')
  assert.equal(x.manager.status().errors, 1)
})

