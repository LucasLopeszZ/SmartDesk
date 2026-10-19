const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')

test('Integração: carregar máquinas sanitiza dados contra XSS antes de renderizar na tabela', async () => {
  const tbodyMock = { innerHTML: '', querySelectorAll: () => [] }
  const contexto = {
    Sessao: { estaLogado: () => true, usuario: () => ({ id: 1, nome: 'Técnico' }) },
    window: { location: {} },
    document: { getElementById: (id) => id === 'tabela-maquinas' ? tbodyMock : null },
    // Simula a API retornando um nome com código malicioso (XSS)
    api: async () => [{
      usuario_id: 1,
      nome: '<script>alert("hack")</script>João',
      maquina: 'PC-ADMIN',
      chamados_abertos: 2,
      ultimo_procedimento: null
    }]
  }

  vm.createContext(contexto)
  // Carrega a função escapeHtml de api.js
  vm.runInContext(fs.readFileSync('shared/api.js', 'utf8'), contexto)
  // Carrega as funções do app.js do técnico
  const appCodigo = fs.readFileSync('tecnico/app.js', 'utf8')
  vm.runInContext(appCodigo.slice(0, appCodigo.lastIndexOf("mostrarPagina('maquinas'")), contexto)

  // Executa a função de integração que busca da API e injeta no DOM
  await contexto.carregarMaquinas()

  // Verifica se o script malicioso foi totalmente neutralizado (escapado)
  assert.ok(!tbodyMock.innerHTML.includes('<script>'))
  assert.ok(tbodyMock.innerHTML.includes('&lt;script&gt;alert(&quot;hack&quot;)&lt;/script&gt;João'))
})