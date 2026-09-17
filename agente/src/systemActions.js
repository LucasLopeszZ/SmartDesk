const { execFile } = require('node:child_process')
const util = require('node:util')
const os = require('node:os')
const path = require('node:path')
const fs = require('node:fs')
const execFileAsync = util.promisify(execFile)
const encoded = value => Buffer.from(value, 'utf16le').toString('base64')
const quote = value => "'" + value.replace(/'/g, "''") + "'"

// Check each native exit code, including intermediate steps in a repair.
const nativeHelper = String.raw`
function Invoke-Native {
  param([string]$File, [string[]]$Arguments, [int[]]$Accepted = @(0))
  & $File @Arguments
  $nativeCode = $LASTEXITCODE
  if ($Accepted -notcontains $nativeCode) { throw "$File retornou codigo $nativeCode. Consulte a saida acima." }
  if ($nativeCode -eq 3010) { Write-Output 'Operacao concluida; reinicie o Windows para finalizar.' }
}
`
function detalhesErro(error) {
  if (error.killed || error.code === 'ETIMEDOUT') return 'Tempo limite atingido. O processo pode continuar no Windows; verifique antes de repetir.'
  if (error.code === 'ENOENT') return 'Ferramenta do Windows nao encontrada neste computador.'
  return String(error.stderr?.trim() || error.stdout?.trim() || error.message || error).slice(-10000)
}
async function powershell(script, timeout = 120000) {
  const source = "$ErrorActionPreference='Stop'; $ProgressPreference='SilentlyContinue'; [Console]::OutputEncoding=[Text.Encoding]::UTF8; " +
    nativeHelper + '\ntry { & {\n' + script + '\n} } catch { [Console]::Error.WriteLine($_.Exception.Message); exit 1 }'
  return execFileAsync('powershell.exe', ['-NoProfile', '-NonInteractive', '-EncodedCommand', encoded(source)],
    { windowsHide: true, timeout, maxBuffer: 4 * 1024 * 1024, encoding: 'utf8' })
}
async function executarElevado(comando) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'smartdesk-'))
  const log = path.join(dir, 'resultado.txt')
  let keepLog = false
  const inner = "$ErrorActionPreference='Stop'; $ProgressPreference='SilentlyContinue'; " + nativeHelper +
    '\ntry { & {\n' + comando + '\n} *>&1 | Out-File -LiteralPath ' + quote(log) +
    ' -Encoding utf8; exit 0 } catch { $_.Exception.Message | Out-File -LiteralPath ' + quote(log) + ' -Append -Encoding utf8; exit 1 }'
  try {
    await powershell("$p=Start-Process powershell.exe -Verb RunAs -WindowStyle Hidden -Wait -PassThru -ArgumentList @('-NoProfile','-NonInteractive','-EncodedCommand','" + encoded(inner) + "'); if ($p.ExitCode -ne 0) { throw ('Reparo retornou codigo ' + $p.ExitCode) }", 3600000)
    if (!fs.existsSync(log)) throw new Error('Comando terminou sem resultado verificavel.')
    return fs.readFileSync(log, 'utf8').replace(/^\uFEFF/, '').trim()
  } catch (error) {
    keepLog = !!(error.killed || error.code === 'ETIMEDOUT')
    const details = fs.existsSync(log) ? fs.readFileSync(log, 'utf8').slice(-8000) : ''
    throw new Error('Reparo nao concluido. ' + detalhesErro(error) + (details ? '\n' + details : '\nAceite a solicitacao de administrador do Windows para autorizar o reparo.'))
  } finally {
    // An elevated process may still own the log after a timeout.
    if (!keepLog) {
      try { if (fs.existsSync(log)) fs.unlinkSync(log); fs.rmdirSync(dir) } catch { /* cleanup must not mask the repair result */ }
    }
  }
}
async function consulta(script, empty = 'Consulta concluida sem registros.') {
  const { stdout } = await powershell(script)
  return { resultado: 'sucesso', detalhes: stdout.trim() || empty }
}
async function reparo(script, message) {
  const output = await executarElevado(script)
  return { resultado: 'sucesso', detalhes: (message + (output ? '\n' + output : '')).slice(-10000) }
}
async function abrirConfiguracao(uri, message) {
  await powershell('Start-Process -FilePath ' + quote(uri))
  return { resultado: 'sucesso', detalhes: message }
}
const impressoraPadrao = String.raw`
$printer = Get-CimInstance -ClassName Win32_Printer -Filter 'Default = TRUE' | Select-Object -First 1
if (-not $printer) { throw 'Nenhuma impressora padrao configurada. Escolha uma nas configuracoes do Windows.' }
`
const networkScript = String.raw`
$network = Test-NetConnection -ComputerName www.microsoft.com -Port 443 -InformationLevel Detailed -WarningAction SilentlyContinue
[pscustomobject]@{ conectado = [bool]$network.TcpTestSucceeded; destino = 'www.microsoft.com:443'; interface = [string]$network.InterfaceAlias } | ConvertTo-Json -Compress
`
async function testarConexao() {
  const { stdout } = await powershell(networkScript)
  const network = JSON.parse(stdout.trim())
  if (typeof network.conectado !== 'boolean') throw new Error('Resposta de diagnostico de rede invalida.')
  return { resultado: network.conectado ? 'sucesso' : 'falha', detalhes: network.conectado
    ? 'Conexao TCP com ' + network.destino + ' confirmada pela interface ' + network.interface + '.'
    : 'Nao foi possivel conectar a ' + network.destino + '. Verifique rede, DNS, proxy e firewall; este teste isolado nao comprova falta de internet.' }
}
const diskScript = String.raw`Get-CimInstance -ClassName Win32_LogicalDisk -Filter 'DriveType = 3' | Select-Object DeviceID, VolumeName, @{Name='FreeSpaceGB';Expression={[math]::Round($_.FreeSpace / 1GB, 2)}}, @{Name='SizeGB';Expression={[math]::Round($_.Size / 1GB, 2)}} | Format-Table -AutoSize`
const userFiles = String.raw`Get-ChildItem -LiteralPath $env:USERPROFILE -Recurse -File -Force -ErrorAction SilentlyContinue`

