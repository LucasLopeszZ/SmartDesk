document.getElementById('form-login').addEventListener('submit', async (evento) => {
  evento.preventDefault()
  const email = document.getElementById('email').value
  const senha = document.getElementById('senha').value
  const erro = document.getElementById('mensagem-erro')
  erro.textContent = ''

  try {
    // window.agente é exposto pelo preload.js — chama o main.js por trás
    await window.agente.login(email, senha)
    // o próprio main.js já troca a tela pra index.html depois do login OK
  } catch (e) {
    erro.textContent = e.message
  }
})

document.getElementById('continuar-offline').addEventListener('click', async () => {
  try { await window.agente.continuarOffline() } catch (e) { document.getElementById('mensagem-erro').textContent = e.message }
})
