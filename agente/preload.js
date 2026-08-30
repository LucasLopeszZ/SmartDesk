const { contextBridge, ipcRenderer } = require('electron')

// A página web (frontend/usuario/app.js) checa "if (window.agente)" pra
// saber se está rodando dentro do Electron ou só no navegador comum.
contextBridge.exposeInMainWorld('agente', {
  executarAcao: (tipo) => ipcRenderer.invoke('executar-acao', tipo),
  acoesImplementadas: () => ipcRenderer.invoke('acoes-implementadas')
})
