const form = document.getElementById('form-login')
const entrar = form.querySelector('button[type="submit"]')
const continuarOffline = document.getElementById('continuar-offline')
let entrando = false
form.addEventListener('submit', async (evento) => {
  evento.preventDefault()
  if (entrando) return
  const email = document.getElementById('email').value.trim()
  const senha = document.getElementById('senha').value
  const erro = document.getElementById('mensagem-erro')
  erro.textContent = ''
  if (!email || !senha.trim()) {
    erro.textContent = 'Preencha e-mail e senha.'
    return
  }
  entrando = true
  entrar.disabled = true
  entrar.textContent = 'Entrando…'
  if (continuarOffline) continuarOffline.disabled = true
  document.getElementById('status-login').textContent = 'Aguardando o servidor. A entrada pode levar até 90 segundos.'

  try {
    // window.agente é exposto pelo preload.js — chama o main.js por trás
    await window.agente.login(email, senha)
    // o próprio main.js já troca a tela pra index.html depois do login OK
  } catch (e) {
    erro.textContent = String(e.message || e).replace(/^Error invoking remote method 'login': (?:Error: )?/, '')
  } finally {
    entrando = false
    entrar.disabled = false
    entrar.textContent = 'Entrar'
    if (continuarOffline) continuarOffline.disabled = false
    document.getElementById('status-login').textContent = ''
  }
})

continuarOffline?.addEventListener('click', async () => {
  if (entrando) return
  entrando = true
  entrar.disabled = continuarOffline.disabled = true
  document.getElementById('mensagem-erro').textContent = ''
  try { await window.agente.continuarOffline() }
  catch (e) { document.getElementById('mensagem-erro').textContent = String(e.message || e).replace(/^Error invoking remote method 'continuar-offline': (?:Error: )?/, '') }
  finally { entrando = false; entrar.disabled = continuarOffline.disabled = false }
})
