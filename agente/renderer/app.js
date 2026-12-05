// ============================================================
// Mesmas categorias/ações do frontend web (frontend/usuario/app.js) —
// mantidas iguais nos dois lugares de propósito, pra interface do
// agente e a da web nunca ficarem desalinhadas.
// ============================================================
const REPARO_CATEGORIAS = {
  sistema: {
    label: 'Sistema',
    acoes: [
      { tipo: 'reiniciar', titulo: '1 - Reiniciar CPU', desc: 'Reinicia o sistema para corrigir falhas na inicialização.' },
      { tipo: 'atualizacao', titulo: '2 - Abrir Windows Update', desc: 'Abre as configurações para você verificar e aplicar atualizações.' },
      { tipo: 'reparo-sistema', titulo: '3 - Reparo do Sistema', desc: 'Verifica e tenta corrigir arquivos importantes do Windows.' },
      { tipo: 'correcao-imagem', titulo: '4 - Correção de Imagem', desc: 'Corrige a imagem do sistema Windows quando ela fica corrompida.' },
      { tipo: 'info-sistema', titulo: '5 - Informações do Sistema', desc: 'Mostra a identidade detalhada do computador e do sistema operacional.' },
      { tipo: 'reiniciar-windows-update', titulo: '6 - Reiniciar Serviço Windows Update', desc: 'Reinicia o serviço principal de atualização do Windows.' },
      { tipo: 'gerenciar-inicializacao', titulo: '7 - Gerenciar Programas de Inicialização', desc: 'Mostra o que entra com o Windows e ajuda a desativar programas lentos.' },
      { tipo: 'sincronizar-data-hora', titulo: '8 - Sincronizar Data e Hora', desc: 'Corrige a hora e a data do computador quando elas ficam erradas.' }
    ]
  },
  impressoras: {
    label: 'Impressoras',
    acoes: [
      { tipo: 'limpar-fila-impressao', titulo: '1 - Limpar Fila de Impressão', desc: 'Cancela impressões travadas e limpa a fila do serviço de impressão.' },
      { tipo: 'reinstalar-driver-impressora', titulo: '2 - Gerenciar Driver da Impressora', desc: 'Abre as configurações para você escolher a impressora e instalar o driver do fabricante.' },
      { tipo: 'testar-impressao', titulo: '3 - Testar Impressão', desc: 'Envia uma página de teste para confirmar se a impressora responde.' },
      { tipo: 'reiniciar-spooler', titulo: '4 - Reiniciar Spooler de Impressão', desc: 'Reinicia o serviço responsável pelas mensagens de impressão.' },
      { tipo: 'definir-impressora-padrao', titulo: '5 - Escolher Impressora Padrão', desc: 'Abre as configurações para você escolher a impressora principal.' },
      { tipo: 'verificar-tinta-toner', titulo: '6 - Consultar Estado das Impressoras', desc: 'Mostra o estado das impressoras. Consulte tinta e toner no aplicativo do fabricante.' }
    ]
  },
  rede: {
    label: 'Rede',
    acoes: [
      { tipo: 'reiniciar-adaptador-rede', titulo: '1 - Reiniciar Adaptador de Rede', desc: 'Reinicia a placa de rede para resolver conexão interrompida.' },
      { tipo: 'renovar-ip', titulo: '2 - Renovar Endereço IP', desc: 'Solicita renovação DHCP das interfaces que usam endereço automático.' },
      { tipo: 'limpar-dns', titulo: '3 - Limpar Cache DNS', desc: 'Limpa os dados de rede que ajudam a abrir site e serviços.' },
      { tipo: 'testar-conexao', titulo: '4 - Testar Conexão', desc: 'Verifica uma conexão TCP com um destino HTTPS externo.' },
      { tipo: 'testar-velocidade', titulo: '5 - Testar Latência da Rede', desc: 'Mede o tempo de resposta por ping; não mede velocidade de download ou upload.' },
      { tipo: 'redefinir-rede', titulo: '6 - Redefinir Configurações de Rede', desc: 'Reseta regras e adaptadores de rede para o estado padrão.' },
      { tipo: 'verificar-firewall', titulo: '7 - Consultar Firewall', desc: 'Mostra quais perfis do firewall do Windows estão habilitados.' }
    ]
  },
  drives: {
    label: 'Drives',
    acoes: [
      { tipo: 'verificar-espaco-disco', titulo: '1 - Verificar Espaço em Disco', desc: 'Mostra o espaço livre dos discos e unidades do computador.' },
      { tipo: 'verificar-erros-disco', titulo: '2 - Verificar Sistema de Arquivos', desc: 'Executa CHKDSK em modo de verificação online no volume do Windows.' },
      { tipo: 'otimizar-unidade', titulo: '3 - Otimizar Unidade', desc: 'Executa a otimização e desfragmentação do disco.' },
      { tipo: 'verificar-fragmentacao', titulo: '4 - Verificar Fragmentação do Disco', desc: 'Mostra quanto o disco está fragmentado.' },
      { tipo: 'detectar-unidades-externas', titulo: '5 - Listar Unidades Removíveis', desc: 'Lista unidades que o Windows identifica como removíveis; alguns discos USB aparecem como discos fixos.' },
      { tipo: 'compactar-arquivos-antigos', titulo: '6 - Listar Arquivos Antigos', desc: 'Lista até 20 arquivos antigos acessíveis do seu perfil, sem compactá-los.' }
    ]
  },
  armazenamento: {
    label: 'Armazenamento',
    acoes: [
      { tipo: 'limpeza-disco', titulo: '1 - Abrir Limpeza de Disco', desc: 'Abre a ferramenta do Windows para você escolher o que deseja remover.' },
      { tipo: 'esvaziar-lixeira', titulo: '2 - Esvaziar Lixeira', desc: 'Apaga definitivamente os itens que estão na lixeira.' },
      { tipo: 'remover-temporarios', titulo: '3 - Remover Temporários Antigos', desc: 'Remove arquivos temporários do usuário com mais de 24 horas, preservando a pasta e links.' },
      { tipo: 'storage-sense', titulo: '4 - Configurar Sensor de Armazenamento', desc: 'Abre as configurações para você ativar e ajustar a limpeza automática do Windows.' },
      { tipo: 'listar-maiores-arquivos', titulo: '5 - Listar Maiores Arquivos', desc: 'Mostra os 10 maiores arquivos acessíveis do seu perfil.' },
      { tipo: 'gerenciar-backup-nuvem', titulo: '6 - Conhecer Backup na Nuvem', desc: 'Abre a página do OneDrive; o backup precisa ser configurado por você.' },
      { tipo: 'analisar-uso-por-tipo', titulo: '7 - Analisar Uso por Tipo de Arquivo', desc: 'Soma o tamanho dos arquivos acessíveis do seu perfil, agrupados por extensão.' }
    ]
  },
  'auto-test': {
    label: 'Auto-test',
    acoes: [
      { tipo: 'auto-test-rapido', titulo: '1 - Teste Rápido de Conexão', desc: 'Verifica conexão TCP com um destino HTTPS, sem medir velocidade.' },
      { tipo: 'auto-test-completo', titulo: '2 - Diagnóstico de Sistema, Espaço e Rede', desc: 'Consulta informações do sistema, espaço em disco e conexão TCP. Não verifica setores ou integridade de arquivos.' }
    ]
  }
}

