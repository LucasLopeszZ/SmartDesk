param([Parameter(Mandatory=$true)][string]$Root)
$ErrorActionPreference = 'Stop'
$rootItem = Get-Item -LiteralPath $Root -Force
$tempRoot = [IO.Path]::GetFullPath($rootItem.FullName).TrimEnd('\')
$expected = [IO.Path]::GetFullPath([IO.Path]::GetTempPath()).TrimEnd('\')
if (-not $rootItem.PSIsContainer -or $tempRoot -ne $expected -or
    $tempRoot -eq [IO.Path]::GetPathRoot($tempRoot).TrimEnd('\') -or
    $tempRoot -eq $env:USERPROFILE -or $tempRoot -eq $env:SystemRoot) {
    throw 'Pasta temporaria invalida. Limpeza cancelada.'
}
$ancestor = $rootItem
while ($null -ne $ancestor) {
    if ($ancestor.Attributes -band [IO.FileAttributes]::ReparsePoint) { throw 'Pasta temporaria redirecionada. Limpeza cancelada.' }
    $ancestor = $ancestor.Parent
}
$counts = @{ removed=0; skipped=0; errors=0 }
$cutoff = (Get-Date).AddDays(-1)
function Clear-TempChildren([string]$directory) {
    foreach ($item in @(Get-ChildItem -LiteralPath $directory -Force)) {
        try {
            $current = Get-Item -LiteralPath $item.FullName -Force
            $target = [IO.Path]::GetFullPath($current.FullName)
            if (-not $target.StartsWith($tempRoot + '\', [StringComparison]::OrdinalIgnoreCase)) { throw 'Caminho fora da pasta temporaria.' }
            if ($current.Attributes -band [IO.FileAttributes]::ReparsePoint) { $counts.skipped++; continue }
            if ($current.PSIsContainer) {
                Clear-TempChildren $target
                # No recursive deletion: nested links and files created during cleanup must survive.
                if (@(Get-ChildItem -LiteralPath $target -Force).Count -eq 0 -and $current.LastWriteTime -lt $cutoff) {
                    Remove-Item -LiteralPath $target -Force -ErrorAction Stop
                    $counts.removed++
                }
            } elseif ($current.LastWriteTime -lt $cutoff) {
                Remove-Item -LiteralPath $target -Force -ErrorAction Stop
                $counts.removed++
            } else { $counts.skipped++ }
        } catch { $counts.errors++ }
    }
}
Clear-TempChildren $tempRoot
$counts | ConvertTo-Json -Compress
