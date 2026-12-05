// O token permanece no processo principal. Chat exige conexão com o servidor.
const chatContatos = document.getElementById('chat-contatos')
const chatTexto = document.getElementById('chat-input')
const chatEnviar = document.getElementById('chat-enviar')
const chatStatus = document.getElementById('chat-status')
let chatEnviando = false
let chatCarregando = false
let chatAtualizando = false
let chatVersao = 0
let chatUsuario = null

function erroDoChat(error) {
  return String(error.message || error).replace(/^Error invoking remote method '[^']+': (?:Error: )?/, '')
}

async function atualizarHistoricoChatAgente() {
  const id = Number(chatContatos.value)
  if (!id || chatEnviando || chatAtualizando) return
  chatAtualizando = true
  const versao = ++chatVersao
  try {
    const mensagens = await window.agente.chatHistorico(id)
    if (versao !== chatVersao || id !== Number(chatContatos.value)) return
    const area = document.getElementById('chat-mensagens')
    area.replaceChildren()
    for (const mensagem of mensagens) {
      const linha = document.createElement('div')
      linha.className = 'chat-mensagem'
      linha.textContent = (mensagem.remetente_id === chatUsuario?.id ? 'Você: ' : '') + mensagem.texto
      area.appendChild(linha)
    }
    area.scrollTop = area.scrollHeight
    chatStatus.textContent = 'Histórico atualizado. O chat precisa de internet.'
  } catch (e) {
    if (versao === chatVersao) chatStatus.textContent = 'Chat indisponível. ' + erroDoChat(e)
  }
  finally { chatAtualizando = false }
}

async function carregarChatAgente() {
  if (chatCarregando || chatEnviando) return
  chatCarregando = true
  chatStatus.textContent = 'Conectando ao suporte...'
  try {
    chatUsuario = await window.agente.usuarioLogado()
    const contatos = await window.agente.chatContatos()
    const anterior = chatContatos.value
    chatContatos.replaceChildren()
    const placeholder = document.createElement('option')
    placeholder.value = ''; placeholder.textContent = 'Selecione um contato'
    chatContatos.appendChild(placeholder)
    for (const contato of contatos) {
      const option = document.createElement('option')
      option.value = contato.id; option.textContent = contato.nome
      chatContatos.appendChild(option)
    }
    chatContatos.value = contatos.some(c => String(c.id) === anterior) ? anterior : ''
    if (!chatContatos.value && contatos.length === 1) chatContatos.value = contatos[0].id
    chatStatus.textContent = contatos.length ? 'Selecione um contato.' : 'Nenhum contato disponível.'
    await atualizarHistoricoChatAgente()
  } catch (e) { chatStatus.textContent = 'Chat indisponível. ' + erroDoChat(e) }
  finally { chatCarregando = false }
}

chatContatos.addEventListener('change', () => {
  document.getElementById('chat-mensagens').replaceChildren()
  atualizarHistoricoChatAgente()
})
document.getElementById('chat-form').addEventListener('submit', async event => {
  event.preventDefault()
  if (chatEnviando) return
  const id = Number(chatContatos.value), texto = chatTexto.value.trim()
  if (!id) { chatStatus.textContent = 'Selecione um contato.'; return }
  if (!texto) { chatStatus.textContent = 'Digite uma mensagem.'; return }
  chatEnviando = true
  ++chatVersao // Descartar consultas anteriores ao envio.
  chatEnviar.disabled = chatContatos.disabled = true
  chatTexto.readOnly = true
  chatStatus.textContent = 'Enviando...'
  try {
    const resposta = await window.agente.chatEnviar(id, texto)
    if (!resposta?.ok || resposta.mensagem?.destinatario_id !== id || resposta.mensagem?.texto !== texto) throw new Error('Envio sem confirmação. Consulte o histórico antes de reenviar.')
    chatTexto.value = ''
    chatStatus.textContent = 'Mensagem salva e enviada.'
  } catch (e) { chatStatus.textContent = erroDoChat(e) + ' Seu texto foi preservado. Consulte o histórico antes de reenviar.' }
  finally {
    chatEnviando = false
    chatEnviar.disabled = chatContatos.disabled = chatTexto.readOnly = false
  }
})
setInterval(() => {
  if (document.getElementById('chat-flutuante').classList.contains('aberto') && !chatCarregando) {
    if (chatContatos.value) atualizarHistoricoChatAgente()
    else carregarChatAgente()
  }
}, 5000)
