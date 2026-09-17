const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const os = require('node:os')
const { execFileSync } = require('node:child_process')
const { load } = require('./helpers/actionsHarness')
const windows = process.platform === 'win32'
const quote = text => "'" + text.replace(/'/g, "''") + "'"
const encode = text => Buffer.from(text, 'utf16le').toString('base64')
function ps(script, env = process.env) {
  try {
    return { code: 0, stdout: execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-EncodedCommand', encode(script)],
      { windowsHide: true, encoding: 'utf8', timeout: 30000, env, stdio: ['ignore', 'pipe', 'pipe'] }).trim() }
  } catch (e) { if (e.status == null) throw e; return { code: e.status, stdout: String(e.stdout), stderr: String(e.stderr) } }
}
const outputMock = String.raw`
function Out-File {
  param([Parameter(ValueFromPipeline=$true)]$InputObject, [string]$LiteralPath, [string]$Encoding, [switch]$Append)
  process { Write-Output $InputObject }
}
`
async function scriptFor(tipo) {
  const a = load(); await a.run(tipo)
  return a.calls[0].elevated || a.calls[0].script
}
test('Windows PowerShell analisa todos os comandos gerados sem executa-los', { skip: !windows }, async () => {
  const a = load()
  for (const name of a.actions) await a.run(name)
  const scripts = a.calls.flatMap(c => [c.script, ...(c.elevated ? [c.elevated] : [])])
  const fixture = fs.mkdtempSync(path.join(os.tmpdir(), 'smartdesk-test-parser-'))
  const input = path.join(fixture, 'scripts.json')
  fs.writeFileSync(input, JSON.stringify(scripts.map(encode)))
  const source = '$scripts=Get-Content -LiteralPath ' + quote(input) + ' -Raw | ConvertFrom-Json; ' + String.raw`
foreach ($source in $scripts) {
  $tokens=$null; $parseErrors=$null
  [void][System.Management.Automation.Language.Parser]::ParseInput([Text.Encoding]::Unicode.GetString([Convert]::FromBase64String($source)), [ref]$tokens, [ref]$parseErrors)
  if ($parseErrors.Count) { $parseErrors | ForEach-Object { Write-Output $_.Message }; exit 1 }
}
Write-Output $scripts.Count
`
  const result = ps(source)
  fs.unlinkSync(input); fs.rmdirSync(fixture)
  assert.equal(result.code, 0, result.stdout + result.stderr)
  assert.ok(Number(result.stdout) >= a.actions.length)
})
test('falha na primeira etapa nativa impede executar a segunda', { skip: !windows }, async () => {
  const source = await scriptFor('redefinir-rede')
  const result = ps(outputMock + String.raw`
function netsh.exe { if ($args[0] -eq 'winsock') { $global:LASTEXITCODE=5; 'FIRST_FAILED' } else { $global:LASTEXITCODE=0; 'SECOND_RAN' } }
` + source)
  assert.equal(result.code, 1)
  assert.match(result.stdout, /codigo 5/)
  assert.doesNotMatch(result.stdout, /SECOND_RAN/)
})
test('DISM 3010 e tratado como conclusao com reinicio necessario', { skip: !windows }, async () => {
  const result = ps(outputMock + "function DISM.exe { $global:LASTEXITCODE=3010; 'fim' }\n" + await scriptFor('correcao-imagem'))
  assert.equal(result.code, 0, result.stdout)
  assert.match(result.stdout, /reinicie/)
})
test('teste de impressao rejeita codigo CIM de falha', { skip: !windows }, async () => {
  const result = ps("function Get-CimInstance { [pscustomobject]@{ Name='Impressora teste' } }; function Invoke-CimMethod { [pscustomobject]@{ ReturnValue=5 } };\n" + await scriptFor('testar-impressao'))
  assert.equal(result.code, 1)
  assert.match(result.stderr, /Codigo: 5/)
})
test('limpeza real limitada a arquivos ficticios preserva raiz, vizinhos, recentes e junction', { skip: !windows }, t => {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'smartdesk-test-clean-'))
  const root = path.join(base, 'Temp'), sibling = path.join(base, 'Temp-other')
  fs.mkdirSync(root); fs.mkdirSync(sibling)
  const old = path.join(root, 'old[1].txt'), recent = path.join(root, 'recent.txt'), outside = path.join(sibling, 'keep.txt')
  for (const file of [old, recent, outside]) fs.writeFileSync(file, 'fixture')
  fs.utimesSync(old, new Date(0), new Date(0))
  fs.symlinkSync(sibling, path.join(root, 'link'), 'junction')
  const script = fs.readFileSync(path.join(__dirname, '../src/cleanTemporary.ps1'), 'utf8')
  const result = ps('& {\n' + script + '\n} -Root ' + quote(root), { ...process.env, TEMP: root, TMP: root })
  assert.equal(result.code, 0, result.stdout + result.stderr)
  const counts = JSON.parse(result.stdout)
  assert.equal(counts.removed, 1)
  assert.equal(counts.errors, 0)
  assert.equal(fs.existsSync(old), false)
  for (const file of [root, recent, outside, path.join(root, 'link')]) assert.ok(fs.existsSync(file), file)
  // Explicitly remove the junction before any fixture-tree cleanup.
  fs.rmdirSync(path.join(root, 'link'))
  const resolved = path.resolve(base)
  assert.ok(resolved.startsWith(path.resolve(os.tmpdir()) + path.sep))
  assert.ok(path.basename(resolved).startsWith('smartdesk-test-clean-'))
  fs.rmSync(resolved, { recursive: true })
})
test('limpeza rejeita raiz diferente da pasta temporaria', { skip: !windows }, () => {
  const script = fs.readFileSync(path.join(__dirname, '../src/cleanTemporary.ps1'), 'utf8')
  const result = ps('& {\n' + script + '\n} -Root ' + quote(path.dirname(os.tmpdir())))
  assert.notEqual(result.code, 0)
})
