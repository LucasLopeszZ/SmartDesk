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
let chatAutenticado = false
let envioPendente = null
let versaoHistorico = 0
const mensagensExibidas = new Set()

function avisoChat(texto) {
  const status = document.getElementById('chat-status')
  if (status) status.textContent = texto
}

function concluirEnvio(pendente, resposta) {
  if (envioPendente !== pendente) return
  clearTimeout(pendente.timer)
  envioPendente = null
  pendente.input.readOnly = false
  pendente.button.disabled = false
  if (resposta?.ok === true && resposta.mensagem?.destinatario_id === pendente.destinatario &&
      resposta.mensagem?.texto === pendente.texto) {
    if (pendente.input.value === pendente.original) pendente.input.value = ''
    desenharMensagem(resposta.mensagem)
    avisoChat('Mensagem salva e enviada.')
  } else {
    avisoChat(resposta?.erro || 'Envio sem confirmacao. Consulte o historico antes de reenviar; seu texto foi preservado.')
  }
}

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
  if (!listaMensagens || mensagensExibidas.has(msg.id)) return
  mensagensExibidas.add(msg.id)
  const bolha = document.createElement('div')
  bolha.className = `msg ${msg.remetente_id === Sessao.usuario().id ? 'msg-minha' : 'msg-outro'}`
  bolha.textContent = msg.texto
  listaMensagens.appendChild(bolha)
  listaMensagens.scrollTop = listaMensagens.scrollHeight
}

function conectarChat() {
  if (socketChat) return

  socketChat = io({ transports: ['websocket', 'polling'] })
  socketChat.on('connect', () => {
    chatAutenticado = false
    socketChat.emit('entrar', { token: Sessao.token() })
  })
  socketChat.on('entrou', () => { chatAutenticado = true })
  socketChat.on('erro', (erro) => avisoChat(erro?.mensagem || 'Erro no chat.'))
  socketChat.on('connect_error', () => avisoChat('Nao foi possivel conectar ao chat. Seu texto foi preservado.'))
  socketChat.on('disconnect', () => {
    chatAutenticado = false
    if (envioPendente) concluirEnvio(envioPendente, null)
    else avisoChat('Chat desconectado. Aguarde a reconexao ou entre novamente se a sessao expirou.')
  })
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

function criarPainelChat() {
  let painel = document.getElementById('chat-painel')
  if (painel) return painel

  painel = document.createElement('div')
  painel.id = 'chat-painel'
  painel.innerHTML = `
  <div id="chat-cabecalho">
    <span id="chat-destinatario">Suporte</span>
    <button id="chat-fechar">✕</button>
  </div>
  <div id="chat-mensagens"></div>
  <form id="chat-form">
    <input id="chat-input" placeholder="Digite uma mensagem..." autocomplete="off" maxlength="4000">
    <button id="chat-enviar" type="submit">➤</button>
  </form>
  <p id="chat-status" role="status" aria-live="polite"></p>
  `
  document.body.appendChild(painel)

  document.getElementById('chat-fechar').addEventListener('click', () => {
    painel.classList.remove('aberto')
  })

  document.getElementById('chat-form').addEventListener('submit', (evento) => {
    evento.preventDefault()
    const input = document.getElementById('chat-input')
    const texto = input.value.trim()
    if (!texto || !conversaAtual || envioPendente) return
    if ([...texto].length > 4000) { avisoChat('Use no maximo 4000 caracteres. Seu texto foi preservado.'); return }
    if (!socketChat) conectarChat()
    if (!socketChat.connected || !chatAutenticado) { avisoChat('Aguarde a conexao autenticada do chat. Seu texto foi preservado.'); return }
    const button = document.getElementById('chat-enviar')
    const pendente = { input, button, original: input.value, texto, destinatario: conversaAtual.id }
    envioPendente = pendente
    input.readOnly = true
    button.disabled = true
    avisoChat('Enviando...')
    pendente.timer = setTimeout(() => concluirEnvio(pendente, null), 15000)
    try { socketChat.emit('mensagem', {
      destinatario_id: conversaAtual.id,
      texto
    }, resposta => concluirEnvio(pendente, resposta)) }
    catch { concluirEnvio(pendente, null) }
  })

  return painel
}

function iniciarChat({ destinatarioId, destinatarioNome }) {
  if (envioPendente) { avisoChat('Aguarde a confirmacao da mensagem antes de trocar de conversa.'); return }
  conectarChat()
  conversaAtual = { id: destinatarioId, nome: destinatarioNome }

  const painel = criarPainelChat()
  document.getElementById('chat-destinatario').textContent = destinatarioNome
  listaMensagens = document.getElementById('chat-mensagens')
  listaMensagens.innerHTML = ''
  mensagensExibidas.clear()
  const versao = ++versaoHistorico
  api(`/chat/historico/${destinatarioId}`).then((mensagens) => {
    if (versao !== versaoHistorico || !conversaAtual || conversaAtual.id !== destinatarioId) return
    mensagens.forEach(desenharMensagem)
  }).catch(() => {})
}

function toggleChat() {
  const painel = criarPainelChat()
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
