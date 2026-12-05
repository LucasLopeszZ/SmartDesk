const test = require('node:test')
const assert = require('node:assert/strict')
const vm = require('node:vm')
const fs = require('node:fs')
const path = require('node:path')

function setup() {
  const nodes = {}
  const element = () => ({ value: '', textContent: '', children: [], events: {},
    classList: { contains: () => true }, addEventListener(name, fn) { this.events[name] = fn },
    replaceChildren() { this.children = [] }, appendChild(child) { this.children.push(child) } })
  for (const id of ['chat-contatos','chat-input','chat-enviar','chat-status','chat-mensagens','chat-form','chat-flutuante']) nodes[id] = element()
  let interval, calls = 0
  const api = { usuarioLogado: async () => ({ id: 2 }), chatContatos: async () => [{ id: 1, nome: 'Técnico' }],
    chatHistorico: async () => [{ id: 10, remetente_id: 1, texto: '<b>Olá</b>' }],
    chatEnviar: async (id, texto) => { calls++; return { ok: true, mensagem: { destinatario_id: id, texto } } } }
  const context = { document: { getElementById: id => nodes[id], createElement: element },
    window: { agente: api }, setInterval: fn => { interval = fn } }
  vm.createContext(context)
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../renderer/chat.js'), 'utf8'), context)
  return { nodes, api, context, interval: () => interval(), calls: () => calls,
    submit: () => nodes['chat-form'].events.submit({ preventDefault() {} }) }
}

test('agente abre contatos e histórico sem interpretar HTML de mensagens', async () => {
  const a = setup(); await a.context.carregarChatAgente()
  assert.equal(Number(a.nodes['chat-contatos'].value), 1)
  assert.equal(a.nodes['chat-mensagens'].children[0].textContent, '<b>Olá</b>')
})

test('agente só limpa mensagem após confirmação e impede duplo envio', async () => {
  const a = setup(); await a.context.carregarChatAgente()
  let resolve
  a.api.chatEnviar = () => new Promise(r => { resolve = r })
  a.nodes['chat-input'].value = 'ajuda'
  const pending = a.submit()
  assert.equal(a.nodes['chat-enviar'].disabled, true)
  await a.submit()
  assert.equal(a.nodes['chat-input'].value, 'ajuda')
  resolve({ ok: true, mensagem: { destinatario_id: 1, texto: 'ajuda' } })
  await pending
  assert.equal(a.nodes['chat-input'].value, '')
  assert.equal(a.nodes['chat-enviar'].disabled, false)
})

test('agente sem rede preserva texto e informa falha de envio', async () => {
  const a = setup(); await a.context.carregarChatAgente()
  a.api.chatEnviar = async () => { throw new Error('Servidor indisponível') }
  a.nodes['chat-input'].value = 'ajuda'
  await a.submit()
  assert.equal(a.nodes['chat-input'].value, 'ajuda')
  assert.match(a.nodes['chat-status'].textContent, /preservado/)
  assert.equal(a.nodes['chat-enviar'].disabled, false)
})

test('consultas lentas não se sobrepõem a cada atualização do chat', async () => {
  const a = setup(); await a.context.carregarChatAgente()
  let calls = 0, resolve
  a.api.chatHistorico = () => { calls++; return new Promise(r => { resolve = r }) }
  const pending = a.context.atualizarHistoricoChatAgente()
  a.interval(); a.interval()
  assert.equal(calls, 1)
  resolve([]); await pending
})
