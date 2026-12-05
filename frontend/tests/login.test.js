const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')

// Função auxiliar para simular o ambiente do navegador para o script de login
function carregarLoginContexto(fetchMock, valores = {}) {
  const sessionStorage = {}
  const window = { location: { href: '' } }
  const document = {
    getElementById: (id) => {
      if (id === 'email') return { value: valores.email ?? 'teste@smartdesk.com' }
      if (id === 'senha') return { value: valores.senha ?? '123456' }
      if (id === 'mensagem-erro') return { textContent: '' }
      if (id === 'form-login') return {
        addEventListener: (evento, callback) => {
          if (evento === 'submit') window.__submitCallback = callback
        }
      }
      return null
    }
  }

  const contexto = {
    sessionStorage: {
      setItem: (k, v) => { sessionStorage[k] = v },
      getItem: (k) => sessionStorage[k] ?? null
    },
    fetch: fetchMock,
    window,
    document,
    console: { error: () => {} }
  }

  vm.createContext(contexto)
  // Carrega a api.js primeiro para disponibilizar o objeto Sessao e a função api
  vm.runInContext(fs.readFileSync('shared/api.js', 'utf8'), contexto)
  // Carrega o login.js
  vm.runInContext(fs.readFileSync('login.js', 'utf8'), contexto)

  return { window, sessionStorage }
}

test('Unidade: login direciona técnico para a pasta tecnico/index.html', async () => {
  const fetchMock = async () => ({
    ok: true,
    status: 200,
    json: async () => ({
      access_token: 'token_tecnico_123',
      usuario: { id: 1, nome: 'Técnico Chefe', papel: 'tecnico' }
    })
  })

  const { window, sessionStorage } = carregarLoginContexto(fetchMock)
  
  // Dispara o evento de submit do formulário simulado
  await window.__submitCallback({ preventDefault: () => {} })

  assert.equal(sessionStorage['smartdesk_token'], 'token_tecnico_123')
  assert.equal(window.location.href, 'tecnico/index.html')
})

test('Unidade: login com campos contendo apenas espaços não envia requisição', async () => {
  let chamadas = 0
  const { window, sessionStorage } = carregarLoginContexto(async () => {
    chamadas++
    throw new Error('Não deve chamar a API')
  }, { email: '   ', senha: '   ' })

  await window.__submitCallback({ preventDefault: () => {} })

  assert.equal(chamadas, 0)
  assert.equal(sessionStorage.smartdesk_token, undefined)
})

test('Unidade: login direciona usuário comum para a pasta usuario/index.html', async () => {
  const fetchMock = async () => ({
    ok: true,
    status: 200,
    json: async () => ({
      access_token: 'token_usuario_456',
      usuario: { id: 2, nome: 'Cliente Comum', papel: 'usuario' }
    })
  })

  const { window, sessionStorage } = carregarLoginContexto(fetchMock)
  
  await window.__submitCallback({ preventDefault: () => {} })

  assert.equal(sessionStorage['smartdesk_token'], 'token_usuario_456')
  assert.equal(window.location.href, 'usuario/index.html')
})
