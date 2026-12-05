const { contextBridge, ipcRenderer } = require('electron')
contextBridge.exposeInMainWorld('agente', {
  login: (email, senha) => ipcRenderer.invoke('login', email, senha),
  continuarOffline: () => ipcRenderer.invoke('continuar-offline'),
  usuarioLogado: () => ipcRenderer.invoke('usuario-logado'),
  sair: () => ipcRenderer.invoke('sair'),
  executarAcao: tipo => ipcRenderer.invoke('executar-acao', tipo),
  acoesImplementadas: () => ipcRenderer.invoke('acoes-implementadas'),
  statusOffline: () => ipcRenderer.invoke('status-offline'),
  sincronizar: () => ipcRenderer.invoke('sincronizar'),
  historicoLocal: () => ipcRenderer.invoke('historico-local'),
  criarChamado: body => ipcRenderer.invoke('criar-chamado-local', body),
  abrirPainel: () => ipcRenderer.invoke('abrir-painel'),
  chatContatos: () => ipcRenderer.invoke('chat-contatos'),
  chatHistorico: id => ipcRenderer.invoke('chat-historico', id),
  chatEnviar: (id, texto) => ipcRenderer.invoke('chat-enviar', id, texto)
})
