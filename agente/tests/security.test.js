const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const { pathToFileURL } = require('node:url')
function loadAgent(response = 0) {
  const handlers = {}
  const session = { usuario: { id: 1 }, token: 't' }
  let window, executions = 0, reserved = 0, failSave = false
  const offline = {
    enqueue() { if (failSave) throw new Error('disco cheio'); reserved++; return 'id' },
    finish() {}, sync: async () => ({}), status: () => ({}), history: () => [],
    saveLogin(_t, u) { session.usuario = u }, resume: () => session.usuario, logout: () => { session.usuario = null }
  }
  class BrowserWindow {
    constructor() {
      window = this
      this.webContents = { mainFrame: { url: pathToFileURL(path.resolve(__dirname, '../renderer/index.html')).href },
        setWindowOpenHandler: fn => { this.open = fn }, on() {}, session: { setPermissionRequestHandler() {} } }
    }
    loadFile(f) { this.loadedFile = f }
  }
  const electron = {
    app: { requestSingleInstanceLock: () => true, quit() {}, getPath: () => 'fake',
      whenReady: () => ({ then: fn => fn() }), on() {} },
    ipcMain: { handle: (name, fn) => { handlers[name] = fn } },
    BrowserWindow, safeStorage: {}, dialog: { showMessageBox: async () => ({ response }), showErrorBox() {} }, shell: { openExternal() {} }
  }
  const modules = {
    electron, 'node:path': path, 'node:url': require('node:url'),
    './src/systemActions': { ACOES_IMPLEMENTADAS: ['info-sistema'], executarAcao: async () => { executions++; return { resultado: 'sucesso' } } },
    './src/config': { sessao: session, API_BASE_URL: 'https://example.com/api' },
    './src/apiClient': { api: async () => {}, login: async () => ({ access_token: 't', usuario: { id: 1, papel: 'usuario' } }) },
    './src/offlineStore': { createStore: () => ({}) }, './src/offlineManager': { createOfflineManager: () => offline }
  }
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname, '../main.js'), 'utf8'), {
    __dirname: path.resolve(__dirname, '..'), require: n => modules[n], process: { platform: 'win32' },
    setInterval: () => ({ unref() {} })
  })
  const event = { sender: window.webContents, senderFrame: window.webContents.mainFrame }
  return { handlers, event, window, session, count: () => [reserved, executions], breakDisk: () => { failSave = true } }
}
test('IPC rejeita paginas locais arbitrarias e frames externos em todos os canais', () => {
  const a = loadAgent()
  const bad = { ...a.event, senderFrame: { url: 'file:///C:/evil.html' } }
  for (const handler of Object.values(a.handlers)) assert.throws(() => handler(bad), /Origem/)
})
test('cancelamento nao executa nem enfileira reparo', async () => {
  const a = loadAgent()
  await a.handlers['executar-acao'](a.event, 'info-sistema')
  assert.deepEqual(a.count(), [0, 0])
})
test('grava reserva antes de executar e recusa acao desconhecida', async () => {
  const a = loadAgent(1)
  await assert.rejects(a.handlers['executar-acao'](a.event, 'constructor'), /invalida/)
  await a.handlers['executar-acao'](a.event, 'info-sistema')
  assert.deepEqual(a.count(), [1, 1])
})
test('disco cheio impede executar reparo', async () => {
  const a = loadAgent(1); a.breakDisk()
  await assert.rejects(a.handlers['executar-acao'](a.event, 'info-sistema'), /disco/)
  assert.deepEqual(a.count(), [0, 0])
})
test('sem sessao nao executa reparo', async () => {
  const a = loadAgent(1); a.session.usuario = null
  await assert.rejects(a.handlers['executar-acao'](a.event, 'info-sistema'), /conta/)
})
test('login abre o painel local disponivel sem rede', async () => {
  const a = loadAgent()
  await a.handlers.login(a.event, 'email', 'senha')
  assert.equal(a.window.loadedFile, path.resolve(__dirname, '../renderer/index.html'))
})
test('catalogo mantem reparos existentes', () => {
  const { ACOES_IMPLEMENTADAS } = require('../src/systemActions')
  for (const id of ['info-sistema', 'reparo-sistema', 'limpar-dns', 'reiniciar-spooler', 'verificar-espaco-disco']) assert.ok(ACOES_IMPLEMENTADAS.includes(id))
})

