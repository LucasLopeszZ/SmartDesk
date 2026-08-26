const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')

function carregarApi(sessionStorage = {}, fetch = () => {}) {
  const contexto = {
    sessionStorage: {
      setItem: (chave, valor) => { sessionStorage[chave] = valor },
      getItem: (chave) => sessionStorage[chave] ?? null,
      removeItem: (chave) => { delete sessionStorage[chave] }
    },
    fetch,
    window: { location: { href: '' } }
  }
  vm.createContext(contexto)
  vm.runInContext(`${fs.readFileSync('shared/api.js', 'utf8')}
    globalThis.__api = api; globalThis.__sessao = Sessao`, contexto)
  return { api: contexto.__api, Sessao: contexto.__sessao, storage: sessionStorage, window: contexto.window }
}

test('Sessao salva, lê e limpa credenciais', () => {
  const { Sessao, storage } = carregarApi()
  const usuario = { id: 1, papel: 'usuario' }

  Sessao.salvar('token', usuario)

  assert.equal(Sessao.token(), 'token')
  assert.equal(JSON.stringify(Sessao.usuario()), JSON.stringify(usuario))
  assert.equal(Sessao.estaLogado(), true)
  Sessao.limpar()
  assert.equal(Sessao.estaLogado(), false)
  assert.deepEqual(storage, {})
})

test('api envia JSON e token e retorna resposta', async () => {
  let chamada
  const { api } = carregarApi({ smartdesk_token: 'token' }, async (url, opcoes) => {
    chamada = { url, opcoes }
    return { ok: true, status: 200, json: async () => ({ ok: true }) }
  })

  const resultado = await api('/chamados', { method: 'POST', body: { titulo: 'Teste' } })

  assert.deepEqual(resultado, { ok: true })
  assert.equal(chamada.url, 'http://localhost:3000/api/chamados')
  assert.equal(chamada.opcoes.headers.Authorization, 'Bearer token')
  assert.equal(chamada.opcoes.body, '{"titulo":"Teste"}')
})

test('api redireciona e lança erro quando a sessão expira', async () => {
  const { api, Sessao, window } = carregarApi({ smartdesk_token: 'token' }, async () => ({
    ok: false, status: 401, json: async () => ({})
  }))

  await assert.rejects(() => api('/privado'), { message: 'Sessão expirada' })
  assert.equal(Sessao.token(), null)
  assert.equal(window.location.href, '/login.html')
})