// ============================================================
// Tela do usuário. Três blocos: proteção de rota, ações de reparo
// + chamados + histórico, e o chat.
// ============================================================

// ---- proteção de rota: sem login, não entra aqui ----
if (!Sessao.estaLogado()) window.location.href = '../login.html'
const usuarioLogado = Sessao.usuario()
document.getElementById('nome-usuario').textContent = usuarioLogado.nome
document.getElementById('btn-sair').addEventListener('click', () => {
  Sessao.limpar()
  window.location.href = '../login.html'
})

// ---- rótulos amigáveis pros tipos de ação (usados no histórico) ----
const NOMES_ACAO = {
  reiniciar: 'Reiniciar computador',
  atualizacao: 'Verificar atualizações',
  'reparo-sistema': 'Reparo do sistema (SFC)',
  'correcao-imagem': 'Correção de imagem (DISM)',
  'info-sistema': 'Informações do sistema'
}

// ---- botões de reparo ----
// IMPORTANTE: aqui no navegador isso só REGISTRA a ação no histórico —
// quem de fato executa o comando no Windows é o agente local (app
// Electron). Essa tela web serve pra ver e simular o fluxo.
document.querySelectorAll('.botao-acao').forEach((botao) => {
  botao.addEventListener('click', async () => {
    const tipo = botao.dataset.tipo
    try {
      await api('/procedimentos', { method: 'POST', body: { tipo, resultado: 'sucesso' } })
      await carregarHistorico()
    } catch (e) {
      alert('Erro ao registrar ação: ' + e.message)
    }
  })
})

async function carregarHistorico() {
  const tbody = document.getElementById('tabela-historico')
  try {
    const procedimentos = await api('/procedimentos')
    if (procedimentos.length === 0) {
      tbody.innerHTML = '<tr><td colspan="3" class="vazio">Nenhum procedimento executado ainda.</td></tr>'
      return
    }
    tbody.innerHTML = procedimentos.map((p) => `
      <tr>
        <td>${NOMES_ACAO[p.tipo] || p.tipo}</td>
        <td><span class="badge ${p.resultado}">${p.resultado}</span></td>
        <td>${new Date(p.executado_em).toLocaleString('pt-BR')}</td>
      </tr>
    `).join('')
  } catch (e) {
    tbody.innerHTML = `<tr><td colspan="3" class="erro">${e.message}</td></tr>`
  }
}

// ---- abrir chamado ----
document.getElementById('form-chamado').addEventListener('submit', async (evento) => {
  evento.preventDefault()
  try {
    await api('/chamados', {
      method: 'POST',
      body: {
        titulo: document.getElementById('titulo').value,
        categoria: document.getElementById('categoria').value,
        descricao: document.getElementById('descricao').value || undefined
      }
    })
    document.getElementById('form-chamado').reset()
    await carregarChamados()
  } catch (e) {
    alert('Erro ao abrir chamado: ' + e.message)
  }
})

async function carregarChamados() {
  const container = document.getElementById('lista-chamados')
  const chamados = await api('/chamados')
  if (chamados.length === 0) {
    container.innerHTML = '<p class="vazio">Você ainda não abriu nenhum chamado.</p>'
    return
  }
  container.innerHTML = `
    <table>
      <thead><tr><th>Título</th><th>Categoria</th><th>Status</th><th>Aberto em</th></tr></thead>
      <tbody>
        ${chamados.map((c) => `
          <tr>
            <td>${c.titulo}</td>
            <td>${c.categoria}</td>
            <td><span class="status ${c.status}">${c.status}</span></td>
            <td>${new Date(c.criado_em).toLocaleDateString('pt-BR')}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `
}

// ---- chat com o técnico ----
async function iniciarChatComTecnico() {
  try {
    const tecnico = await api('/chat/tecnico-padrao')
    iniciarChat({ destinatarioId: tecnico.id, destinatarioNome: tecnico.nome })
  } catch (e) {
    console.warn('Chat indisponível:', e.message)
  }
}

// ---- carrega tudo ao abrir a página ----
carregarHistorico()
carregarChamados()
iniciarChatComTecnico()