let acoesImplementadas = []
const ICONES_CATEGORIAS = { sistema: 'fa-computer', impressoras: 'fa-print', rede: 'fa-network-wired', drives: 'fa-hard-drive', armazenamento: 'fa-database', autotest: 'fa-circle-check', 'auto-test': 'fa-circle-check' }
let categoriaAtual = 'sistema'

function toast(msg, duracao = 4500) {
  const el = document.getElementById('toast')
  el.textContent = msg
  el.classList.add('show')
  clearTimeout(el._t)
  el._t = setTimeout(() => el.classList.remove('show'), duracao)
}

function mostrarPagina(pagina, el) {
  document.querySelectorAll('.menu a').forEach((a) => a.classList.remove('active'))
  if (el) el.classList.add('active')
  const tabsEl = document.getElementById('tabs-reparo')
  const cardsEl = document.getElementById('cards-reparo')
  const chamadosArea = document.getElementById('chamados-area')
  const historicoArea = document.getElementById('historico-area')

  if (pagina === 'inicio') {
    tabsEl.style.display = 'flex'
    cardsEl.style.display = 'block'
    chamadosArea.style.display = 'none'
    historicoArea.style.display = 'none'
    renderizarAba(categoriaAtual)
  } else if (pagina === 'chamados') {
    tabsEl.style.display = 'none'
    cardsEl.style.display = 'none'
    chamadosArea.style.display = 'block'
    historicoArea.style.display = 'none'
    carregarChamadosAgente()
  } else if (pagina === 'historico') {
    tabsEl.style.display = 'none'
    cardsEl.style.display = 'none'
    chamadosArea.style.display = 'none'
    historicoArea.style.display = 'block'
    carregarHistoricoAgente()
  }
}