// Stable IDs preserve offline history; labels describe the operation actually performed.
const ACOES = {
  async reiniciar() {
    await powershell("Invoke-Native -File shutdown.exe -Arguments @('/r','/t','5')")
    return { resultado: 'sucesso', detalhes: 'Reinicio do Windows agendado para 5 segundos.' }
  },
  atualizacao: () => abrirConfiguracao('ms-settings:windowsupdate', 'Windows Update aberto. Verifique e aplique as atualizacoes na tela do Windows.'),
  'reparo-sistema': () => reparo("Invoke-Native -File sfc.exe -Arguments @('/scannow')", 'Verificacao SFC encerrada. Consulte o diagnostico retornado pelo Windows:'),
  'correcao-imagem': () => reparo("Invoke-Native -File DISM.exe -Arguments @('/Online','/Cleanup-Image','/RestoreHealth') -Accepted @(0,3010)", 'Manutencao da imagem encerrada:'),
  async 'info-sistema'() {
    return { resultado: 'sucesso', detalhes: [
      'Computador: ' + os.hostname(), 'Plataforma: ' + os.type() + ' ' + os.release() + ' (' + os.arch() + ')',
      'Memoria total: ' + (os.totalmem() / 1024 ** 3).toFixed(1) + ' GB',
      'Memoria livre: ' + (os.freemem() / 1024 ** 3).toFixed(1) + ' GB',
      'Processador: ' + (os.cpus()[0]?.model || 'desconhecido')
    ].join('\n') }
  },
  'reiniciar-windows-update': () => reparo('Restart-Service -Name wuauserv -Force', 'Servico Windows Update reiniciado.'),
  'gerenciar-inicializacao': () => abrirConfiguracao('ms-settings:startupapps', 'Configuracoes de inicializacao abertas. Escolha os programas no Windows.'),
  'sincronizar-data-hora': () => reparo("Start-Service -Name W32Time; Invoke-Native -File w32tm.exe -Arguments @('/resync')", 'Solicitacao de sincronizacao de data e hora concluida.'),
  'limpar-fila-impressao': () => reparo(String.raw`
$printers = @(Get-Printer)
if ($printers.Count -eq 0) { throw 'Nenhuma impressora instalada.' }
$removed = 0
foreach ($printer in $printers) {
  foreach ($job in @(Get-PrintJob -PrinterName $printer.Name)) {
    Remove-PrintJob -PrinterName $printer.Name -ID $job.ID -Confirm:$false
    $removed++
  }
}
Write-Output "$removed trabalho(s) de impressao cancelado(s)."
`, 'Limpeza das filas encerrada.'),
  'reinstalar-driver-impressora': () => abrirConfiguracao('ms-settings:printers', 'Configuracoes de impressoras abertas. A reinstalacao exige escolher a impressora e o driver do fabricante; nenhum driver foi reinstalado automaticamente.'),
  'testar-impressao': () => consulta(impressoraPadrao + String.raw`
$result = Invoke-CimMethod -InputObject $printer -MethodName PrintTestPage
if ($result.ReturnValue -ne 0) { throw ('Falha ao enviar pagina de teste. Codigo: ' + $result.ReturnValue) }
Write-Output ('Pagina de teste enviada para ' + $printer.Name + '. Confira a impressao fisica.')
`),
  'reiniciar-spooler': () => reparo('Restart-Service -Name Spooler -Force', 'Servico de impressao reiniciado.'),
  'definir-impressora-padrao': () => abrirConfiguracao('ms-settings:printers', 'Configuracoes abertas. Selecione a impressora desejada e defina-a como padrao no Windows.'),
  'verificar-tinta-toner': () => consulta(String.raw`
$printers = @(Get-CimInstance -ClassName Win32_Printer)
if ($printers.Count -eq 0) { throw 'Nenhuma impressora instalada.' }
$printers | Select-Object Name, Default, PrinterStatus, WorkOffline | Format-Table -AutoSize
Write-Output 'Niveis de tinta e toner dependem do aplicativo do fabricante e nao foram medidos.'
`),
  'reiniciar-adaptador-rede': () => reparo(String.raw`
$adapters = @(Get-NetAdapter -Physical | Where-Object { $_.Status -eq 'Up' })
if ($adapters.Count -eq 0) { throw 'Nenhum adaptador fisico ativo encontrado.' }
$adapters | Restart-NetAdapter -Confirm:$false
`, 'Adaptadores fisicos ativos reiniciados. Aguarde a reconexao.'),
  'renovar-ip': () => reparo("Invoke-Native -File ipconfig.exe -Arguments @('/renew')", 'Renovacao DHCP solicitada. Interfaces com IP fixo nao recebem endereco por DHCP.'),
  'limpar-dns': () => reparo('Clear-DnsClientCache', 'Cache DNS limpo.'),
  'testar-conexao': testarConexao,
  'testar-velocidade': () => consulta(String.raw`
$replies = @(Test-Connection -ComputerName www.microsoft.com -Count 3 -ErrorAction SilentlyContinue)
if ($replies.Count -eq 0) { throw 'Sem resposta ICMP. O destino pode bloquear ping; use Testar Conexao para verificar TCP.' }
$average = ($replies | Measure-Object -Property ResponseTime -Average).Average
Write-Output ('Latencia media ICMP: ' + [math]::Round($average,2) + ' ms; respostas: ' + $replies.Count + '/3. Este teste nao mede velocidade de download ou upload.')
`),
  'redefinir-rede': () => reparo("Invoke-Native -File netsh.exe -Arguments @('winsock','reset'); Invoke-Native -File netsh.exe -Arguments @('int','ip','reset')", 'Configuracoes de rede redefinidas. Reinicie o Windows para aplicar.'),
  'verificar-firewall': () => consulta('Get-NetFirewallProfile | Select-Object Name, Enabled | Format-Table -AutoSize'),
  'verificar-espaco-disco': () => consulta(diskScript),
  'verificar-erros-disco': () => reparo("Invoke-Native -File chkdsk.exe -Arguments @($env:SystemDrive,'/scan') -Accepted @(0,1)", 'Verificacao online do volume encerrada. Consulte o resultado:'),
  'otimizar-unidade': () => reparo('Optimize-Volume -DriveLetter ($env:SystemDrive.Substring(0,1)) -Verbose', 'Otimizacao do volume encerrada.'),
  'verificar-fragmentacao': () => reparo('Optimize-Volume -DriveLetter ($env:SystemDrive.Substring(0,1)) -Analyze -Verbose', 'Analise do volume encerrada.'),
  'detectar-unidades-externas': () => consulta('Get-CimInstance -ClassName Win32_LogicalDisk -Filter "DriveType = 2" | Select-Object DeviceID, VolumeName, Size, FreeSpace | Format-Table -AutoSize', 'Nenhuma unidade removivel encontrada.'),
  'compactar-arquivos-antigos': () => consulta(userFiles + " | Where-Object { $_.LastWriteTime -lt (Get-Date).AddDays(-30) } | Select-Object -First 20 FullName, LastWriteTime | Format-Table -AutoSize; Write-Output 'Listagem do perfil atual; nenhum arquivo foi compactado. Pastas sem permissao foram ignoradas.'"),
  'limpeza-disco': () => abrirConfiguracao('cleanmgr.exe', 'Limpeza de Disco aberta. Escolha no Windows os itens que deseja remover.'),
  'esvaziar-lixeira': () => consulta("Clear-RecycleBin -Force -ErrorAction Stop; Write-Output 'Lixeira esvaziada.'"),
  async 'remover-temporarios'() {
    const script = fs.readFileSync(path.join(__dirname, 'cleanTemporary.ps1'), 'utf8')
    const { stdout } = await powershell('& {\n' + script + '\n} -Root ' + quote(os.tmpdir()))
    const result = JSON.parse(stdout.trim())
    if (!Number.isInteger(result.removed) || !Number.isInteger(result.errors)) throw new Error('Resposta de limpeza invalida.')
    return { resultado: result.errors ? 'falha' : 'sucesso', detalhes: 'Temporarios antigos removidos: ' + result.removed + '. Preservados (recentes ou links): ' + result.skipped + '. Falhas/arquivos em uso: ' + result.errors + '. A pasta temporaria foi preservada.' }
  },
  'storage-sense': () => abrirConfiguracao('ms-settings:storagesense', 'Configuracao do Sensor de Armazenamento aberta. Ative ou ajuste a limpeza automatica no Windows.'),
  'listar-maiores-arquivos': () => consulta(userFiles + " | Sort-Object Length -Descending | Select-Object -First 10 FullName, Length | Format-Table -AutoSize; Write-Output 'Arquivos acessiveis do perfil atual; pastas sem permissao foram ignoradas.'"),
  'gerenciar-backup-nuvem': () => abrirConfiguracao('https://www.microsoft.com/pt-br/microsoft-365/onedrive/online-cloud-storage', 'Pagina do OneDrive aberta. Nenhum backup foi configurado ou enviado automaticamente.'),
  'analisar-uso-por-tipo': () => consulta(userFiles + String.raw` | Group-Object Extension | ForEach-Object { [pscustomobject]@{ Tipo=$_.Name; Arquivos=$_.Count; Bytes=($_.Group | Measure-Object Length -Sum).Sum } } | Sort-Object Bytes -Descending | Select-Object -First 10 | Format-Table -AutoSize; Write-Output 'Perfil atual; pastas sem permissao foram ignoradas.'`),
  'auto-test-rapido': testarConexao,
  async 'auto-test-completo'() {
    const results = []
    for (const tipo of ['info-sistema', 'verificar-espaco-disco', 'testar-conexao']) results.push({ tipo, ...await executarAcao(tipo) })
    return { resultado: results.every(r => r.resultado === 'sucesso') ? 'sucesso' : 'falha',
      detalhes: results.map(r => r.tipo + ' [' + r.resultado + ']\n' + r.detalhes).join('\n\n') }
  }
}
async function executarAcao(tipo) {
  if (typeof tipo !== 'string' || !Object.hasOwn(ACOES, tipo)) return { resultado: 'falha', detalhes: 'Acao nao implementada.' }
  try { return await ACOES[tipo]() }
  catch (error) { return { resultado: 'falha', detalhes: detalhesErro(error) } }
}
module.exports = { executarAcao, ACOES_IMPLEMENTADAS: Object.keys(ACOES) }
