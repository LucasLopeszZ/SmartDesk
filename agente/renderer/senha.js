// O mesmo controle atende campos existentes e aqueles inseridos depois na tela.
document.addEventListener('click', (evento) => {
  const botao = evento.target.closest('[data-senha-alvo]')
  if (!botao) return
  const campo = document.getElementById(botao.dataset.senhaAlvo)
  if (!campo || !['password', 'text'].includes(campo.type)) return
  const mostrar = campo.type === 'password'
  campo.type = mostrar ? 'text' : 'password'
  botao.setAttribute('aria-label', mostrar ? 'Ocultar senha' : 'Mostrar senha')
  botao.setAttribute('aria-pressed', String(mostrar))
})

document.addEventListener('reset', (evento) => {
  evento.target.querySelectorAll('[data-senha-alvo]').forEach((botao) => {
    const campo = document.getElementById(botao.dataset.senhaAlvo)
    if (campo) campo.type = 'password'
    botao.setAttribute('aria-label', 'Mostrar senha')
    botao.setAttribute('aria-pressed', 'false')
  })
})
