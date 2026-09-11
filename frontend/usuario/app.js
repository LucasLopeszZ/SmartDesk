// ---- proteção de rota ----
if (!Sessao.estaLogado()) window.location.href = '../login.html'
const usuarioLogado = Sessao.usuario()
document.getElementById('nome-usuario').textContent = usuarioLogado.nome

// ============================================================
// Ações de reparo, organizadas por categoria (abas). Cada ação tem
// um "tipo" único (usado no histórico) e um texto explicando o que
// ela faz. Pra adicionar uma ação nova, só criar mais um objeto
// dentro da categoria certa aqui — o HTML e as abas são gerados
// automaticamente a partir desta lista.
// ============================================================
const REPARO_CATEGORIAS = {
  sistema: {
    label: 'Sistema',
    acoes: [
      { tipo: 'reiniciar', titulo: '1 - Reiniciar CPU',
        desc: 'Reinicia o sistema para correção de problemas na inicialização.' },
      { tipo: 'atualizacao', titulo: '2 - Atualização de Sistema',
        desc: 'Verifica se o Windows está desatualizado e instala correções (corrigir erros, atualizar drivers, melhorar desempenho e segurança).' },
      { tipo: 'reparo-sistema', titulo: '3 - Reparo do Sistema',
        desc: 'Verifica se algum arquivo importante do sistema foi danificado ou apagado e tenta consertar automaticamente.' },
      { tipo: 'correcao-imagem', titulo: '4 - Correção de Imagem',
        desc: 'Se o reparo normal não resolveu, verifica a "base" do Windows e corrige problemas mais graves.' },
      { tipo: 'info-sistema', titulo: '5 - Informações do Sistema',
        desc: 'Mostra versão do Windows, memória RAM, processador e tipo de sistema.' },
      { tipo: 'reiniciar-windows-update', titulo: '6 - Reiniciar Serviços do Windows Update',
        desc: 'Reinicia os serviços responsáveis pela atualização, útil quando ela trava ou fica "baixando" para sempre.' },
      { tipo: 'gerenciar-inicializacao', titulo: '7 - Gerenciar Programas de Inicialização',
        desc: 'Lista os programas que abrem junto com o Windows e permite desativar os que deixam o PC lento pra ligar.' },
      { tipo: 'sincronizar-data-hora', titulo: '8 - Sincronizar Data e Hora',
        desc: 'Corrige a data/hora do sistema quando ela fica errada (evita erro em sites e login).' }
    ]
  },
  impressoras: {
    label: 'Impressoras',
    acoes: [
      { tipo: 'limpar-fila-impressao', titulo: '1 - Limpar Fila de Impressão',
        desc: 'Cancela e limpa trabalhos travados na fila de impressão.' },
      { tipo: 'reinstalar-driver-impressora', titulo: '2 - Reinstalar Driver da Impressora',
        desc: 'Remove e reinstala o driver da impressora padrão.' },
      { tipo: 'testar-impressao', titulo: '3 - Testar Impressão',
        desc: 'Envia uma página de teste pra verificar se a impressora está respondendo.' },
      { tipo: 'reiniciar-spooler', titulo: '4 - Reiniciar Spooler de Impressão',
        desc: 'Reinicia o serviço do Windows responsável por gerenciar impressões (resolve a maioria dos travamentos).' },
      { tipo: 'definir-impressora-padrao', titulo: '5 - Definir Impressora Padrão',
        desc: 'Escolhe qual impressora deve ser usada automaticamente.' },
      { tipo: 'verificar-tinta-toner', titulo: '6 - Verificar Nível de Tinta/Toner',
        desc: 'Mostra o nível estimado de tinta ou toner restante na impressora.' }
    ]
  },
  rede: {
    label: 'Rede',
    acoes: [
      { tipo: 'reiniciar-adaptador-rede', titulo: '1 - Reiniciar Adaptador de Rede',
        desc: 'Desativa e reativa a placa de rede para resolver problemas de conexão.' },
      { tipo: 'renovar-ip', titulo: '2 - Renovar Endereço IP',
        desc: 'Libera e renova o IP da máquina (ipconfig /release + /renew).' },
      { tipo: 'limpar-dns', titulo: '3 - Limpar Cache DNS',
        desc: 'Limpa o cache de DNS para resolver problemas de acesso a sites.' },
      { tipo: 'testar-conexao', titulo: '4 - Testar Conexão',
        desc: 'Verifica se a máquina consegue acessar a internet.' },
      { tipo: 'testar-velocidade', titulo: '5 - Testar Velocidade da Internet',
        desc: 'Mede a velocidade de download/upload da conexão atual.' },
      { tipo: 'redefinir-rede', titulo: '6 - Redefinir Configurações de Rede',
        desc: 'Reset completo dos adaptadores de rede — última opção quando nada mais resolveu.' },
      { tipo: 'verificar-firewall', titulo: '7 - Verificar Firewall/Antivírus',
        desc: 'Checa se o firewall ou antivírus está bloqueando alguma conexão.' }
    ]
  },
  drives: {
    label: 'Drives',
    acoes: [
      { tipo: 'verificar-espaco-disco', titulo: '1 - Verificar Espaço em Disco',
        desc: 'Mostra o espaço livre e usado em cada unidade.' },
      { tipo: 'verificar-erros-disco', titulo: '2 - Verificar Erros do Disco',
        desc: 'Procura por setores danificados ou erros no sistema de arquivos.' },
      { tipo: 'otimizar-unidade', titulo: '3 - Otimizar Unidade',
        desc: 'Desfragmenta ou otimiza a unidade para melhorar o desempenho.' },
      { tipo: 'verificar-fragmentacao', titulo: '4 - Verificar Fragmentação do Disco',
        desc: 'Mostra o nível de fragmentação antes de decidir se vale a pena otimizar.' },
      { tipo: 'detectar-unidades-externas', titulo: '5 - Detectar Unidades Externas Conectadas',
        desc: 'Lista pen drives e HDs externos conectados no momento.' },
      { tipo: 'compactar-arquivos-antigos', titulo: '6 - Compactar Arquivos Antigos',
        desc: 'Compacta arquivos pouco usados pra ocupar menos espaço sem apagar nada.' }
    ]
  },
  armazenamento: {
    label: 'Armazenamento',
    acoes: [
      { tipo: 'limpeza-disco', titulo: '1 - Limpeza de Disco',
        desc: 'Remove arquivos temporários, cache de atualização e lixeira pra liberar espaço.' },
      { tipo: 'esvaziar-lixeira', titulo: '2 - Esvaziar Lixeira',
        desc: 'Apaga definitivamente os arquivos que estão na lixeira.' },
      { tipo: 'remover-temporarios', titulo: '3 - Remover Arquivos Temporários',
        desc: 'Limpa a pasta de arquivos temporários do Windows e de programas instalados.' },
      { tipo: 'storage-sense', titulo: '4 - Ativar Storage Sense',
        desc: 'Liga a limpeza automática do Windows pra manter o disco livre com o tempo.' },
      { tipo: 'listar-maiores-arquivos', titulo: '5 - Listar Maiores Arquivos e Programas',
        desc: 'Mostra o que está ocupando mais espaço, pra decidir o que desinstalar ou apagar.' },
      { tipo: 'gerenciar-backup-nuvem', titulo: '6 - Gerenciar Backup na Nuvem',
        desc: 'Move arquivos grandes e pouco usados pra nuvem, liberando espaço local.' },
      { tipo: 'analisar-uso-por-tipo', titulo: '7 - Analisar Uso por Tipo de Arquivo',
        desc: 'Mostra quanto espaço fotos, vídeos, documentos e instaladores estão ocupando.' }
    ]
  },
  'auto-test': {
    label: 'Auto-test',
    acoes: [
      { tipo: 'auto-test-rapido', titulo: '1 - Teste Rápido',
        desc: 'Verifica só o essencial: conexão de rede e espaço em disco.' },
      { tipo: 'auto-test-completo', titulo: '2 - Teste Completo',
        desc: 'Roda uma verificação geral: rede, disco, memória e atualizações, tudo de uma vez.' }
    ]
  }
}

