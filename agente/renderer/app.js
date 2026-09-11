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
      { tipo: 'atualizacao', titulo: '2 - Atualização de Sistema', desc: 'Abre a central de Windows Update para analisar e aplicar atualizações.' },
      { tipo: 'reparo-sistema', titulo: '3 - Reparo do Sistema', desc: 'Verifica e tenta corrigir arquivos importantes do Windows.' },
      { tipo: 'correcao-imagem', titulo: '4 - Correção de Imagem', desc: 'Corrige a imagem do sistema Windows quando ela fica corrompida.' },
      { tipo: 'info-sistema', titulo: '5 - Informações do Sistema', desc: 'Mostra a identidade detalhada do computador e do sistema operacional.' },
      { tipo: 'reiniciar-windows-update', titulo: '6 - Reiniciar Serviços do Windows Update', desc: 'Reinicia o serviço de atualização do Windows.' },
      { tipo: 'gerenciar-inicializacao', titulo: '7 - Gerenciar Programas de Inicialização', desc: 'Mostra o que entra com o Windows e ajuda a desativar programas lentos.' },
      { tipo: 'sincronizar-data-hora', titulo: '8 - Sincronizar Data e Hora', desc: 'Corrige a hora e a data do computador quando elas ficam erradas.' }
    ]
  },
  impressoras: {
    label: 'Impressoras',
    acoes: [
      { tipo: 'limpar-fila-impressao', titulo: '1 - Limpar Fila de Impressão', desc: 'Cancela impressões travadas e limpa a fila do serviço de impressão.' },
      { tipo: 'reinstalar-driver-impressora', titulo: '2 - Reinstalar Driver da Impressora', desc: 'Recarrega o driver da impressora mais usada no computador.' },
      { tipo: 'testar-impressao', titulo: '3 - Testar Impressão', desc: 'Envia uma página de teste para confirmar se a impressora responde.' },
      { tipo: 'reiniciar-spooler', titulo: '4 - Reiniciar Spooler de Impressão', desc: 'Reinicia o serviço responsável pelas mensagens de impressão.' },
      { tipo: 'definir-impressora-padrao', titulo: '5 - Definir Impressora Padrão', desc: 'Escolhe a impressora principal para impressão automática.' },
      { tipo: 'verificar-tinta-toner', titulo: '6 - Verificar Nível de Tinta/Toner', desc: 'Consulta a impressora e mostra o estado estimado de tinta ou toner.' }
    ]
  },
  rede: {
    label: 'Rede',
    acoes: [
      { tipo: 'reiniciar-adaptador-rede', titulo: '1 - Reiniciar Adaptador de Rede', desc: 'Reinicia a placa de rede para resolver conexão interrompida.' },
      { tipo: 'renovar-ip', titulo: '2 - Renovar Endereço IP', desc: 'Solicita um novo endereço de rede ao servidor local.' },
      { tipo: 'limpar-dns', titulo: '3 - Limpar Cache DNS', desc: 'Limpa os dados de rede que ajudam a abrir site e serviços.' },
      { tipo: 'testar-conexao', titulo: '4 - Testar Conexão', desc: 'Verifica acesso à internet e mostra se a máquina está conectada.' },
      { tipo: 'testar-velocidade', titulo: '5 - Testar Velocidade da Internet', desc: 'Mede a velocidade de navegação do computador atual.' },
      { tipo: 'redefinir-rede', titulo: '6 - Redefinir Configurações de Rede', desc: 'Reseta regras e adaptadores de rede para o estado padrão.' },
      { tipo: 'verificar-firewall', titulo: '7 - Verificar Firewall/Antivírus', desc: 'Checa se o firewall ou antivírus está bloqueando a rede.' }
    ]
  },
  drives: {
    label: 'Drives',
    acoes: [
      { tipo: 'verificar-espaco-disco', titulo: '1 - Verificar Espaço em Disco', desc: 'Mostra o espaço livre dos discos e unidades do computador.' },
      { tipo: 'verificar-erros-disco', titulo: '2 - Verificar Erros do Disco', desc: 'Procura por erros de setor ou falhas no disco local.' },
      { tipo: 'otimizar-unidade', titulo: '3 - Otimizar Unidade', desc: 'Executa a otimização e desfragmentação do disco.' },
      { tipo: 'verificar-fragmentacao', titulo: '4 - Verificar Fragmentação do Disco', desc: 'Mostra quanto o disco está fragmentado.' },
      { tipo: 'detectar-unidades-externas', titulo: '5 - Detectar Unidades Externas Conectadas', desc: 'Lista pendrives e discos externos conectados.' },
      { tipo: 'compactar-arquivos-antigos', titulo: '6 - Compactar Arquivos Antigos', desc: 'Compacta arquivos antigos e pouco usados do disco.' }
    ]
  },
  armazenamento: {
    label: 'Armazenamento',
    acoes: [
      { tipo: 'limpeza-disco', titulo: '1 - Limpeza de Disco', desc: 'Remove arquivos temporários, cache e itens de lixeira antigos.' },
      { tipo: 'esvaziar-lixeira', titulo: '2 - Esvaziar Lixeira', desc: 'Apaga definitivamente os itens que estão na lixeira.' },
      { tipo: 'remover-temporarios', titulo: '3 - Remover Arquivos Temporários', desc: 'Limpa a pasta de arquivos temporários do sistema.' },
      { tipo: 'storage-sense', titulo: '4 - Ativar Storage Sense', desc: 'Ativa a limpeza automática do Windows para liberar espaço.' },
      { tipo: 'listar-maiores-arquivos', titulo: '5 - Listar Maiores Arquivos e Programas', desc: 'Mostra o que está ocupando mais espaço no disco.' },
      { tipo: 'gerenciar-backup-nuvem', titulo: '6 - Gerenciar Backup na Nuvem', desc: 'Ajuda a mover arquivos importantes para backup na nuvem.' },
      { tipo: 'analisar-uso-por-tipo', titulo: '7 - Analisar Uso por Tipo de Arquivo', desc: 'Mostra como o espaço está distribuído entre fotos, vídeos e documentos.' }
    ]
  },
  'auto-test': {
    label: 'Auto-test',
    acoes: [
      { tipo: 'auto-test-rapido', titulo: '1 - Teste Rápido', desc: 'Confere rapidamente velocidade e conexão de rede.' },
      { tipo: 'auto-test-completo', titulo: '2 - Teste Completo', desc: 'Executa uma verificação geral de rede, disco e sistema.' }
    ]
  }
}

