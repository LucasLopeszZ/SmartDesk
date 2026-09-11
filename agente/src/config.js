// Configuração central do agente. A URL da API pode ser sobrescrita por
// variável de ambiente — útil se o backend rodar em outro computador da
// rede em vez de localhost. Padroniza o loopback em 127.0.0.1 para
// evitar o mismatch de resolução IPv4/IPv6 do Windows em fetch().
const API_BASE_URL = (process.env.SMARTDESK_API_URL || ((process.env.SMARTDESK_APP_URL || 'http://127.0.0.1:3000').replace(/\/$/, '') + '/api')).replace(/\/$/, '')
const endpoint = new URL(API_BASE_URL)
if (endpoint.username || endpoint.password || endpoint.search || endpoint.hash || endpoint.pathname !== '/api' ||
    (endpoint.protocol !== 'https:' && !(endpoint.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(endpoint.hostname)))) {
  throw new Error('Configure uma API HTTPS valida (HTTP somente local).')
}

// Sessao ativa em memoria; persistencia protegida controlada por offlineManager.
const sessao = {
  token: null,
  usuario: null,

  salvar(token, usuario) {
    this.token = token
    this.usuario = usuario
  },

  limpar() {
    this.token = null
    this.usuario = null
  },

  estaLogado() {
    return !!this.token
  }
}

module.exports = { API_BASE_URL, sessao }
