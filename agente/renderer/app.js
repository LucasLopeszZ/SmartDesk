// ============================================================
// Mesmas categorias/ações do frontend web (frontend/usuario/app.js) —
// mantidas iguais nos dois lugares de propósito, pra interface do
// agente e a da web nunca ficarem desalinhadas.
// ============================================================
const REPARO_CATEGORIAS = {
  sistema: {
    label: 'Sistema',
    acoes: [
      { tipo: 'reiniciar', titulo: '1 - Reiniciar CPU',
        desc: 'Reinicia o sistema para correção de problemas na inicialização.' },
      { tipo: 'atualizacao', titulo: '2 - Atualização de Sistema',
        desc: 'Verifica se o Windows está desatualizado e instala correções.' },
      { tipo: 'reparo-sistema', titulo: '3 - Reparo do Sistema',
        desc: 'Verifica se algum arquivo importante do sistema foi danificado e tenta consertar.' },
      { tipo: 'correcao-imagem', titulo: '4 - Correção de Imagem',
        desc: 'Corrige problemas mais graves na base do Windows.' },
      { tipo: 'info-sistema', titulo: '5 - Informações do Sistema',
        desc: 'Mostra versão do Windows, memória RAM, processador e tipo de sistema.' },
      { tipo: 'reiniciar-windows-update', titulo: '6 - Reiniciar Serviços do Windows Update',
        desc: 'Reinicia os serviços de atualização quando ela trava.' },
      { tipo: 'gerenciar-inicializacao', titulo: '7 - Gerenciar Programas de Inicialização',
        desc: 'Lista e permite desativar programas que abrem junto com o Windows.' },
      { tipo: 'sincronizar-data-hora', titulo: '8 - Sincronizar Data e Hora',
        desc: 'Corrige a data/hora do sistema quando ela fica errada.' }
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
        desc: 'Reinicia o serviço do Windows responsável por gerenciar impressões.' },
      { tipo: 'definir-impressora-padrao', titulo: '5 - Definir Impressora Padrão',
        desc: 'Escolhe qual impressora deve ser usada automaticamente.' },
      { tipo: 'verificar-tinta-toner', titulo: '6 - Verificar Nível de Tinta/Toner',
        desc: 'Mostra o nível estimado de tinta ou toner restante.' }
    ]
  },
  rede: {
    label: 'Rede',
    acoes: [
      { tipo: 'reiniciar-adaptador-rede', titulo: '1 - Reiniciar Adaptador de Rede',
        desc: 'Desativa e reativa a placa de rede.' },
      { tipo: 'renovar-ip', titulo: '2 - Renovar Endereço IP',
        desc: 'Libera e renova o IP da máquina.' },
      { tipo: 'limpar-dns', titulo: '3 - Limpar Cache DNS',
        desc: 'Limpa o cache de DNS.' },
      { tipo: 'testar-conexao', titulo: '4 - Testar Conexão',
        desc: 'Verifica se a máquina consegue acessar a internet.' },
      { tipo: 'testar-velocidade', titulo: '5 - Testar Velocidade da Internet',
        desc: 'Mede a velocidade de download/upload.' },
      { tipo: 'redefinir-rede', titulo: '6 - Redefinir Configurações de Rede',
        desc: 'Reset completo dos adaptadores de rede.' },
      { tipo: 'verificar-firewall', titulo: '7 - Verificar Firewall/Antivírus',
        desc: 'Checa se algo está bloqueando a conexão.' }
    ]
  },
  drives: {
    label: 'Drives',
    acoes: [
      { tipo: 'verificar-espaco-disco', titulo: '1 - Verificar Espaço em Disco',
        desc: 'Mostra o espaço livre e usado em cada unidade.' },
      { tipo: 'verificar-erros-disco', titulo: '2 - Verificar Erros do Disco',
        desc: 'Procura por setores danificados ou erros.' },
      { tipo: 'otimizar-unidade', titulo: '3 - Otimizar Unidade',
        desc: 'Desfragmenta ou otimiza a unidade.' },
      { tipo: 'verificar-fragmentacao', titulo: '4 - Verificar Fragmentação do Disco',
        desc: 'Mostra o nível de fragmentação.' },
      { tipo: 'detectar-unidades-externas', titulo: '5 - Detectar Unidades Externas Conectadas',
        desc: 'Lista pen drives e HDs externos conectados.' },
      { tipo: 'compactar-arquivos-antigos', titulo: '6 - Compactar Arquivos Antigos',
        desc: 'Compacta arquivos pouco usados.' }
    ]
  },
  armazenamento: {
    label: 'Armazenamento',
    acoes: [
      { tipo: 'limpeza-disco', titulo: '1 - Limpeza de Disco',
        desc: 'Remove arquivos temporários, cache e lixeira.' },
      { tipo: 'esvaziar-lixeira', titulo: '2 - Esvaziar Lixeira',
        desc: 'Apaga definitivamente os arquivos da lixeira.' },
      { tipo: 'remover-temporarios', titulo: '3 - Remover Arquivos Temporários',
        desc: 'Limpa a pasta de arquivos temporários.' },
      { tipo: 'storage-sense', titulo: '4 - Ativar Storage Sense',
        desc: 'Liga a limpeza automática do Windows.' },
      { tipo: 'listar-maiores-arquivos', titulo: '5 - Listar Maiores Arquivos e Programas',
        desc: 'Mostra o que está ocupando mais espaço.' },
      { tipo: 'gerenciar-backup-nuvem', titulo: '6 - Gerenciar Backup na Nuvem',
        desc: 'Move arquivos grandes e pouco usados pra nuvem.' },
      { tipo: 'analisar-uso-por-tipo', titulo: '7 - Analisar Uso por Tipo de Arquivo',
        desc: 'Mostra quanto espaço cada tipo de arquivo ocupa.' }
    ]
  },
  'auto-test': {
    label: 'Auto-test',
    acoes: [
      { tipo: 'auto-test-rapido', titulo: '1 - Teste Rápido',
        desc: 'Verifica só o essencial: rede e espaço em disco.' },
      { tipo: 'auto-test-completo', titulo: '2 - Teste Completo',
        desc: 'Roda uma verificação geral: rede, disco, memória e atualizações.' }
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

function renderizarAba(categoriaId) {
  categoriaAtual = categoriaId
  const tabsEl = document.getElementById('tabs-reparo')
  const cardsEl = document.getElementById('cards-reparo')

  tabsEl.innerHTML = Object.entries(REPARO_CATEGORIAS).map(([id, cat]) => `
    <button class="${id === categoriaId ? 'active' : ''}" onclick="renderizarAba('${id}')">${cat.label}</button>
  `).join('')

  cardsEl.innerHTML = REPARO_CATEGORIAS[categoriaId].acoes.map((acao) => {
    const ehReal = acoesImplementadas.includes(acao.tipo)
    return `
      <div class="card">
        <div>
          <h3>${acao.titulo} ${ehReal ? '<span class="badge-real">executa no PC</span>' : ''}</h3>
          <p>${acao.desc}</p>
        </div>
        <button class="btn-entrar" data-tipo="${acao.tipo}">Entrar</button>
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
        if (resultado.avisoSincronizacao) {
          toast(`⚠️ Ação executada, mas sem conexão com o servidor agora.`)
        } else if (resultado.resultado === 'sucesso') {
          toast(`✅ Concluído: ${resultado.detalhes}`)
        } else {
          toast(`⚠️ ${resultado.detalhes}`)
        }
      } catch (e) {
        toast('⚠️ ' + e.message)
      } finally {
        botao.disabled = false
        botao.textContent = textoOriginal
      }
    })
  })
}

async function iniciar() {
  const usuario = await window.agente.usuarioLogado()
  document.getElementById('nome-usuario').textContent = usuario ? usuario.nome : ''
  acoesImplementadas = await window.agente.acoesImplementadas()
  renderizarAba(categoriaAtual)
}

document.getElementById('btn-sair').addEventListener('click', () => window.agente.sair())

iniciar()
