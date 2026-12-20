param([Parameter(Mandatory)][ValidateSet('dir','zip','nsis')][string]$Target)
$env:ELECTRON_BUILDER_COMPRESSION_LEVEL = "3"
$builder = @('--win','--x64','--publish','never','--config.win.signExecutable=false')
if ($Target -eq 'dir') {
  $builder += '--dir'
} else {
  $builder = @('--win',$Target,'--prepackaged','dist/win-unpacked') + $builder[1..4]
}
& .\node_modules\.bin\electron-builder.cmd @builder 2>&1 | Tee-Object -FilePath "build-$Target.log"
$status = $LASTEXITCODE
if ($status -ne 0) {
  # GitHub keeps only the first ten annotations per step. Preserve the final diagnostic.
  $lines = Get-Content "build-$Target.log" -Tail 80
  $message = ($lines -join "`n") -replace 'https?://\S+', '[URL]' -replace '%', '%25' -replace "`n", '%0A'
  Write-Host "::error title=Windows ${Target}::$message"
  exit $status
}
