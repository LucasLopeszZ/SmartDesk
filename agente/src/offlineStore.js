const fs = require('node:fs')
const path = require('node:path')

// The whole document is encrypted with Windows DPAPI through Electron safeStorage.
function createStore(file, encryption) {
  if (!encryption.isEncryptionAvailable() || encryption.getSelectedStorageBackend?.() === 'basic_text') throw new Error('Protecao local indisponivel. O modo offline requer armazenamento seguro do Windows.')
  let state = { version: 1, profiles: {}, records: [] }
  if (fs.existsSync(file)) {
    try {
      state = JSON.parse(encryption.decryptString(fs.readFileSync(file)))
      if (state.version !== 1 || !Array.isArray(state.records) || !state.profiles) throw new Error()
    } catch { throw new Error('Nao foi possivel ler os dados offline. Preserve o arquivo para recuperacao; ele nao sera sobrescrito.') }
  }
  return {
    read: () => structuredClone(state),
    update(change) {
      const next = structuredClone(state)
      change(next)
      fs.mkdirSync(path.dirname(file), { recursive: true })
      const encrypted = encryption.encryptString(JSON.stringify(next))
      const temporary = file + '.tmp'
      const fd = fs.openSync(temporary, 'w', 0o600)
      try { fs.writeFileSync(fd, encrypted); fs.fsyncSync(fd) } finally { fs.closeSync(fd) }
      fs.renameSync(temporary, file)
      state = next
    }
  }
}
module.exports = { createStore }

