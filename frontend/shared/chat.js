// ============================================================
// Chat flutuante minimizável. Uma função só, iniciarChat(), que
// cada tela chama passando pra quem as mensagens vão.
//
// Depende do socket.io-client (carregado via <script> no HTML antes
// deste arquivo) e do api.js (pra pegar o token/histórico).
// ============================================================

function iniciarChat({ destinatarioId, destinatarioNome }) {
  const meuId = Sessao.usuario().id
  const socket = io('http://localhost:3000', { transports: ['websocket'] })

  // Monta o HTML do widget uma única vez
  const container = document.createElement('div')
  container.id = 'chat-widget'
  container.innerHTML = `
    <div id="chat-painel">
      <div id="chat-cabecalho">
        <span>${destinatarioNome}</span>
        <button id="chat-fechar">✕</button>
      </div>
      <div id="chat-mensagens"></div>
      <form id="chat-form">
        <input id="chat-input" placeholder="Digite uma mensagem..." autocomplete="off">
        <button type="submit">➤</button>
      </form>
    </div>
    <button id="chat-bolha">💬</button>
  `
  document.body.appendChild(container)

  const painel = document.getElementById('chat-painel')
  const listaMensagens = document.getElementById('chat-mensagens')

  // ---- abrir / minimizar ----
  document.getElementById('chat-bolha').addEventListener('click', () => {
    painel.classList.toggle('aberto')
    if (painel.classList.contains('aberto')) listaMensagens.scrollTop = listaMensagens.scrollHeight
  })
  document.getElementById('chat-fechar').addEventListener('click', () => {
    painel.classList.remove('aberto')
  })

  // ---- desenhar uma mensagem na tela ----
  function desenharMensagem(msg) {
    const bolha = document.createElement('div')
    bolha.className = `msg ${msg.remetente_id === meuId ? 'msg-minha' : 'msg-outro'}`
    bolha.textContent = msg.texto
    listaMensagens.appendChild(bolha)
    listaMensagens.scrollTop = listaMensagens.scrollHeight
  }

  // ---- carregar histórico (mensagens de antes de abrir a página) ----
  api(`/chat/historico/${destinatarioId}`).then((mensagens) => {
    mensagens.forEach(desenharMensagem)
  }).catch(() => {})

  // ---- conexão em tempo real ----
  socket.on('connect', () => {
    socket.emit('entrar', { token: Sessao.token() })
  })
  socket.on('mensagem', (msg) => {
    // só desenha se a mensagem for desta conversa (entre mim e o destinatário atual)
    const dessaConversa =
      (msg.remetente_id === meuId && msg.destinatario_id === destinatarioId) ||
      (msg.remetente_id === destinatarioId && msg.destinatario_id === meuId)
    if (dessaConversa) desenharMensagem(msg)
  })

  // ---- enviar mensagem ----
  document.getElementById('chat-form').addEventListener('submit', (evento) => {
    evento.preventDefault()
    const input = document.getElementById('chat-input')
    const texto = input.value.trim()
    if (!texto) return
    socket.emit('mensagem', { remetente_id: meuId, destinatario_id: destinatarioId, texto })
    input.value = ''
  })
}
