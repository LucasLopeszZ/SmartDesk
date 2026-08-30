const { app, BrowserWindow, ipcMain } = require('electron')
const path = require('path')
const { executarAcao, ACOES_IMPLEMENTADAS } = require('./src/systemActions')

// O agente agora só abre a mesma interface web que roda no navegador
// (servida pelo backend Flask) — nada de tela duplicada. A URL pode ser
// trocada por variável de ambiente se o backend rodar em outra máquina.
const APP_URL = process.env.SMARTDESK_APP_URL || 'http://localhost:3000'

let janela

function criarJanela() {
  janela = new BrowserWindow({
    width: 1000,
    height: 700,
    icon: path.join(__dirname, 'logo.ico'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  })
  janela.loadURL(`${APP_URL}/login.html`)
}

app.whenReady().then(criarJanela)

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

// ------------------------------------------------------------------
// Únicas duas coisas que o agente adiciona sobre a versão web pura:
// 1) executar o comando de verdade no Windows
// 2) informar a própria página quais ações têm execução real (pra
//    mostrar a etiqueta "executa no PC" nos cards certos)
// A página (frontend/usuario/app.js) decide sozinha, ao detectar
// window.agente, se deve chamar isso ou só registrar como no navegador.
// ------------------------------------------------------------------
ipcMain.handle('executar-acao', async (event, tipo) => executarAcao(tipo))
ipcMain.handle('acoes-implementadas', () => ACOES_IMPLEMENTADAS)
