const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')

test('Integração: carregar máquinas sanitiza dados contra XSS antes de renderizar na tabela', async () => {
  const tbodyMock = { innerHTML: '', querySelectorAll: () => [] }
  const nomeUsuarioMock = { textContent: '' }
  const sessionStorageMock = {
    store: {},
    getItem(k) { return this.store[k] ?? null },
    setItem(k, v) { this.store[k] = String(v) },
    removeItem(k) { delete this.store[k] }
  }

  const contexto = {
    sessionStorage: sessionStorageMock,
    window: { location: { href: '' } },
    document: {
      getElementById: (id) => {
        if (id === 'tabela-maquinas') return tbodyMock
        if (id === 'nome-usuario') return nomeUsuarioMock
        return null
      }
    }
  }

  vm.createContext(contexto)

  // Carrega a API real para usar Sessao e escapeHtml no contexto do teste.
  vm.runInContext(fs.readFileSync('shared/api.js', 'utf8'), contexto)

  sessionStorageMock.setItem('smartdesk_token', 'token_falso')
  sessionStorageMock.setItem('smartdesk_usuario', JSON.stringify({ id: 1, nome: 'Técnico' }))
  // Evita fetch real e fornece uma resposta controlada para o painel.
  contexto.api = async () => [{
    usuario_id: 1,
    nome: '<script>alert("hack")</script>João',
    maquina: 'PC-ADMIN',
    chamados_abertos: 2,
    ultimo_procedimento: null
  }]

  // Ignora a chamada inicial de navegação feita ao fim do arquivo.
  const appCodigo = fs.readFileSync('tecnico/app.js', 'utf8')
  vm.runInContext(appCodigo.slice(0, appCodigo.lastIndexOf("mostrarPagina('maquinas'")), contexto)

  // Executa a função de integração que busca da API e injeta no DOM
  await contexto.carregarMaquinas()

  // Verifica se o script malicioso foi totalmente neutralizado (escapado)
  assert.ok(!tbodyMock.innerHTML.includes('<script>'))
  assert.ok(tbodyMock.innerHTML.includes('&lt;script&gt;alert(&quot;hack&quot;)&lt;/script&gt;João'))
})