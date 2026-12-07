const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')

function painel(confirmar = true) {
  const chamadas = [], avisos = [], confirmacoes = []
  const button = { disabled: false, textContent: 'Excluir', dataset: { excluirId: '2' }, addEventListener(_, fn) { this.click = fn } }
  const usuario = { id: 2, nome: '<script>Teste</script>', email: 'teste@example.com', papel: 'usuario' }
  const tbody = { innerHTML: '', querySelectorAll: selector => selector === '[data-excluir-id]' ? [button] : [] }
  const contexto = {
    sessionStorage: { getItem: chave => chave === 'smartdesk_token' ? 'token' : JSON.stringify({ id: 1, nome: 'Técnico' }) },
    window: { confirm: texto => { confirmacoes.push(texto); return confirmar }, location: {} },
    document: { getElementById: id => id === 'tabela-usuarios' ? tbody : { textContent: '' } },
    toast: texto => avisos.push(texto)
  }
  vm.createContext(contexto)
  vm.runInContext(fs.readFileSync('shared/api.js', 'utf8'), contexto)
  contexto.api = async (url, options) => {
    chamadas.push({ url, method: options?.method || 'GET' })
    return options?.method === 'DELETE' ? {} : [{ id: 1, nome: 'Técnico', papel: 'tecnico' }, usuario]
  }
  const codigo = fs.readFileSync('tecnico/app.js', 'utf8')
  vm.runInContext(codigo.slice(0, codigo.lastIndexOf("mostrarPagina('maquinas'")), contexto)
  contexto.solicitarSenhaExclusao = async () => 'senha-de-teste'
  return { contexto, chamadas, avisos, confirmacoes, usuario, button, tbody }
}

test('contas: protege a própria conta, escapa nomes e conecta o botão de exclusão', async () => {
  const p = painel()
  await p.contexto.carregarUsuarios()
  assert.match(p.tbody.innerHTML, /Sua conta/)
  assert.doesNotMatch(p.tbody.innerHTML, /data-excluir-id="1"/)
  assert.doesNotMatch(p.tbody.innerHTML, /<script>/)
  assert.match(p.tbody.innerHTML, /&lt;script&gt;/)
  await p.button.click()
  assert.deepEqual(p.chamadas.map(c => c.method), ['GET', 'DELETE', 'GET'])
  assert.equal(p.chamadas[1].url, '/auth/usuarios/2')
  assert.match(p.confirmacoes[0], /teste@example.com/)
  assert.match(p.confirmacoes[0], /permanente/)
  assert.match(p.confirmacoes[0], /mensagens/)
  assert.match(p.confirmacoes[0], /pendentes no computador do agente não são apagados/)
})

test('contas: cancelar a confirmação não envia exclusão', async () => {
  const p = painel(false)
  await p.contexto.excluirConta(p.usuario, p.button)
  assert.equal(p.chamadas.length, 0)
  assert.equal(p.button.disabled, false)
})

test('contas protegidas não enviam solicitação de exclusão', async () => {
  const p = painel()
  await p.contexto.excluirConta({ id: 3, nome: 'Protegida', email: 'Usuario@SmartDesk.com' }, p.button)
  assert.equal(p.chamadas.length, 0)
})

test('edição envia dados e confirmação para uma conta comum', async () => {
  const p = painel()
  const nodes = {}
  for (const id of ['nome', 'email', 'maquina', 'nova-senha', 'confirmacao', 'email-aviso', 'erro']) {
    nodes['editar-' + id] = { value: '', textContent: '', focus() {} }
  }
  const form = { reset() {} }
  const dialogo = { showModal() { this.open = true }, close() { this.open = false; this.onclose() } }
  nodes['editar-conta'] = dialogo
  nodes['form-editar-conta'] = form
  nodes['salvar-edicao'] = { disabled: false }
  nodes['cancelar-edicao'] = {}
  p.contexto.document.getElementById = id => nodes[id] || null
  const envios = []
  p.contexto.api = async (url, options) => { envios.push({ url, options }); return {} }
  p.contexto.editarConta({ id: 3, nome: 'Teste', email: 'teste@example.com', maquina: 'PC' })
  assert.equal(nodes['editar-email'].readOnly, false)
  nodes['editar-nome'].value = 'Outro nome'
  nodes['editar-confirmacao'].value = 'senha-tecnico'
  await form.onsubmit({ preventDefault() {} })
  assert.equal(envios[0].url, '/auth/usuarios/3')
  assert.equal(envios[0].options.method, 'PATCH')
  assert.equal(envios[0].options.body.nome, 'Outro nome')
  assert.equal(envios[0].options.body.senha_confirmacao, 'senha-tecnico')
  assert.equal(dialogo.open, false)
})

test('contas padrão não mostram edição e não abrem o formulário', async () => {
  const p = painel()
  p.contexto.api = async () => [
    { id: 3, nome: 'Usuário', email: 'Usuario@SmartDesk.com', papel: 'usuario' },
    { id: 4, nome: 'Técnico', email: 'tecnico@smartdesk.com', papel: 'tecnico' }
  ]
  await p.contexto.carregarUsuarios()
  assert.doesNotMatch(p.tbody.innerHTML, /data-editar-id=/)
  assert.match(p.tbody.innerHTML, /Conta protegida/)
  p.contexto.editarConta({ id: 3, email: 'usuario@smartdesk.com' })
})

test('contas: cancelar a senha não envia exclusão', async () => {
  const p = painel()
  p.contexto.solicitarSenhaExclusao = async () => null
  await p.contexto.excluirConta(p.usuario, p.button)
  assert.equal(p.chamadas.length, 0)
  assert.equal(p.button.disabled, false)
})

test('contas: erro da API mantém conta e permite tentar novamente', async () => {
  const p = painel()
  p.contexto.api = async () => { throw new Error('Erro de conexão') }
  await p.contexto.excluirConta(p.usuario, p.button)
  assert.equal(p.button.disabled, false)
  assert.match(p.avisos[0], /Erro de conexão/)
})

test('contas: cliques repetidos durante a exclusão enviam apenas uma solicitação', async () => {
  const p = painel()
  let concluir, envios = 0
  p.contexto.api = async (_, options) => {
    if (options?.method === 'DELETE') {
      envios++
      await new Promise(resolve => { concluir = resolve })
    }
    return []
  }
  const pendente = p.contexto.excluirConta(p.usuario, p.button)
  await p.contexto.excluirConta(p.usuario, p.button)
  assert.equal(envios, 1)
  concluir()
  await pendente
})

test('contas: falha ao atualizar lista não informa que a exclusão falhou', async () => {
  const p = painel()
  p.contexto.api = async (_, options) => {
    if (options?.method === 'DELETE') return {}
    throw new Error('Sem conexão')
  }
  await p.contexto.excluirConta(p.usuario, p.button)
  assert.match(p.avisos[0], /sucesso/)
  assert.match(p.avisos[1], /Conta excluída, mas/)
  assert.equal(p.button.disabled, true)
})
