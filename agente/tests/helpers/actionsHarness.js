const fs = require('node:fs')
const vm = require('node:vm')
const path = require('node:path')
function load({ fail = false, stdout = 'consulta concluida', log = 'reparo concluido', missingLog = false } = {}) {
  const calls = [], removed = []
  const logPath = path.join('mock-smartdesk', 'resultado.txt')
  const fakeFs = { ...fs, mkdtempSync: () => 'mock-smartdesk',
    existsSync: f => f === logPath ? !missingLog : fs.existsSync(f),
    readFileSync: (f, e) => f === logPath ? log : fs.readFileSync(f, e),
    unlinkSync: f => removed.push(f), rmdirSync: f => removed.push(f) }
  function execFile(file, args, options, cb) {
    const script = Buffer.from(args.at(-1), 'base64').toString('utf16le')
    const inner = script.match(/'-EncodedCommand','([A-Za-z0-9+/=]+)'/)
    calls.push({ file, script, options, elevated: inner ? Buffer.from(inner[1], 'base64').toString('utf16le') : null })
    cb(fail ? (fail instanceof Error ? fail : new Error('negado')) : null, stdout, '')
  }
  execFile[require('node:util').promisify.custom] = (file, args, options) => new Promise((resolve, reject) => {
    execFile(file, args, options, (error, stdout, stderr) => error ? reject(error) : resolve({ stdout, stderr }))
  })
  const dirname = path.resolve(__dirname, '../../src')
  const context = { module: { exports: {} }, Buffer, __dirname: dirname,
    require: name => name === 'node:child_process' ? { execFile } : name === 'node:fs' ? fakeFs : require(name) }
  vm.runInNewContext(fs.readFileSync(path.join(dirname, 'systemActions.js'), 'utf8'), context)
  return { run: context.module.exports.executarAcao, actions: context.module.exports.ACOES_IMPLEMENTADAS, calls, removed }
}
module.exports = { load }
