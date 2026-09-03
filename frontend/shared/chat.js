// ============================================================
// Chat. Diferente da primeira versão, aqui não existe mais uma
// "bolha" própria — quem abre/fecha é o item "🎧 CONTATO COM
// SUPORTE" da sidebar (para casar com o visual original do app).
// Basta chamar iniciarChat() uma vez e depois toggleChat() para
// abrir/fechar.
// ============================================================

let socketChat = null
let conversaAtual = null
let mensagensNaoLidas = 0
let listaMensagens = null

function criarLauncherChat() {
  if (document.getElementById('chat-launcher')) return

  const launcher = document.createElement('button')
  launcher.id = 'chat-launcher'
  launcher.type = 'button'
  launcher.setAttribute('aria-label', 'Abrir mensagens')
  launcher.innerHTML = '<span aria-hidden="true">✉</span><b id="chat-nao-lidas"></b>'
  launcher.addEventListener('click', toggleChat)
  document.body.appendChild(launcher)
}

function atualizarNotificacoes() {
  const badge = document.getElementById('chat-nao-lidas')
  const launcher = document.getElementById('chat-launcher')
  if (!badge || !launcher) return

  badge.textContent = mensagensNaoLidas > 99 ? '99+' : mensagensNaoLidas || ''
  badge.hidden = mensagensNaoLidas === 0
  launcher.classList.toggle('tem-notificacao', mensagensNaoLidas > 0)
}

function desenharMensagem(msg) {
  if (!listaMensagens) return
  const bolha = document.createElement('div')
  bolha.className = `msg ${msg.remetente_id === Sessao.usuario().id ? 'msg-minha' : 'msg-outro'}`
  bolha.textContent = msg.texto
  listaMensagens.appendChild(bolha)
  listaMensagens.scrollTop = listaMensagens.scrollHeight
}

function conectarChat() {
  if (socketChat) return

  socketChat = io('http://localhost:3000', { transports: ['websocket'] })
  socketChat.on('connect', () => socketChat.emit('entrar', { token: Sessao.token() }))
  socketChat.on('mensagem', (msg) => {
    const meuId = Sessao.usuario().id
    const dessaConversa = conversaAtual && (
      (msg.remetente_id === meuId && msg.destinatario_id === conversaAtual.id) ||
      (msg.remetente_id === conversaAtual.id && msg.destinatario_id === meuId)
    )
    if (dessaConversa) desenharMensagem(msg)

    const painelAberto = document.getElementById('chat-painel')?.classList.contains('aberto')
    if (msg.remetente_id !== meuId && !(dessaConversa && painelAberto)) {
      mensagensNaoLidas += 1
      atualizarNotificacoes()
    }
  })
}

function iniciarChat({ destinatarioId, destinatarioNome }) {
  conectarChat()
  conversaAtual = { id: destinatarioId, nome: destinatarioNome }

  let painel = document.getElementById('chat-painel')
  if (!painel) {
    painel = document.createElement('div')
    painel.id = 'chat-painel'
    painel.innerHTML = `
    <div id="chat-cabecalho">
      <span id="chat-destinatario"></span>
      <button id="chat-fechar">✕</button>
    </div>
    <div id="chat-mensagens"></div>
    <form id="chat-form">
      <input id="chat-input" placeholder="Digite uma mensagem..." autocomplete="off">
      <button type="submit">➤</button>
    </form>
    `
    document.body.appendChild(painel)

    document.getElementById('chat-fechar').addEventListener('click', () => {
      painel.classList.remove('aberto')
    })

    document.getElementById('chat-form').addEventListener('submit', (evento) => {
      evento.preventDefault()
      const input = document.getElementById('chat-input')
      const texto = input.value.trim()
      if (!texto || !conversaAtual) return
      socketChat.emit('mensagem', {
        remetente_id: Sessao.usuario().id,
        destinatario_id: conversaAtual.id,
        texto
      })
      input.value = ''
    })
  }

  document.getElementById('chat-destinatario').textContent = destinatarioNome
  listaMensagens = document.getElementById('chat-mensagens')
  listaMensagens.innerHTML = ''
  api(`/chat/historico/${destinatarioId}`).then((mensagens) => {
    if (!conversaAtual || conversaAtual.id !== destinatarioId) return
    mensagens.forEach(desenharMensagem)
  }).catch(() => {})
}

function toggleChat() {
  const painel = document.getElementById('chat-painel')
  if (!painel) return
  painel.classList.toggle('aberto')
  if (painel.classList.contains('aberto')) {
    mensagensNaoLidas = 0
    atualizarNotificacoes()
    document.getElementById('chat-input')?.focus()
  }
}

criarLauncherChat()
conectarChat()
atualizarNotificacoes()