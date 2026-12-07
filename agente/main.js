const { app, BrowserWindow, ipcMain, dialog, safeStorage, shell } = require('electron')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const { executarAcao, ACOES_IMPLEMENTADAS } = require('./src/systemActions')
const { api, login } = require('./src/apiClient')
const { sessao, API_BASE_URL } = require('./src/config')
const { createStore } = require('./src/offlineStore')
const { createOfflineManager } = require('./src/offlineManager')
const pages = ['login.html', 'index.html'].map(name => path.join(__dirname, 'renderer', name))
const allowed = new Set(pages.map(file => pathToFileURL(file).href))
let janela, offline, busy = false, sessionVersion = 0
function validarRemetente(event) {
  if (!janela || event.sender !== janela.webContents || event.senderFrame !== janela.webContents.mainFrame || !allowed.has(event.senderFrame.url)) throw new Error('Origem nao autorizada')
}
function handle(name, fn) {
  ipcMain.handle(name, (event, ...args) => { validarRemetente(event); return fn(...args) })
}
// O instalador Squirrel inicia o executável com eventos de instalação/atualização.
if (require('electron-squirrel-startup')) app.quit()
else if (!app.requestSingleInstanceLock()) app.quit()
else app.whenReady().then(() => {
  try {
    offline = createOfflineManager({
      store: createStore(path.join(app.getPath('userData'), 'offline-v1.bin'), safeStorage),
      server: API_BASE_URL, send: api, session: sessao
    })
    janela = new BrowserWindow({ width: 1000, height: 700, icon: path.join(__dirname, 'logo.ico'), webPreferences: {
      preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true
    } })
    janela.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
    for (const name of ['will-navigate', 'will-redirect']) janela.webContents.on(name, (event, url) => { if (!allowed.has(url)) event.preventDefault() })
    janela.webContents.session.setPermissionRequestHandler((_w, _p, cb) => cb(false))
    janela.loadFile(pages[0])
    const timer = setInterval(() => offline.sync().catch(() => {}), 30000)
    timer.unref()
  } catch (e) { dialog.showErrorBox('SmartDesk offline', e.message); app.quit() }
})
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit() })
handle('login', async (email, senha) => {
  const version = sessionVersion
  if (busy) throw new Error(busy === 'login' ? 'Entrada em andamento. Aguarde a resposta do servidor.' : 'Um reparo ainda esta em andamento. Aguarde sua conclusao para entrar.')
  busy = 'login'
  try {
    const result = await login(email, senha)
    if (version !== sessionVersion) throw new Error('Entrada cancelada ao sair.')
    offline.saveLogin(result.access_token, result.usuario)
    janela.loadFile(pages[1])
    offline.sync().catch(() => {})
    return result.usuario
  } finally { busy = false }
})
handle('continuar-offline', () => {
  if (busy) throw new Error(busy === 'login' ? 'Entrada em andamento. Aguarde a resposta do servidor.' : 'Um reparo ainda esta em andamento. Aguarde sua conclusao para entrar.')
  const user = offline.resume()
  janela.loadFile(pages[1])
  return user
})
handle('usuario-logado', () => sessao.usuario)
handle('sair', async () => {
  const token = sessao.token
  offline.logout()
  sessionVersion++
  if (token) {
    try { await api('/auth/logout', { method: 'POST', token, timeoutMs: 5000 }) }
    catch {
      dialog.showErrorBox('Sessão encerrada localmente', 'Não foi possível confirmar o encerramento no servidor. O acesso anterior pode continuar válido até expirar.')
    }
  }
  await janela.loadFile(pages[0])
})
handle('status-offline', () => offline.status())
handle('sincronizar', () => offline.sync())
handle('historico-local', () => offline.history())
handle('abrir-painel', () => shell.openExternal(API_BASE_URL.replace(/\/api$/, '') + '/login.html'))
handle('chat-contatos', () => {
  if (!sessao.usuario) throw new Error('Entre na sua conta.')
  return api('/chat/contatos', { timeoutMs: 15000 })
})
handle('chat-historico', id => {
  if (!sessao.usuario) throw new Error('Entre na sua conta.')
  if (!Number.isInteger(id) || id <= 0) throw new Error('Contato inválido.')
  return api('/chat/historico/' + id, { timeoutMs: 15000 })
})
handle('chat-enviar', (id, texto) => {
  if (!sessao.usuario) throw new Error('Entre na sua conta.')
  if (!Number.isInteger(id) || id <= 0 || typeof texto !== 'string' || !texto.trim() || [...texto.trim()].length > 4000) throw new Error('Contato ou mensagem inválida.')
  return api('/chat/mensagens', { method: 'POST', timeoutMs: 15000, body: { destinatario_id: id, texto: texto.trim() } })
})
handle('criar-chamado-local', (body) => {
  if (!body || typeof body.titulo !== 'string' || body.titulo.trim().length < 3 || body.titulo.length > 200 ||
      !['hardware', 'impressora', 'rede', 'sistema'].includes(body.categoria) ||
      (body.descricao != null && (typeof body.descricao !== 'string' || body.descricao.length > 10000))) throw new Error('Chamado invalido.')
  const id = offline.enqueue('/chamados', { titulo: body.titulo.trim(), categoria: body.categoria, descricao: body.descricao || '' })
  offline.sync().catch(() => {})
  return { id }
})
handle('executar-acao', async tipo => {
  if (!sessao.usuario) throw new Error('Entre na sua conta.')
  if (!ACOES_IMPLEMENTADAS.includes(tipo)) throw new Error('Acao invalida')
  if (busy) throw new Error('Ja existe uma acao em andamento.')
  busy = 'reparo'
  try {
    const { response } = await dialog.showMessageBox(janela, {
      type: 'question', buttons: ['Cancelar', 'Executar'], defaultId: 0, cancelId: 0,
      message: 'Permitir a acao "' + tipo + '" neste computador?',
      detail: 'A acao altera ou consulta este computador. O resultado sera salvo localmente e enviado a sua conta quando houver conexao.'
    })
    if (response !== 1) return { resultado: 'falha', detalhes: 'Cancelado pelo usuario.', cancelado: true }
    if (!sessao.usuario) return { resultado: 'falha', detalhes: 'Acao cancelada ao sair.', cancelado: true }
    // Reserve durable storage BEFORE running a command. Disk failure must stop execution.
    const id = offline.enqueue('/procedimentos', { tipo }, 'running')
    let result
    try { result = await executarAcao(tipo) } catch (e) { result = { resultado: 'falha', detalhes: String(e.message || e) } }
    try { offline.finish(id, result) }
    catch { return { ...result, salvoLocalmente: false, avisoSincronizacao: true, detalhes: String(result.detalhes || '') + ' O resultado nao pode ser salvo; registro marcado como interrompido apos reiniciar o agente. Nao repita automaticamente.' } }
    offline.sync().catch(() => {})
    return { ...result, salvoLocalmente: true, avisoSincronizacao: true }
  } finally { busy = false }
})
handle('acoes-implementadas', () => ACOES_IMPLEMENTADAS)
