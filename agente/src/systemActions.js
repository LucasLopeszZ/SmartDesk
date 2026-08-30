const { exec } = require('child_process')
const util = require('util')
const os = require('os')
const path = require('path')
const fs = require('fs')

const execAsync = util.promisify(exec)

// Comandos como SFC e DISM exigem privilégio de administrador. A técnica
// aqui é: abrir um PowerShell elevado (isso dispara o alerta do UAC pro
// usuário aceitar), redirecionar a saída pra um arquivo de log, esperar
// terminar (-Wait) e então ler esse arquivo de volta no processo normal.
async function executarElevado(comando, nomeArquivoLog) {
  const logPath = path.join(os.tmpdir(), nomeArquivoLog)
  const comandoInterno = `${comando} *> '${logPath}'`
  const comandoElevado = `powershell -Command "Start-Process powershell -ArgumentList '-NoProfile -Command \\"${comandoInterno}\\"' -Verb RunAs -Wait"`

  await execAsync(comandoElevado)

  try {
    return fs.readFileSync(logPath, 'utf8')
  } catch {
    return '(sem saída capturada — o usuário pode ter cancelado a permissão de administrador)'
  }
}

// ------------------------------------------------------------------
// Cada função aqui corresponde a um "tipo" da lista REPARO_CATEGORIAS
// do frontend web (frontend/usuario/app.js) — os nomes precisam bater
// pra o histórico mostrar a ação certa dos dois lados.
// ------------------------------------------------------------------
const ACOES = {
  async reiniciar() {
    await execAsync('shutdown /r /t 5')
    return { resultado: 'sucesso', detalhes: 'Reinício do sistema agendado para 5 segundos.' }
  },

  async atualizacao() {
    // Abre a tela de Windows Update — não precisa de admin.
    await execAsync('start ms-settings:windowsupdate')
    return { resultado: 'sucesso', detalhes: 'Tela de Atualização do Windows aberta para o usuário verificar.' }
  },

  async ['reparo-sistema']() {
    const saida = await executarElevado('sfc /scannow', 'smartdesk_sfc.log')
    return { resultado: 'sucesso', detalhes: saida.slice(0, 500) }
  },

  async ['correcao-imagem']() {
    const saida = await executarElevado('DISM /Online /Cleanup-Image /RestoreHealth', 'smartdesk_dism.log')
    return { resultado: 'sucesso', detalhes: saida.slice(0, 500) }
  },

  async ['info-sistema']() {
    const info = {
      hostname: os.hostname(),
      plataforma: `${os.type()} ${os.release()} (${os.arch()})`,
      memoriaTotal: `${(os.totalmem() / 1024 ** 3).toFixed(1)} GB`,
      memoriaLivre: `${(os.freemem() / 1024 ** 3).toFixed(1)} GB`,
      processador: os.cpus()[0]?.model || 'desconhecido'
    }
    return { resultado: 'sucesso', detalhes: JSON.stringify(info) }
  },

  async ['limpeza-disco']() {
    await execAsync('start cleanmgr')
    return { resultado: 'sucesso', detalhes: 'Ferramenta de Limpeza de Disco aberta para o usuário escolher o que remover.' }
  },

  async ['esvaziar-lixeira']() {
    await execAsync('powershell -Command "Clear-RecycleBin -Force -ErrorAction SilentlyContinue"')
    return { resultado: 'sucesso', detalhes: 'Lixeira esvaziada.' }
  }
}

// Ações que ainda não têm comando real implementado (as outras categorias:
// impressoras, rede, drives, parte de armazenamento, auto-test). Em vez de
// travar o app, o agente registra a ação como "não implementada" — assim
// o histórico fica honesto sobre o que de fato rodou no computador.
async function executarAcao(tipo) {
  const funcao = ACOES[tipo]
  if (!funcao) {
    return {
      resultado: 'falha',
      detalhes: 'Esta ação ainda não tem execução real implementada nesta versão do agente.'
    }
  }
  try {
    return await funcao()
  } catch (erro) {
    return { resultado: 'falha', detalhes: String(erro.message || erro) }
  }
}

module.exports = { executarAcao, ACOES_IMPLEMENTADAS: Object.keys(ACOES) }
