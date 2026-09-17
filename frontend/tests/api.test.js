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
  assert.equal(chamada.url, '/api/chamados')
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


test('escapeHtml neutraliza tags, atributos e aspas', () => {
  const context = { window: {}, sessionStorage: {} }
  vm.createContext(context)
  vm.runInContext(fs.readFileSync('shared/api.js', 'utf8'), context)
  assert.equal(context.escapeHtml(`<img src=x onerror="alert('x')">&`), '&lt;img src=x onerror=&quot;alert(&#39;x&#39;)&quot;&gt;&amp;')
})

test('chat usa fallback de polling no socket.io do cliente', () => {
  const codigo = fs.readFileSync('shared/chat.js', 'utf8')
  assert.match(codigo, /transports:\s*\[\s*'websocket'\s*,\s*'polling'\s*\]/)
})

test('painel tecnico escapa dados e conecta conversa sem codigo no atributo', async () => {
  const attack = `<img src=x onerror="alert('x')">`
  const tbody = { innerHTML: '', querySelectorAll: () => [] }
  const context = {
    Sessao: { estaLogado: () => true, usuario: () => ({ nome: 'Tecnico' }) },
    window: { location: {} },
    document: { getElementById: () => tbody },
    api: async () => [{ nome: attack, maquina: attack, usuario_id: 1, chamados_abertos: 0 }]
  }
  vm.createContext(context)
  // Carrega a funcao compartilhada sem substituir os stubs de sessao/API.
  vm.runInContext(fs.readFileSync('shared/api.js', 'utf8').split('function escapeHtml')[1].replace(/^/, 'function escapeHtml'), context)
  const source = fs.readFileSync('tecnico/app.js', 'utf8')
  vm.runInContext(source.slice(0, source.lastIndexOf("mostrarPagina('maquinas'")), context)
  await context.carregarMaquinas()
  assert.ok(!tbody.innerHTML.includes('<img'))
  assert.ok(!tbody.innerHTML.includes('onclick='))
  assert.ok(tbody.innerHTML.includes('&lt;img'))
})

test('login recusado mostra erro da API sem redirecionar como sessao expirada', async () => {
  const { api, window } = carregarApi({}, async () => ({
    ok: false, status: 401,
    json: async () => ({ erro: 'E-mail ou senha invalidos' })
  }))
  await assert.rejects(() => api('/auth/login', {
    method: 'POST', body: { email: 'teste@example.invalid', senha: 'incorreta' }
  }), { message: 'E-mail ou senha invalidos' })
  assert.equal(window.location.href, '')
})
