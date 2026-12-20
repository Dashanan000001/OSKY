# Verify an existing file without downloading or executing a program.
param([Parameter(Mandatory)][string]$File, [string]$Tag = 'v1.0.0')
$ErrorActionPreference = 'Stop'
if ($Tag -notmatch '^v\d+\.\d+\.\d+$') { throw 'Invalid version' }
$item = Get-Item -LiteralPath $File
if ($item.Name -cnotin @("OSKY-$Tag-Windows-x64-Setup.exe","OSKY-$Tag-Windows-x64-Portable.zip")) { throw 'Unexpected filename' }
$release = Invoke-RestMethod "https://api.github.com/repos/Dashanan000001/OSKY/releases/tags/$Tag"
$asset = @($release.assets | Where-Object { $_.name -ceq $item.Name })
if ($release.draft -or $release.tag_name -cne $Tag -or $asset.Count -ne 1) { throw 'Unknown release or asset' }
$digest = (Get-FileHash -LiteralPath $item.FullName -Algorithm SHA256).Hash
if ($asset[0].digest -ne "sha256:$digest" -or $item.Length -ne $asset[0].size) { throw 'File integrity check failed' }
if ($release.prerelease) { Write-Warning 'This is a pre-release build.' }
"Matched OSKY GitHub asset $Tag SHA-256 $digest"
