const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')

function carregarSessao(inicial = {}, falhar = false) {
  const storage = { ...inicial }
  const requisicoes = [], alertas = []
  const location = { href: '', replace(destino) { this.href = destino } }
  const context = {
    sessionStorage: {
      getItem: chave => storage[chave] ?? null,
      setItem: (chave, valor) => { storage[chave] = valor },
      removeItem: chave => { delete storage[chave] }
    },
    window: { location, alert: mensagem => alertas.push(mensagem) },
    AbortSignal,
    fetch: async (...args) => { requisicoes.push(args); if (falhar) throw new Error('offline'); return { ok: true } }
  }
  vm.createContext(context)
  vm.runInContext(`${fs.readFileSync('shared/api.js', 'utf8')}\nglobalThis.__sessao = Sessao`, context)
  return { Sessao: context.__sessao, storage, location, requisicoes, alertas }
}

test('logout remove a sessão e substitui a página protegida no histórico', async () => {
  const { Sessao, storage, location, requisicoes } = carregarSessao({
    smartdesk_token: 'token', smartdesk_usuario: JSON.stringify({ id: 1, nome: 'Técnico' })
  })
  await Sessao.encerrar()
  assert.deepEqual(storage, {})
  assert.equal(location.href, '/login.html')
  assert.equal(requisicoes[0][0], '/api/auth/logout')
  assert.equal(requisicoes[0][1].headers.Authorization, 'Bearer token')
})

test('logout offline limpa a sessão e alerta que a revogação não foi confirmada', async () => {
  const { Sessao, storage, location, alertas } = carregarSessao({ smartdesk_token: 'token' }, true)
  await Sessao.encerrar()
  assert.deepEqual(storage, {})
  assert.equal(location.href, '/login.html')
  assert.match(alertas[0], /não foi possível confirmar/)
})

test('sessão corrompida é descartada antes de abrir área protegida', () => {
  const { Sessao, storage } = carregarSessao({ smartdesk_token: 'token', smartdesk_usuario: '{inválido' })
  assert.equal(Sessao.estaLogado(), false)
  assert.deepEqual(storage, {})
})

test('as duas telas protegidas usam encerramento e proteção ao restaurar a página', () => {
  for (const arquivo of ['usuario/index.html', 'tecnico/index.html']) {
    assert.match(fs.readFileSync(arquivo, 'utf8'), /Sessao\.encerrar\(\)/)
  }
  for (const arquivo of ['usuario/app.js', 'tecnico/app.js']) {
    const codigo = fs.readFileSync(arquivo, 'utf8')
    assert.match(codigo, /addEventListener\?\.\('pageshow', protegerPagina\)/)
    assert.match(codigo, /Sessao\.irParaLogin\(\)/)
  }
})
