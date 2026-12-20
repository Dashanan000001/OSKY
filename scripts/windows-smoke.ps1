# Disposable CI runner only. Never use a pre-existing installation.
$ErrorActionPreference = 'Stop'
if ($env:GITHUB_ACTIONS -ne 'true') { throw 'Requires GitHub Actions' }
$root = Join-Path $env:RUNNER_TEMP "osky-$([guid]::NewGuid())"
function Invoke-SetupProcess($file, $arguments) {
  $p = Start-Process -FilePath $file -ArgumentList $arguments -PassThru
  if (!$p.WaitForExit(90000) -or $p.ExitCode -ne 0) { throw 'Installer or uninstaller failed' }
}
try {
  ./scripts/test-windows-launch.ps1 -Root (Resolve-Path portable).Path
  Invoke-SetupProcess (Get-Item dist/*-Setup.exe).FullName "/S /currentuser /D=$root"
  ./scripts/test-windows-launch.ps1 -Root $root
  Invoke-SetupProcess (Join-Path $root 'Uninstall OSKY.exe') '/S /currentuser'
  for ($i=0; $i -lt 30 -and (Test-Path "$root/OSKY.exe"); $i++) { Start-Sleep 1 }
  if (Test-Path "$root/OSKY.exe") { throw 'Executable remained after uninstall' }
} catch {
  Write-Host "::error::$($_.Exception.Message)"
  throw
}
