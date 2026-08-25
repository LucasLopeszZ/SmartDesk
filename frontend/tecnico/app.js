// ---- proteção de rota ----
if (!Sessao.estaLogado()) window.location.href = '../login.html'
const usuarioLogado = Sessao.usuario()
document.getElementById('nome-usuario').textContent = usuarioLogado.nome
document.getElementById('btn-sair').addEventListener('click', () => {
  Sessao.limpar()
  window.location.href = '../login.html'
})

// ---- máquinas ----
async function carregarMaquinas() {
  const tbody = document.getElementById('tabela-maquinas')
  const maquinas = await api('/maquinas')

  if (maquinas.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" class="vazio">Nenhuma máquina cadastrada ainda.</td></tr>'
    return
  }

  tbody.innerHTML = maquinas.map((m) => `
    <tr>
      <td>${m.nome}</td>
      <td>${m.maquina || '—'}</td>
      <td>${m.chamados_abertos}</td>
      <td>${m.ultimo_procedimento ? new Date(m.ultimo_procedimento.executado_em).toLocaleString('pt-BR') : '—'}</td>
      <td><button class="botao-acao" style="padding:6px 12px" onclick="abrirChatCom(${m.usuario_id}, '${m.nome}')">Conversar</button></td>
    </tr>
  `).join('')
}

function abrirChatCom(usuarioId, nome) {
  // remove o widget anterior (se já tinha um chat aberto com outra pessoa)
  const antigo = document.getElementById('chat-widget')
  if (antigo) antigo.remove()
  iniciarChat({ destinatarioId: usuarioId, destinatarioNome: nome })
  document.getElementById('chat-painel').classList.add('aberto')
}

// ---- relatório (gráfico de barras por categoria) ----
async function carregarRelatorio() {
  const container = document.getElementById('grafico-categorias')
  const dados = await api('/relatorios/categorias')
  const categorias = Object.keys(dados)

  if (categorias.length === 0) {
    container.innerHTML = '<p class="vazio">Sem dados ainda.</p>'
    return
  }

  const maiorValor = Math.max(...Object.values(dados))
  const cores = { hardware: '#ff4c4c', impressora: '#17a2b8', rede: '#0f75bc', sistema: '#16c35b' }

  container.innerHTML = categorias.map((cat) => {
    const total = dados[cat]
    const altura = Math.max(20, (total / maiorValor) * 160)
    return `
      <div style="width:90px; text-align:center;">
        <div style="height:${altura}px; background:${cores[cat] || '#888'}; color:white; font-weight:bold; display:flex; align-items:flex-start; justify-content:center; padding-top:6px; border-radius: 4px 4px 0 0;">${total}</div>
        <span style="font-size:13px;">${cat}</span>
      </div>
    `
  }).join('')
}

// ---- chamados ----
async function carregarChamados() {
  const tbody = document.getElementById('tabela-chamados')
  const status = document.getElementById('filtro-status').value
  const query = status ? `?status=${status}` : ''
  const chamados = await api(`/chamados${query}`)

  if (chamados.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" class="vazio">Nenhum chamado encontrado.</td></tr>'
    return
  }

  tbody.innerHTML = chamados.map((c) => `
    <tr>
      <td>${c.id}</td>
      <td>${c.titulo}</td>
      <td>${c.usuario}</td>
      <td>${c.maquina}</td>
      <td>${c.categoria}</td>
      <td><span class="status ${c.status}">${c.status}</span></td>
      <td>
        <select onchange="atualizarStatus(${c.id}, this.value)">
          <option value="">Mudar status...</option>
          <option value="pendente">Pendente</option>
          <option value="andamento">Em andamento</option>
          <option value="resolvido">Resolvido</option>
        </select>
      </td>
    </tr>
  `).join('')
}

async function atualizarStatus(chamadoId, novoStatus) {
  if (!novoStatus) return
  try {
    await api(`/chamados/${chamadoId}`, { method: 'PUT', body: { status: novoStatus } })
    await carregarChamados()
    await carregarMaquinas()
  } catch (e) {
    alert('Erro ao atualizar: ' + e.message)
  }
}

document.getElementById('btn-filtrar').addEventListener('click', carregarChamados)

// ---- carrega tudo ao abrir a página ----
carregarMaquinas()
carregarRelatorio()
carregarChamados()
