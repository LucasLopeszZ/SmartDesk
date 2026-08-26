// ---- proteção de rota ----
if (!Sessao.estaLogado()) window.location.href = '../login.html'
const usuarioLogado = Sessao.usuario()
document.getElementById('nome-usuario').textContent = usuarioLogado.nome

const NOMES_ACAO = {
  reiniciar: 'Reiniciar computador',
  atualizacao: 'Verificar atualizações',
  'reparo-sistema': 'Reparo do sistema (SFC)',
  'correcao-imagem': 'Correção de imagem (DISM)',
  'info-sistema': 'Informações do sistema'
}

// ---- troca de página, igual ao showPage() do app original ----
function mostrarPagina(pagina, el) {
  document.querySelectorAll('.menu a').forEach((a) => a.classList.remove('active'))
  if (el) el.classList.add('active')

  const tpl = document.getElementById('tpl-' + pagina)
  const conteudo = document.getElementById('main-content')
  conteudo.innerHTML = ''
  conteudo.appendChild(tpl.content.cloneNode(true))

  if (pagina === 'inicio') ativarBotoesReparo()
  if (pagina === 'chamados') ativarFormularioChamado()
  if (pagina === 'historico') carregarHistorico()
}

// ---- ações de reparo ----
// Aqui no navegador isso só REGISTRA a ação no histórico — quem executa
// o comando de verdade no Windows é o agente local (app Electron).
function ativarBotoesReparo() {
  document.querySelectorAll('[data-tipo]').forEach((botao) => {
    botao.addEventListener('click', async () => {
      const tipo = botao.dataset.tipo
      try {
        await api('/procedimentos', { method: 'POST', body: { tipo, resultado: 'sucesso' } })
        toast(`✅ ${NOMES_ACAO[tipo]} registrado com sucesso.`)
      } catch (e) {
        toast('⚠️ ' + e.message)
      }
    })
  })
}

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

// ---- chamados ----
function ativarFormularioChamado() {
  carregarChamados()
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
      toast('✅ Chamado aberto com sucesso.')
      await carregarChamados()
    } catch (e) {
      toast('⚠️ ' + e.message)
    }
  })
}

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
api('/chat/tecnico-padrao')
  .then((tecnico) => iniciarChat({ destinatarioId: tecnico.id, destinatarioNome: tecnico.nome }))
  .catch((e) => console.warn('Chat indisponível:', e.message))

// ---- página inicial ao abrir ----
mostrarPagina('inicio', document.getElementById('nav-inicio'))