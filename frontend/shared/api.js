// ============================================================
// Camada única de comunicação com o backend. Toda tela (login,
// usuário, técnico) importa este arquivo em vez de usar fetch()
// direto — assim o token vai junto automaticamente e erros
// tratados de um jeito só.
// ============================================================

// API na mesma origem da pagina (local ou Render).
const API_BASE = '/api'

const Sessao = {
  salvar(token, usuario) {
    sessionStorage.setItem('smartdesk_token', token)
    sessionStorage.setItem('smartdesk_usuario', JSON.stringify(usuario))
  },
  token() {
    return sessionStorage.getItem('smartdesk_token')
  },
  usuario() {
    const bruto = sessionStorage.getItem('smartdesk_usuario')
    if (!bruto) return null
    try { return JSON.parse(bruto) }
    catch {
      this.limpar()
      return null
    }
  },
  limpar() {
    sessionStorage.removeItem('smartdesk_token')
    sessionStorage.removeItem('smartdesk_usuario')
  },
  estaLogado() {
    return !!this.token() && !!this.usuario()
  },
  irParaLogin() {
    const destino = '/login.html'
    if (typeof window.location.replace === 'function') window.location.replace(destino)
    else window.location.href = destino
  },
  async encerrar() {
    const token = this.token()
    this.limpar()
    if (token) {
      try {
        const resposta = await fetch('/api/auth/logout', {
          method: 'POST', headers: { Authorization: `Bearer ${token}` },
          signal: AbortSignal.timeout(5000)
        })
        if (!resposta.ok) throw new Error('Revogacao nao confirmada')
      } catch {
        window.alert('A sessão foi encerrada neste navegador, mas não foi possível confirmar o encerramento no servidor. O acesso anterior pode continuar válido até expirar.')
      }
    }
    // Substitui a tela protegida no histórico para impedir o retorno pelo botão Voltar.
    this.irParaLogin()
  }
}

// Função central: monta a URL, injeta o header Authorization,
// e já devolve o JSON pronto (ou lança erro com a mensagem da API).
async function api(caminho, opcoes = {}) {
  const resposta = await fetch(`${API_BASE}${caminho}`, {
    ...opcoes,
    headers: {
      'Content-Type': 'application/json',
      ...(Sessao.token() ? { Authorization: `Bearer ${Sessao.token()}` } : {}),
      ...opcoes.headers
    },
    body: opcoes.body ? JSON.stringify(opcoes.body) : undefined
  })

  // Sessão expirou ou token inválido -> manda de volta pro login
  if (resposta.status === 401 && caminho !== '/auth/login') {
    Sessao.limpar()
    Sessao.irParaLogin()
    throw new Error('Sessão expirada')
  }

  const dados = await resposta.json().catch(() => ({}))
  if (!resposta.ok) {
    throw new Error(dados.erro || `Erro ${resposta.status}`)
  }
  return dados
}

// Escapa caracteres que teriam significado especial em HTML, evitando
// que um dado digitado por alguém (título de chamado, nome, etc.) seja
// interpretado como código ao ser inserido via innerHTML. Toda vez que
// um valor que veio de um input de usuário entra num template `${...}`
// dentro de innerHTML, ele passa por aqui primeiro.
function escapeHtml(valor) {
  if (valor === null || valor === undefined) return ''
  return String(valor)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}
