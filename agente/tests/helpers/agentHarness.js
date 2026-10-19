const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const { pathToFileURL } = require('node:url')
function loadAgent(response = 0, execute = async () => ({ resultado: 'sucesso' })) {
  const handlers = {}
  const session = { usuario: { id: 1 }, token: 't' }
  let window, executions = 0, reserved = 0, failSave = false, failFinish = false
  const offline = {
    enqueue() { if (failSave) throw new Error('disco cheio'); reserved++; return 'id' },
    finish() { if (failFinish) throw new Error('falha ao gravar resultado') }, sync: async () => ({}), status: () => ({}), history: () => [],
    saveLogin(_t, u) { session.usuario = u }, resume: () => session.usuario, logout: () => { session.usuario = null }
  }
  class BrowserWindow {
    constructor() {
      window = this
      this.webContents = { mainFrame: { url: pathToFileURL(path.resolve(__dirname, '../../renderer/index.html')).href },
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
    './src/systemActions': { ACOES_IMPLEMENTADAS: ['info-sistema'], executarAcao: async () => { executions++; return execute() } },
    './src/config': { sessao: session, API_BASE_URL: 'https://example.com/api' },
    './src/apiClient': { api: async () => {}, login: async () => ({ access_token: 't', usuario: { id: 1, papel: 'usuario' } }) },
    './src/offlineStore': { createStore: () => ({}) }, './src/offlineManager': { createOfflineManager: () => offline }
  }
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname, '../../main.js'), 'utf8'), {
    __dirname: path.resolve(__dirname, '../..'), require: n => modules[n], process: { platform: 'win32' },
    setInterval: () => ({ unref() {} })
  })
  const event = { sender: window.webContents, senderFrame: window.webContents.mainFrame }
  return { handlers, event, window, session, count: () => [reserved, executions], breakDisk: () => { failSave = true }, breakFinish: () => { failFinish = true } }
}
module.exports = { loadAgent }
