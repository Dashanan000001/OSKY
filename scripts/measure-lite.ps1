# Read process counters only. No window titles, arguments or user input.
[CmdletBinding()]
param(
  [ValidateSet("Opensky", "OpenSky Lite")][string]$Edition = "OpenSky Lite",
  [ValidateRange(10,3600)][int]$Seconds = 60
)
$ErrorActionPreference = "Stop"
function Get-DesktopCounters {
  $all = Get-CimInstance Win32_Process -Property Name,ProcessId,ParentProcessId,KernelModeTime,UserModeTime,WorkingSetSize,CreationDate
  $ids = @{}
  foreach ($p in $all) {
    if ($p.Name -eq "$Edition.exe") { $ids[$p.ProcessId] = $true }
  }
  if (!$ids.Count) { throw "Start $Edition first." }
  do {
    $before = $ids.Count
    foreach ($p in $all) {
      if ($ids.ContainsKey($p.ParentProcessId) -and $p.Name -in @("codex.exe","whisper-server.exe","whisper-server-compat.exe","llama-server.exe","powershell.exe","node.exe","conhost.exe")) {
        $ids[$p.ProcessId] = $true
      }
    }
  } while ($ids.Count -ne $before)
  $times = @{}
  $ram = 0.0
  foreach ($p in $all) {
    if (!$ids.ContainsKey($p.ProcessId)) { continue }
    $key = "$($p.ProcessId)-$($p.CreationDate.Ticks)"
    $times[$key] = ([double]$p.KernelModeTime + [double]$p.UserModeTime) / 1e7
    $ram += $p.WorkingSetSize
  }
  [pscustomobject]@{ Times=$times; MB=$ram/1MB; At=(Get-Date) }
}
$old = Get-DesktopCounters
$until = $old.At.AddSeconds($Seconds)
while ($old.At -lt $until) {
  Start-Sleep -Seconds 2
  $now = Get-DesktopCounters
  $cpu = 0.0
  foreach ($key in $now.Times.Keys) {
    $cpu += [Math]::Max(0.0, ($now.Times[$key] - [double]$old.Times[$key]))
  }
  [pscustomobject]@{
    Time=$now.At.ToString("o")
    CPUPercent=[Math]::Round(100*$cpu/($now.At-$old.At).TotalSeconds/[Environment]::ProcessorCount,2)
    WorkingSetMiB=[Math]::Round($now.MB,1)
    ProcessCount=$now.Times.Count
  }
  $old=$now
}
