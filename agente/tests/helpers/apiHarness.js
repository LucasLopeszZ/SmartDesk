const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')

function loadApi(fetchResponse) {
  const calls = []
  const config = { API_BASE_URL: 'https://example.test/api', sessao: { token: 'token-anterior-ficticio' } }
  const context = {
    module: { exports: {} },
    require: name => {
      if (name === './config') return config
      throw new Error('Dependencia nao simulada: ' + name)
    },
    // Nao cria temporizadores reais; registra o prazo pedido pelo cliente.
    AbortSignal: { timeout: milliseconds => ({ timeout: milliseconds }) },
    fetch: async (url, options) => {
      calls.push({ url, options })
      return fetchResponse(url, options)
    }
  }
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../../src/apiClient.js'), 'utf8'), context)
  return { ...context.module.exports, calls }
}
module.exports = { loadApi }