function renderizarAba(categoriaId) {
  categoriaAtual = categoriaId
  document.getElementById('page-title').textContent = REPARO_CATEGORIAS[categoriaId].label
  const tabsEl = document.getElementById('tabs-reparo')
  const cardsEl = document.getElementById('cards-reparo')

  tabsEl.innerHTML = Object.entries(REPARO_CATEGORIAS).map(([id, cat]) => `
    <button class="${id === categoriaId ? 'active' : ''}" onclick="renderizarAba('${id}')"><i class="fa-solid ${ICONES_CATEGORIAS[id] || "fa-circle-check"}" aria-hidden="true"></i>${cat.label}</button>
  `).join('')

  cardsEl.innerHTML = REPARO_CATEGORIAS[categoriaId].acoes.map((acao) => {
    return `
      <div class="card repair-card">
        <div class="repair-copy">
          <div class="repair-symbol" aria-hidden="true"><i class="fa-solid ${ICONES_CATEGORIAS[categoriaId] || 'fa-circle-check'}"></i></div>
          <div>
          <h3>${acao.titulo}</h3>
          <p>${acao.desc}</p>
          <div class="repair-note"><i class="fa-solid fa-shield-halved" aria-hidden="true"></i>Você confirma a ação antes de executar.</div>
        </div></div>
        <button class="btn-entrar" data-tipo="${acao.tipo}" ${acoesImplementadas.includes(acao.tipo) ? '' : 'disabled'}>Executar ação</button>
      </div>
    `
  }).join('')

  ativarBotoes()
}

function ativarBotoes() {
  document.querySelectorAll('[data-tipo]').forEach((botao) => {
    botao.addEventListener('click', async () => {
      const tipo = botao.dataset.tipo
      botao.disabled = true
      const textoOriginal = botao.textContent
      botao.textContent = 'Executando...'
      try {
        const resultado = await window.agente.executarAcao(tipo)
        const estado = resultado?.cancelado ? 'Ação cancelada.' : resultado?.resultado === 'sucesso' ? 'Ação concluída.' : 'Ação não concluída.'
        const salvamento = resultado?.salvoLocalmente === false ? ' Não foi possível salvar o resultado.' :
          resultado?.salvoLocalmente ? ' Resultado salvo; consulte o envio no histórico.' : ''
        toast(estado + salvamento)
        abrirModalDetalhes(tipo, estado + salvamento + '\n\n' + (resultado?.detalhes || 'Sem detalhes retornados.'))
      } catch (e) {
        toast('⚠️ ' + e.message)
        abrirModalDetalhes(tipo, e.message)
      } finally {
        botao.disabled = false
        botao.textContent = textoOriginal
      }
    })
  })
}

function abrirModalDetalhes(tipo, texto) {
  const modal = document.getElementById('modal-detalhes')
  const title = document.getElementById('modal-titulo')
  const body = document.getElementById('modal-detalhes-texto')
  title.textContent = tipo.replace(/-/g, ' ')
  body.textContent = texto || 'O processo foi concluído com retorno vazio.'
  modal.classList.add('aberto')
}

function abrirChatFlutuante() {
  const chat = document.getElementById('chat-flutuante')
  if (!chat) return
  chat.classList.add('aberto')
  if (typeof carregarChatAgente === 'function') carregarChatAgente()
  const input = document.getElementById('chat-input')
  if (input) setTimeout(() => input.focus(), 25)
}

function fecharChatFlutuante() {
  const chat = document.getElementById('chat-flutuante')
  if (!chat) return
  chat.classList.remove('aberto')
}

async function iniciar() {
  const usuario = await window.agente.usuarioLogado()
  document.getElementById('nome-usuario').textContent = usuario ? usuario.nome : ''
  acoesImplementadas = await window.agente.acoesImplementadas()
  renderizarAba(categoriaAtual)
}

document.getElementById('btn-suporte-online').addEventListener('click', () => {
  abrirChatFlutuante()
})
document.getElementById('chat-fechar').addEventListener('click', () => fecharChatFlutuante())
document.getElementById('modal-fechar').addEventListener('click', () => {
  document.getElementById('modal-detalhes').classList.remove('aberto')
})

window.mostrarPagina = mostrarPagina
window.renderizarAba = renderizarAba
window.abrirChatFlutuante = abrirChatFlutuante
window.fecharChatFlutuante = fecharChatFlutuante

iniciar()