// Monta o dicionário tipo -> nome amigável (usado no histórico) a partir
// da lista acima, pra não duplicar essa informação em dois lugares.
const NOMES_ACAO = {}
Object.values(REPARO_CATEGORIAS).forEach((cat) => {
  cat.acoes.forEach((acao) => { NOMES_ACAO[acao.tipo] = acao.titulo.replace(/^\d+ - /, '') })
})

let categoriaReparoAtual = 'sistema'

// ---- troca de página, igual ao showPage() do app original ----
function mostrarPagina(pagina, el) {
  document.querySelectorAll('.menu a').forEach((a) => a.classList.remove('active'))
  if (el) el.classList.add('active')

  const tpl = document.getElementById('tpl-' + pagina)
  const conteudo = document.getElementById('main-content')
  conteudo.innerHTML = ''
  conteudo.appendChild(tpl.content.cloneNode(true))

  if (pagina === 'inicio') renderizarAbaReparo(categoriaReparoAtual)
  if (pagina === 'chamados') ativarFormularioChamado()
  if (pagina === 'historico') carregarHistorico()
}

// ---- ações de reparo (abas por categoria) ----
function renderizarAbaReparo(categoriaId) {
  categoriaReparoAtual = categoriaId
  const tabsEl = document.getElementById('tabs-reparo')
  const cardsEl = document.getElementById('cards-reparo')

  tabsEl.innerHTML = Object.entries(REPARO_CATEGORIAS).map(([id, cat]) => `
    <button class="${id === categoriaId ? 'active' : ''}" onclick="renderizarAbaReparo('${id}')">${cat.label}</button>
  `).join('')

  cardsEl.innerHTML = REPARO_CATEGORIAS[categoriaId].acoes.map((acao) => `
    <div class="card">
      <div>
        <h3>${acao.titulo}</h3>
        <p>${acao.desc}</p>
      </div>
      <button class="btn-entrar" data-tipo="${acao.tipo}">Entrar</button>
    </div>
  `).join('')

  ativarBotoesReparo()
}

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
        <td>${escapeHtml(NOMES_ACAO[p.tipo] || p.tipo)}</td>
        <td><span class="badge ${escapeHtml(p.resultado)}">${escapeHtml(p.resultado)}</span></td>
        <td>${new Date(p.executado_em).toLocaleString('pt-BR')}</td>
      </tr>
    `).join('')
  } catch (e) {
    tbody.innerHTML = `<tr><td colspan="3" class="erro">${escapeHtml(e.message)}</td></tr>`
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
            <td>${escapeHtml(c.titulo)}</td>
            <td>${escapeHtml(c.categoria)}</td>
            <td><span class="status ${escapeHtml(c.status)}">${escapeHtml(c.status)}</span></td>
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