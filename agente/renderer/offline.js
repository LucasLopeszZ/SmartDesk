
const labels = { running: 'Em execucao', pending: 'Aguardando envio', synced: 'Sincronizado', error: 'Requer atencao', interrupted: 'Execucao interrompida' }
async function atualizarStatus() {
  const s = await window.agente.statusOffline()
  const modes = { online: 'Servidor conectado', offline: 'Offline: dados salvos neste computador', 'login-required': 'Sessao expirada: saia e entre novamente com internet para sincronizar' }
  document.getElementById('offline-status').textContent = modes[s.connection] + ' | Pendentes: ' + s.pending + ' | Alertas: ' + s.errors
}
async function carregarHistoricoAgente() {
  const area = document.getElementById('historico-area')
  area.replaceChildren()
  const records = await window.agente.historicoLocal()
  if (!records.length) area.textContent = 'Nenhum registro local nesta conta.'
  for (const r of records) {
    const card = document.createElement('div')
    card.className = 'card'
    const text = document.createElement('p')
    text.style.whiteSpace = 'pre-wrap'
    text.textContent = (r.tipo || r.titulo) + ' — ' + labels[r.state] + (r.resultado ? ' | Resultado: ' + r.resultado : '') + '\n' +
      new Date(r.createdAt).toLocaleString('pt-BR') + '\n' + (r.detalhes || r.descricao || '') + (r.error ? '\n' + r.error : '')
    card.appendChild(text)
    area.appendChild(card)
  }
}
async function carregarChamadosAgente() {
  const area = document.getElementById('chamados-area')
  area.innerHTML = '<form id="chamado-offline"><h3>Abrir chamado</h3><p>Sem internet, o chamado fica neste computador ate a sincronizacao.</p><input name="titulo" placeholder="Titulo" minlength="3" maxlength="200" required><select name="categoria"><option value="hardware">Hardware</option><option value="impressora">Impressora</option><option value="rede">Rede</option><option value="sistema">Sistema</option></select><textarea name="descricao" placeholder="Descricao" maxlength="10000"></textarea><button type="submit">Salvar chamado</button></form>'
  document.getElementById('chamado-offline').addEventListener('submit', async event => {
    event.preventDefault()
    const form = event.currentTarget
    const button = form.querySelector('button')
    button.disabled = true
    try {
      await window.agente.criarChamado({ titulo: form.elements.titulo.value, categoria: form.elements.categoria.value, descricao: form.elements.descricao.value })
      form.reset()
      toast('Chamado salvo. Consulte o envio no historico local.')
      await atualizarStatus()
    } catch (e) { toast(e.message) } finally { button.disabled = false }
  })
}
document.getElementById('sincronizar').addEventListener('click', async () => {
  try { await window.agente.sincronizar(); await atualizarStatus() } catch (e) { toast(e.message) }
})
document.getElementById('portal-online').addEventListener('click', () => window.agente.abrirPainel())
window.addEventListener('online', () => window.agente.sincronizar().then(atualizarStatus).catch(() => {}))
setInterval(() => atualizarStatus().catch(() => {}), 5000)
atualizarStatus().catch(() => {})


let saindo = false
async function sairDoAgente() {
  if (saindo) return
  saindo = true
  const button = document.getElementById('nav-sair')
  button.textContent = 'SAINDO...'
  try {
    await window.agente.sair()
  } catch (error) {
    toast('Nao foi possivel sair. Tente novamente. ' + error.message)
    button.textContent = 'SAIR'
  } finally { saindo = false }
}