let acoesImplementadas = []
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
  const tabsEl = document.getElementById('tabs-reparo')
  const cardsEl = document.getElementById('cards-reparo')

  tabsEl.innerHTML = Object.entries(REPARO_CATEGORIAS).map(([id, cat]) => `
    <button class="${id === categoriaId ? 'active' : ''}" onclick="renderizarAba('${id}')">${cat.label}</button>
  `).join('')

  cardsEl.innerHTML = REPARO_CATEGORIAS[categoriaId].acoes.map((acao) => {
    return `
      <div class="card">
        <div>
          <h3>${acao.titulo}</h3>
          <p>${acao.desc}</p>
        </div>
        <button class="btn-entrar" data-tipo="${acao.tipo}" ${acoesImplementadas.includes(acao.tipo) ? '' : 'disabled'}>Executar</button>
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
        if (resultado?.avisoSincronizacao) {
          toast('Resultado salvo neste computador; consulte o estado de envio no historico.')
          abrirModalDetalhes(tipo, resultado.detalhes)
        } else if (resultado?.resultado === 'sucesso') {
          toast(`✅ Concluído: ${resultado.detalhes}`)
          abrirModalDetalhes(tipo, resultado.detalhes)
        } else {
          toast(`⚠️ ${resultado?.detalhes || 'Não foi possível concluir a ação.'}`)
          abrirModalDetalhes(tipo, resultado?.detalhes || 'Ação não executada no computador.')
        }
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

document.getElementById('btn-suporte-online').addEventListener('click', () => window.agente.abrirPainel())
document.getElementById('chat-fechar').addEventListener('click', () => fecharChatFlutuante())
document.getElementById('modal-fechar').addEventListener('click', () => {
  document.getElementById('modal-detalhes').classList.remove('aberto')
})

window.mostrarPagina = mostrarPagina
window.renderizarAba = renderizarAba
window.abrirChatFlutuante = abrirChatFlutuante
window.fecharChatFlutuante = fecharChatFlutuante

iniciar()
