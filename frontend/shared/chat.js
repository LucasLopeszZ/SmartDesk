// ============================================================
// Chat. Diferente da primeira versão, aqui não existe mais uma
// "bolha" própria — quem abre/fecha é o item "🎧 CONTATO COM
// SUPORTE" da sidebar (para casar com o visual original do app).
// Basta chamar iniciarChat() uma vez e depois toggleChat() para
// abrir/fechar.
// ============================================================

let socketChat = null

function iniciarChat({ destinatarioId, destinatarioNome }) {
  const meuId = Sessao.usuario().id

  // se já existe um chat aberto com outra pessoa, remove antes de recriar
  const antigo = document.getElementById('chat-painel')
  if (antigo) antigo.remove()
  if (socketChat) socketChat.disconnect()

  socketChat = io('http://localhost:3000', { transports: ['websocket'] })

  const painel = document.createElement('div')
  painel.id = 'chat-painel'
  painel.innerHTML = `
    <div id="chat-cabecalho">
      <span>${destinatarioNome}</span>
      <button id="chat-fechar">✕</button>
    </div>
    <div id="chat-mensagens"></div>
    <form id="chat-form">
      <input id="chat-input" placeholder="Digite uma mensagem..." autocomplete="off">
      <button type="submit">➤</button>
    </form>
  `
  document.body.appendChild(painel)

  const listaMensagens = document.getElementById('chat-mensagens')

  document.getElementById('chat-fechar').addEventListener('click', () => {
    painel.classList.remove('aberto')
  })

  function desenharMensagem(msg) {
    const bolha = document.createElement('div')
    bolha.className = `msg ${msg.remetente_id === meuId ? 'msg-minha' : 'msg-outro'}`
    bolha.textContent = msg.texto
    listaMensagens.appendChild(bolha)
    listaMensagens.scrollTop = listaMensagens.scrollHeight
  }

  api(`/chat/historico/${destinatarioId}`).then((mensagens) => {
    mensagens.forEach(desenharMensagem)
  }).catch(() => {})

  socketChat.on('connect', () => socketChat.emit('entrar', { token: Sessao.token() }))
  socketChat.on('mensagem', (msg) => {
    const dessaConversa =
      (msg.remetente_id === meuId && msg.destinatario_id === destinatarioId) ||
      (msg.remetente_id === destinatarioId && msg.destinatario_id === meuId)
    if (dessaConversa) desenharMensagem(msg)
  })

  document.getElementById('chat-form').addEventListener('submit', (evento) => {
    evento.preventDefault()
    const input = document.getElementById('chat-input')
    const texto = input.value.trim()
    if (!texto) return
    socketChat.emit('mensagem', { remetente_id: meuId, destinatario_id: destinatarioId, texto })
    input.value = ''
  })
}

function toggleChat() {
  const painel = document.getElementById('chat-painel')
  if (painel) painel.classList.toggle('aberto')
}