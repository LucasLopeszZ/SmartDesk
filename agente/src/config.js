// Configuração central do agente. A URL da API pode ser sobrescrita por
// variável de ambiente — útil se o backend rodar em outro computador da
// rede em vez de localhost.
const API_BASE_URL = process.env.SMARTDESK_API_URL || 'http://localhost:3000/api'

// "Sessão" simples em memória (o agente fica aberto o tempo todo, então
// não precisa persistir em disco por enquanto — perde o login se fechar
// o programa, o que é aceitável pra esse estágio do projeto).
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
