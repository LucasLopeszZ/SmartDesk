(() => {
  const date = document.getElementById('page-date')
  function refreshDate() {
    if (!date) return
    const now = new Date()
    date.dateTime = now.toISOString()
    date.textContent = now.toLocaleString('pt-BR', { weekday: 'short', day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
  }
  refreshDate()
  setInterval(refreshDate, 60000)
  const titles = { 'nav-inicio': 'Sistema', 'nav-maquinas': 'Máquinas', 'nav-chamados': 'Chamados', 'nav-historico': 'Histórico', 'nav-relatorio': 'Relatórios', 'nav-cadastro': 'Cadastro' }
  document.querySelectorAll('.sidebar .menu a, .sidebar .rodape').forEach(control => {
    control.setAttribute('role', 'button')
    control.tabIndex = 0
    control.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); control.click() }
    })
    control.addEventListener('click', () => {
      const title = document.getElementById('page-title')
      if (title && titles[control.id] && control.id !== 'nav-inicio') title.textContent = titles[control.id]
    })
  })
  const cards = document.getElementById('cards-reparo')
  if (cards) {
    const tip = document.createElement('aside')
    tip.className = 'workspace-tip'
    tip.innerHTML = '<i class="fa-solid fa-lightbulb" aria-hidden="true"></i><div><strong>Antes de começar</strong>Salve seus arquivos antes de executar reparos. Consulte o histórico para ver os resultados e acompanhar o envio ao suporte.</div>'
    cards.after(tip)
    const update = () => { tip.hidden = cards.style.display === 'none' }
    new MutationObserver(update).observe(cards, { attributes: true, attributeFilter: ['style'] })
  }
})()
