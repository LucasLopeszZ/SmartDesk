const { API_BASE_URL, sessao } = require('./config')

// Wrapper de chamadas à API — mesma ideia do shared/api.js do frontend
// web, só que rodando no processo principal do Electron (Node), não no
// navegador. Node 18+ já tem fetch nativo, não precisa instalar nada.
async function api(caminho, opcoes = {}) {
  const resposta = await fetch(`${API_BASE_URL}${caminho}`, {
    ...opcoes,
    headers: {
      'Content-Type': 'application/json',
      ...(sessao.token ? { Authorization: `Bearer ${sessao.token}` } : {}),
      ...opcoes.headers
    },
    body: opcoes.body ? JSON.stringify(opcoes.body) : undefined
  })

  const dados = await resposta.json().catch(() => ({}))
  if (!resposta.ok) {
    throw new Error(dados.erro || `Erro ${resposta.status}`)
  }
  return dados
}

async function login(email, senha) {
  const resposta = await api('/auth/login', { method: 'POST', body: { email, senha } })
  sessao.salvar(resposta.access_token, resposta.usuario)
  return resposta.usuario
}

// Registra no histórico que uma ação de reparo foi executada — chamado
// depois que o comando de sistema já rodou de verdade.
function registrarProcedimento(tipo, resultado, detalhes) {
  return api('/procedimentos', { method: 'POST', body: { tipo, resultado, detalhes } })
}

module.exports = { login, registrarProcedimento }
