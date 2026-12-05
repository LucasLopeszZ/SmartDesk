const test = require('node:test')
const assert = require('node:assert/strict')
const vm = require('node:vm')
const fs = require('node:fs')
const path = require('node:path')

function setup(overrides = {}) {
  const nodes = {}, events = {}, calls = [], timers = new Map()
  let timerId = 0
  function node() { return { value: '', textContent: '', innerHTML: '', children: [], events: {},
    classList: { add() {}, remove() {}, toggle() {}, contains: () => true },
    setAttribute() {}, appendChild(n) { this.children.push(n) },
    addEventListener(name, fn) { this.events[name] = fn }, focus() {} } }
  for (const id of ['chat-launcher','chat-nao-lidas','chat-input','chat-enviar','chat-status','chat-form','chat-fechar','chat-mensagens','chat-destinatario']) nodes[id] = node()
  const socket = { connected: true, on: (name, fn) => { events[name] = fn }, emit: (...args) => calls.push(args) }
  const context = { document: { getElementById: id => nodes[id] || null, createElement: node,
    body: { appendChild: n => { nodes[n.id] = n } } },
    Sessao: { usuario: () => ({ id: 1 }), token: () => 'token' }, io: () => socket, api: async () => [],
    setTimeout(fn) { timers.set(++timerId, fn); return timerId }, clearTimeout: id => timers.delete(id), ...overrides }
  vm.createContext(context)
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../shared/chat.js'), 'utf8'), context)
  context.iniciarChat({ destinatarioId: 2, destinatarioNome: 'Suporte' })
  if (events.connect) { events.connect(); events.entrou() }
  function submit(text) { nodes['chat-input'].value = text; nodes['chat-form'].events.submit({ preventDefault() {} }) }
  return { nodes, events, calls, socket, context, submit, timers,
    ack: result => calls.findLast(c => c[0] === 'mensagem')[2](result) }
}
test('texto so e apagado apos confirmacao de persistencia', () => {
  const a = setup(); a.submit('  ajuda  ')
  assert.equal(a.nodes['chat-input'].value, '  ajuda  ')
  assert.equal(a.nodes['chat-enviar'].disabled, true)
  a.ack({ ok: true, mensagem: { id: 10, remetente_id: 1, destinatario_id: 2, texto: 'ajuda' } })
  assert.equal(a.nodes['chat-input'].value, '')
  assert.equal(a.nodes['chat-enviar'].disabled, false)
})

test('reconexão carrega mensagens perdidas durante a queda', async () => {
  const a = setup()
  let calls = 0
  a.context.api = async () => { calls++; return [{ id: 20, remetente_id: 2, destinatario_id: 1, texto: 'resposta' }] }
  a.events.disconnect(); a.events.connect(); a.events.entrou()
  await new Promise(resolve => setImmediate(resolve))
  assert.equal(calls, 1)
  assert.equal(a.nodes['chat-mensagens'].children.at(-1).textContent, 'resposta')
})

test('falha no histórico aparece no painel', async () => {
  const a = setup()
  a.context.api = async () => { throw new Error('Servidor indisponível') }
  await a.context.carregarHistoricoChat()
  assert.match(a.nodes['chat-status'].textContent, /Não foi possível carregar/)
})

test('chat envia via HTTP quando biblioteca Socket.IO não carregou', async () => {
  const requests = []
  const a = setup({ io: undefined, api: async (url, options) => {
    if (options) { requests.push({url, options}); return { ok: true, mensagem: { id: 1, destinatario_id: 2, remetente_id: 1, texto: 'ajuda' } } }
    return []
  } })
  a.submit('ajuda')
  await new Promise(resolve => setImmediate(resolve))
  assert.equal(requests[0].url, '/chat/mensagens')
  assert.equal(a.nodes['chat-input'].value, '')
})

test('troca de contato preserva rascunhos separados', () => {
  const a = setup()
  a.nodes['chat-input'].value = 'rascunho A'
  a.context.iniciarChat({destinatarioId: 3, destinatarioNome: 'Outro'})
  assert.equal(a.nodes['chat-input'].value, '')
  a.nodes['chat-input'].value = 'rascunho B'
  a.context.iniciarChat({destinatarioId: 2, destinatarioNome: 'Suporte'})
  assert.equal(a.nodes['chat-input'].value, 'rascunho A')
})
test('rejeicao e timeout preservam rascunho e exibem aviso', () => {
  const a = setup(); a.submit('ajuda')
  a.ack({ ok: false, erro: 'Mensagem rejeitada' })
  assert.equal(a.nodes['chat-input'].value, 'ajuda')
  assert.match(a.nodes['chat-status'].textContent, /rejeitada/)
  a.submit('ajuda'); [...a.timers.values()][0]()
  assert.equal(a.nodes['chat-input'].value, 'ajuda')
  assert.match(a.nodes['chat-status'].textContent, /historico antes/)
})
test('mensagem longa ou chat desconectado nao entra na fila Socket.IO', () => {
  const a = setup(); a.submit('x'.repeat(4001))
  assert.equal(a.calls.filter(c => c[0] === 'mensagem').length, 0)
  a.socket.connected = false; a.submit('ajuda')
  assert.equal(a.calls.filter(c => c[0] === 'mensagem').length, 0)
  assert.equal(a.nodes['chat-input'].value, 'ajuda')
})
test('conexao precisa autenticar antes do envio', () => {
  const a = setup(); a.events.connect(); a.submit('ajuda')
  assert.equal(a.calls.filter(c => c[0] === 'mensagem').length, 0)
})
test('desconexao encerra espera e mantem texto; ack atrasado nao apaga', () => {
  const a = setup(); a.submit('ajuda'); a.events.disconnect()
  assert.equal(a.nodes['chat-input'].readOnly, false)
  a.ack({ ok: true, mensagem: { id: 10, destinatario_id: 2, texto: 'ajuda' } })
  assert.equal(a.nodes['chat-input'].value, 'ajuda')
})
test('eco Socket.IO e confirmacao desenham a mesma mensagem apenas uma vez', () => {
  const a = setup(); a.submit('ajuda')
  const msg = { id: 10, remetente_id: 1, destinatario_id: 2, texto: 'ajuda' }
  a.events.mensagem(msg); a.ack({ ok: true, mensagem: msg })
  assert.equal(a.nodes['chat-mensagens'].children.length, 1)
})
test('duplo envio e troca de conversa bloqueados enquanto aguarda confirmacao', () => {
  const a = setup(); a.submit('ajuda'); a.submit('ajuda')
  a.context.iniciarChat({ destinatarioId: 3, destinatarioNome: 'Outro' })
  assert.equal(a.calls.filter(c => c[0] === 'mensagem').length, 1)
  assert.equal(a.nodes['chat-destinatario'].textContent, 'Suporte')
})
