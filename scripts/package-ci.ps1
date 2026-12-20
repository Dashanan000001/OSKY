param([Parameter(Mandatory)][ValidateSet('dir','zip','nsis')][string]$Target)
$builder = @('--win','--x64','--publish','never','--config.win.signExecutable=false')
if ($Target -eq 'dir') {
  $builder += '--dir'
} else {
  $builder = @('--win',$Target,'--prepackaged','dist/win-unpacked') + $builder[1..4]
}
& .\node_modules\.bin\electron-builder.cmd @builder 2>&1 | Tee-Object -FilePath "build-$Target.log"
$status = $LASTEXITCODE
if ($status -ne 0) {
  Get-Content "build-$Target.log" -Tail 35 | ForEach-Object {
    $message = $_ -replace 'https?://\S+', '[URL]' -replace '%', '%25'
    Write-Host "::error title=Windows ${Target}::$message"
  }
  exit $status
}
