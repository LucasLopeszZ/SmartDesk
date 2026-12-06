// ---- proteção de rota ----
function protegerPagina() {
  if (Sessao.estaLogado()) return true
  Sessao.irParaLogin()
  return false
}
protegerPagina()
// pageshow ocorre também ao voltar pelo histórico do navegador.
window.addEventListener?.('pageshow', protegerPagina)
const usuarioLogado = Sessao.usuario() || { nome: '' }
document.getElementById('nome-usuario').textContent = usuarioLogado.nome

let statusAtual = ''

function mostrarPagina(pagina, el) {
  document.querySelectorAll('.menu a').forEach((a) => a.classList.remove('active'))
  if (el) el.classList.add('active')

  const tpl = document.getElementById('tpl-' + pagina)
  const conteudo = document.getElementById('main-content')
  conteudo.innerHTML = ''
  conteudo.appendChild(tpl.content.cloneNode(true))

  if (pagina === 'maquinas') carregarMaquinas()
  if (pagina === 'chamados') carregarChamados()
  if (pagina === 'relatorio') carregarRelatorio()
  if (pagina === 'cadastro') ativarFormularioCadastro()
}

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
      <td>${escapeHtml(m.nome)}</td>
      <td>${escapeHtml(m.maquina || '—')}</td>
      <td>${m.chamados_abertos}</td>
      <td>${m.ultimo_procedimento ? new Date(m.ultimo_procedimento.executado_em).toLocaleString('pt-BR') : '—'}</td>
      <td><button class="btn-entrar" style="padding:8px 14px" data-chat-id="${m.usuario_id}">Conversar</button></td>
    </tr>
  `).join('')
  tbody.querySelectorAll('[data-chat-id]').forEach((button) => {
    const maquina = maquinas.find((m) => String(m.usuario_id) === button.dataset.chatId)
    button.addEventListener('click', () => conversarCom(maquina.usuario_id, maquina.nome))
  })
}

function conversarCom(usuarioId, nome) {
  iniciarChat({ destinatarioId: usuarioId, destinatarioNome: nome })
  abrirChat()
}

// ---- chamados ----
function filtrarStatus(status, botao) {
  statusAtual = status
  document.querySelectorAll('.tabs button').forEach((b) => b.classList.remove('active'))
  botao.classList.add('active')
  carregarChamados()
}

async function carregarChamados() {
  const tbody = document.getElementById('tabela-chamados')
  const query = statusAtual ? `?status=${statusAtual}` : ''
  const chamados = await api(`/chamados${query}`)

  if (chamados.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" class="vazio">Nenhum chamado encontrado.</td></tr>'
    return
  }

  tbody.innerHTML = chamados.map((c) => `
    <tr>
      <td>${c.id}</td>
      <td>${escapeHtml(c.titulo)}</td>
      <td>${escapeHtml(c.usuario)}</td>
      <td>${escapeHtml(c.maquina)}</td>
      <td>${escapeHtml(c.categoria)}</td>
      <td><span class="status ${escapeHtml(c.status)}">${escapeHtml(c.status)}</span></td>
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
    toast('✅ Status atualizado.')
    await carregarChamados()
  } catch (e) {
    toast('⚠️ ' + e.message)
  }
}

// ---- relatório ----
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
    const altura = Math.max(30, (total / maiorValor) * 220)
    return `
      <div class="bar">
        <div class="bar-fill" style="height:${altura}px; background:${cores[cat] || '#888'}">${total}</div>
        <span class="bar-label">${escapeHtml(cat)}</span>
      </div>
    `
  }).join('')
}

// ---- cadastro de contas (só o técnico cadastra) ----
function atualizarCampoMaquina() {
  const papel = document.getElementById('cad-papel').value
  const campoMaquina = document.getElementById('cad-maquina')
  campoMaquina.style.display = papel === 'usuario' ? 'block' : 'none'
  if (papel !== 'usuario') campoMaquina.value = ''
}

function ativarFormularioCadastro() {
  carregarUsuarios()
  document.getElementById('form-cadastro').addEventListener('submit', async (evento) => {
    evento.preventDefault()
    try {
      await api('/auth/usuarios', {
        method: 'POST',
        body: {
          nome: document.getElementById('cad-nome').value,
          email: document.getElementById('cad-email').value,
          senha: document.getElementById('cad-senha').value,
          papel: document.getElementById('cad-papel').value,
          maquina: document.getElementById('cad-maquina').value || undefined
        }
      })
      document.getElementById('form-cadastro').reset()
      atualizarCampoMaquina()
      toast('✅ Conta criada com sucesso.')
      await carregarUsuarios()
    } catch (e) {
      toast('⚠️ ' + e.message)
    }
  })
}

async function carregarUsuarios() {
  const tbody = document.getElementById('tabela-usuarios')
  const usuarios = await api('/auth/usuarios')

  if (usuarios.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" class="vazio">Nenhum usuário cadastrado ainda.</td></tr>'
    return
  }

  tbody.innerHTML = usuarios.map((u) => `
    <tr>
      <td>${escapeHtml(u.nome)}</td>
      <td>${escapeHtml(u.email)}</td>
      <td><span class="badge ${u.papel === 'tecnico' ? 'sucesso' : 'andamento'}">${escapeHtml(u.papel)}</span></td>
      <td>${escapeHtml(u.maquina || '—')}</td>
      <td>${String(u.id) === String(usuarioLogado.id)
        ? '<span>Sua conta</span>'
        : `<button type="button" class="btn-excluir-conta" data-excluir-id="${escapeHtml(u.id)}" aria-label="Excluir conta de ${escapeHtml(u.nome)}"><i class="fa-solid fa-trash" aria-hidden="true"></i> Excluir</button>`}</td>
    </tr>
  `).join('')
  tbody.querySelectorAll('[data-excluir-id]').forEach((button) => {
    const usuario = usuarios.find((u) => String(u.id) === button.dataset.excluirId)
    button.addEventListener('click', () => excluirConta(usuario, button))
  })
}

async function excluirConta(usuario, button) {
  if (button.disabled || String(usuario.id) === String(usuarioLogado.id)) return
  if (!window.confirm(`Excluir a conta de ${usuario.nome} (${usuario.email})?\n\nEsta ação é permanente e também apaga os chamados, diagnósticos, mensagens (inclusive para outros participantes) e registros de sincronização vinculados. Os dados ainda pendentes no computador do agente não são apagados.`)) return
  button.disabled = true
  button.textContent = 'Excluindo…'
  const statusConta = document.getElementById('contas-status')
  if (statusConta) statusConta.textContent = 'Excluindo conta...'
  try {
    await api(`/auth/usuarios/${usuario.id}`, { method: 'DELETE' })
  } catch (e) {
    toast('⚠️ ' + e.message)
    if (statusConta) statusConta.textContent = e.message
    button.disabled = false
    button.textContent = 'Excluir'
    return
  }
  toast('✅ Conta excluída com sucesso.')
  if (statusConta) statusConta.textContent = 'Conta excluída com sucesso.'
  // A navegação pode ter mudado enquanto a solicitação estava em andamento.
  if (document.getElementById('tabela-usuarios')) {
    try {
      await carregarUsuarios()
    } catch (e) {
      toast('⚠️ Conta excluída, mas não foi possível atualizar a lista. Abra Cadastro novamente.')
    }
  }
}

// ---- página inicial ao abrir ----
mostrarPagina('maquinas', document.getElementById('nav-maquinas'))
