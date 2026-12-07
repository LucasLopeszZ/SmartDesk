const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')

test('evento de instalação encerra o agente sem abrir janela', () => {
  let encerramentos = 0, travas = 0, inicios = 0
  const app = {
    quit: () => encerramentos++,
    requestSingleInstanceLock: () => { travas++; return true },
    whenReady: () => { inicios++; return { then() {} } },
    on() {}
  }
  const modulos = {
    electron: { app, ipcMain: { handle() {} } },
    'electron-squirrel-startup': true,
    'node:path': path,
    'node:url': require('node:url'),
    './src/systemActions': {}, './src/apiClient': {},
    './src/config': {}, './src/offlineStore': {}, './src/offlineManager': {}
  }
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'main.js'), 'utf8'), {
    __dirname: path.join(__dirname, '..'),
    require: nome => modulos[nome],
    process: { platform: 'win32' }
  })
  assert.equal(encerramentos, 1)
  assert.equal(travas, 0)
  assert.equal(inicios, 0)
})
