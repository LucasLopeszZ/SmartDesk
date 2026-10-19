const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { createStore } = require('../../src/offlineStore')
const { createOfflineManager } = require('../../src/offlineManager')
const { sessao } = require('../../src/config')

function setupOffline(t, send = async () => { throw new Error('Rede indisponivel') }) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'smartdesk-apresentacao-'))
  t.after(() => {
    sessao.limpar()
    // Limpeza restrita ao diretorio temporario criado por este teste.
    if (path.dirname(dir) !== path.resolve(os.tmpdir()) || !path.basename(dir).startsWith('smartdesk-apresentacao-')) {
      throw new Error('Diretorio temporario inesperado')
    }
    fs.rmSync(dir, { recursive: true, force: true })
  })
  // Conversao reversivel para testes: NAO comprova criptografia/DPAPI.
  const encryption = {
    isEncryptionAvailable: () => true,
    encryptString: text => Buffer.from(text),
    decryptString: buffer => buffer.toString()
  }
  const file = path.join(dir, 'estado.bin')
  const store = createStore(file, encryption)
  const manager = createOfflineManager({ store, server: 'https://example.test/api', send, session: sessao })
  manager.saveLogin('token-ficticio', { id: 1 })
  return { manager, store, session: sessao, file, encryption }
}
module.exports = { setupOffline }
