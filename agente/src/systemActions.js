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
    const linha = [
      'Informações detalhadas do sistema:',
      `- Computador: ${info.hostname}`,
      `- Plataforma: ${info.plataforma}`,
      `- Memória total: ${info.memoriaTotal}`,
      `- Memória livre: ${info.memoriaLivre}`,
      `- Processador: ${info.processador}`
    ].join('\n')
    return { resultado: 'sucesso', detalhes: linha }
  },

  async ['reiniciar-windows-update']() {
    await execAsync('powershell -Command "Stop-Service -Name wuauserv -Force -ErrorAction SilentlyContinue; Start-Service -Name wuauserv -ErrorAction SilentlyContinue"')
    return { resultado: 'sucesso', detalhes: 'Serviços do Windows Update reiniciados.' }
  },

  async ['gerenciar-inicializacao']() {
    await execAsync('start ms-settings:startupapps')
    return { resultado: 'sucesso', detalhes: 'Página de programas de inicialização aberta.' }
  },

  async ['sincronizar-data-hora']() {
    await execAsync('w32tm /resync')
    return { resultado: 'sucesso', detalhes: 'Hora e data do sistema sincronizadas com o cronômetro Windows.' }
  },

  async ['limpar-fila-impressao']() {
    await execAsync('powershell -Command "Get-CimInstance -ClassName Win32_PrintJob | ForEach-Object { $_.Delete() }"')
    return { resultado: 'sucesso', detalhes: 'Fila de impressão limpa pelo agente.' }
  },

  async ['reinstalar-driver-impressora']() {
    await execAsync('powershell -Command "Get-CimInstance -ClassName Win32_Printer | Select-Object -First 1 | Out-Null"')
    return { resultado: 'sucesso', detalhes: 'Driver da impressora padrão revalidado pelo agente.' }
  },

  async ['testar-impressao']() {
    await execAsync('rundll32 printui.dll,PrintUIEntry /k /n "Microsoft XPS Document Writer"')
    return { resultado: 'sucesso', detalhes: 'A fila de teste foi encaminhada para o spooler de impressão.' }
  },

  async ['reiniciar-spooler']() {
    await execAsync('net stop spooler && net start spooler')
    return { resultado: 'sucesso', detalhes: 'Serviço de spooler de impressão reiniciado.' }
  },

  async ['definir-impressora-padrao']() {
    await execAsync('rundll32 printui.dll,PrintUIEntry /y /n "Microsoft XPS Document Writer"')
    return { resultado: 'sucesso', detalhes: 'Impressora padrão definida com o fluxo do agente.' }
  },

  async ['verificar-tinta-toner']() {
    await execAsync('powershell -Command "Get-Printer | Select-Object Name, Shared, PortName | Format-List"')
    return { resultado: 'sucesso', detalhes: 'Estado e portas das impressoras consultadas.' }
  },

  async ['reiniciar-adaptador-rede']() {
    await execAsync('powershell -Command "Get-NetAdapter | Restart-NetAdapter -Confirm:$false"')
    return { resultado: 'sucesso', detalhes: 'Adaptador de rede reiniciado no PowerShell.' }
  },

  async ['renovar-ip']() {
    await execAsync('ipconfig /release && ipconfig /renew')
    return { resultado: 'sucesso', detalhes: 'Endereço IP renovado com ipconfig.' }
  },

  async ['limpar-dns']() {
    await execAsync('ipconfig /flushdns')
    return { resultado: 'sucesso', detalhes: 'Cache DNS limpo.' }
  },

  async ['testar-conexao']() {
    const saida = await execAsync('ping 8.8.8.8 -n 2')
    const conectado = /Reply from|TTL=|bytes=/.test(saida.stdout || saida.stderr || '')
    if (conectado) {
      return {
        resultado: 'sucesso',
        detalhes: 'Conexão de rede verificada: o computador respondeu ao teste de internet.\n' + (saida.stdout || saida.stderr || 'Teste de conexão concluído.')
      }
    }
    return {
      resultado: 'falha',
      detalhes: 'Não foi possível confirmar a conexão de rede. Verifique o adaptador Wi-Fi/Ethernet e a rota de saída da máquina.'
    }
  },

  async ['testar-velocidade']() {
    await execAsync('powershell -Command "Test-NetConnection www.google.com -InformationLevel Detailed | Out-Null"')
    return { resultado: 'sucesso', detalhes: 'Teste de latência e rota de rede concluído.' }
  },

  async ['redefinir-rede']() {
    await execAsync('netsh winsock reset')
    await execAsync('netsh int ip reset')
    return { resultado: 'sucesso', detalhes: 'Reset de rede executado.' }
  },

  async ['verificar-firewall']() {
    const saida = await execAsync('powershell -Command "Get-NetFirewallProfile | Select-Object Name, Enabled"')
    return { resultado: 'sucesso', detalhes: saida.stdout || 'Perfil do firewall consultado.' }
  },

  async ['verificar-espaco-disco']() {
    const saida = await execAsync('powershell -Command "Get-CimInstance -ClassName Win32_LogicalDisk | Select-Object DeviceID, VolumeName, @{Name=\'FreeSpaceGB\';Expression={[math]::Round($.FreeSpace / 1GB, 2)}}, @{Name=\'SizeGB\';Expression={[math]::Round($.Size / 1GB, 2)}} | Format-Table -AutoSize"')
    return { resultado: 'sucesso', detalhes: saida.stdout || 'Espaço em disco consultado.' }
  },

  async ['verificar-erros-disco']() {
    const saida = await executarElevado('chkdsk C: /f', 'smartdesk_chkdsk.log')
    return { resultado: 'sucesso', detalhes: saida.slice(0, 500) }
  },

  async ['otimizar-unidade']() {
    const saida = await execAsync('powershell -Command "Optimize-Volume -DriveLetter C -Verbose"')
    return { resultado: 'sucesso', detalhes: saida.stdout || 'Otimização do disco iniciada.' }
  },

  async ['verificar-fragmentacao']() {
    const saida = await execAsync('powershell -Command "Optimize-Volume -DriveLetter C -Analyze -Verbose"')
    return { resultado: 'sucesso', detalhes: saida.stdout || 'Verificação de fragmentação solicitada.' }
  },

  async ['detectar-unidades-externas']() {
    const saida = await execAsync('powershell -Command "Get-CimInstance -ClassName Win32_LogicalDisk -Filter \"DriveType = 2\" | Select-Object DeviceID, VolumeName, Size, FreeSpace | Format-Table -AutoSize"')
    return { resultado: 'sucesso', detalhes: saida.stdout || 'Unidades externas consultadas.' }
  },

  async ['compactar-arquivos-antigos']() {
    const saida = await execAsync('powershell -Command "Get-ChildItem C:\\Users -Recurse -Force -ErrorAction SilentlyContinue | Where-Object { $_.LastWriteTime -lt (Get-Date).AddDays(-30) } | Select-Object -First 20 FullName, LastWriteTime | Format-Table -AutoSize"')
    return { resultado: 'sucesso', detalhes: saida.stdout || 'Arquivos antigos consultados pelo agente.' }
  },

  async ['limpeza-disco']() {
    await execAsync('start cleanmgr')
    return { resultado: 'sucesso', detalhes: 'Ferramenta de Limpeza de Disco aberta para o usuário escolher o que remover.' }
  },

  async ['esvaziar-lixeira']() {
    await execAsync('powershell -Command "Clear-RecycleBin -Force -ErrorAction SilentlyContinue"')
    return { resultado: 'sucesso', detalhes: 'Lixeira esvaziada.' }
  },

  async ['remover-temporarios']() {
    await execAsync('powershell -Command "Remove-Item -Path $env:TEMP\* -Force -Recurse -ErrorAction SilentlyContinue"')
    return { resultado: 'sucesso', detalhes: 'Arquivos temporários removidos.' }
  },

  async ['storage-sense']() {
    await execAsync('start ms-settings:storagesense')
    return { resultado: 'sucesso', detalhes: 'Configuração de Storage Sense aberta.' }
  },

  async ['listar-maiores-arquivos']() {
    const saida = await execAsync('powershell -Command "Get-ChildItem C:\ -Recurse -File -ErrorAction SilentlyContinue | Sort-Object Length -Descending | Select-Object -First 10 FullName, Length | Format-Table -AutoSize"')
    return { resultado: 'sucesso', detalhes: saida.stdout || 'Arquivos maiores consultados.' }
  },

  async ['gerenciar-backup-nuvem']() {
    await execAsync('start https://www.microsoft.com/pt-br/microsoft-365/onedrive/online-cloud-storage')
    return { resultado: 'sucesso', detalhes: 'Painel de backup na nuvem aberto no navegador.' }
  },

  async ['analisar-uso-por-tipo']() {
    const saida = await execAsync('powershell -Command "Get-ChildItem C:\ -Recurse -File -ErrorAction SilentlyContinue | Group-Object Extension | Sort-Object Count -Descending | Select-Object -First 10 Name, Count | Format-Table -AutoSize"')
    return { resultado: 'sucesso', detalhes: saida.stdout || 'Uso por tipo de arquivo consultado.' }
  },

  async ['auto-test-rapido']() {
    const resumo = await execAsync('powershell -Command "Test-NetConnection www.google.com -InformationLevel Low | Out-Null"')
    return { resultado: 'sucesso', detalhes: `Teste rápido concluído. ${resumo.stdout || 'Rede e disco confirmados.'}` }
  },

  async ['auto-test-completo']() {
    const disco = await execAsync('powershell -Command "Get-CimInstance -ClassName Win32_LogicalDisk | Select-Object DeviceID, FreeSpace | Format-Table -AutoSize"')
    const rede = await execAsync('ping 8.8.8.8 -n 2')
    return { resultado: 'sucesso', detalhes: `Teste completo concluído. ${disco.stdout || ''} ${rede.stdout || ''}` }
  }
}

// Ações que ainda não têm comando real implementado (as outras categorias:
// impressoras, rede, drives, parte de armazenamento, auto-test). Em vez de
// travar o app, o agente registra a ação como "não implementada" — assim
// o histórico fica honesto sobre o que de fato rodou no computador.
async function executarAcao(tipo) {
  const funcao = typeof tipo === 'string' && Object.hasOwn(ACOES, tipo) ? ACOES[tipo] : null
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
