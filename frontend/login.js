document.getElementById('form-login').addEventListener('submit', async (evento) => {
  evento.preventDefault()
  const email = document.getElementById('email').value.trim()
  const senha = document.getElementById('senha').value
  const erro = document.getElementById('mensagem-erro')
  erro.textContent = ''
  if (!email || !senha.trim()) {
    erro.textContent = 'Preencha e-mail e senha.'
    return
  }

  try {
    const resposta = await api('/auth/login', { method: 'POST', body: { email, senha } })
    Sessao.salvar(resposta.access_token, resposta.usuario)

    // O próprio papel do usuário decide pra qual tela ele vai
    if (resposta.usuario.papel === 'tecnico') {
      window.location.href = 'tecnico/index.html'
    } else {
      window.location.href = 'usuario/index.html'
    }
  } catch (e) {
    erro.textContent = e.message
  }
})
