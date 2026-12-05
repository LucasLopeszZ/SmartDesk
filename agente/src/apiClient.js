const { API_BASE_URL, sessao } = require('./config')
async function api(caminho, opcoes = {}) {
  const { token = sessao.token, timeoutMs = 90000, ...request } = opcoes
  let resposta
  try {
    resposta = await fetch(API_BASE_URL + caminho, {
      ...request, signal: AbortSignal.timeout(timeoutMs),
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
      body: request.body ? JSON.stringify(request.body) : undefined
    })
  } catch { throw new Error('Servidor indisponivel. Os registros locais permanecem salvos.') }
  const dados = await resposta.json().catch(() => ({}))
  if (!resposta.ok) throw Object.assign(new Error(dados.erro || 'Falha na API: ' + resposta.status), { status: resposta.status })
  return dados
}
async function login(email, senha) {
  if (typeof email !== 'string' || typeof senha !== 'string') throw new Error('Credenciais invalidas')
  return api('/auth/login', { method: 'POST', token: null, body: { email, senha } })
}
module.exports = { api, login }
