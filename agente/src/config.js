// Render e o destino padrao; variaveis de ambiente permitem desenvolvimento local.
const API_BASE_URL = (process.env.SMARTDESK_API_URL || ((process.env.SMARTDESK_APP_URL || 'https://smartdesk-071s.onrender.com').replace(/\/$/, '') + '/api')).replace(/\/$/, '')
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
