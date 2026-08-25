// ============================================================
// Camada única de comunicação com o backend. Toda tela (login,
// usuário, técnico) importa este arquivo em vez de usar fetch()
// direto — assim o token vai junto automaticamente e erros
// tratados de um jeito só.
// ============================================================

// Se um dia o backend rodar em outro endereço (ex: servidor real),
// só muda essa constante.
const API_BASE = 'http://localhost:3000/api'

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
    return bruto ? JSON.parse(bruto) : null
  },
  limpar() {
    sessionStorage.removeItem('smartdesk_token')
    sessionStorage.removeItem('smartdesk_usuario')
  },
  estaLogado() {
    return !!this.token()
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
  if (resposta.status === 401) {
    Sessao.limpar()
    window.location.href = '/login.html'
    throw new Error('Sessão expirada')
  }

  const dados = await resposta.json().catch(() => ({}))
  if (!resposta.ok) {
    throw new Error(dados.erro || `Erro ${resposta.status}`)
  }
  return dados
}
