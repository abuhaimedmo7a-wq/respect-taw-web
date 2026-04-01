$ErrorActionPreference = "Stop"

. (Join-Path $PSScriptRoot "launcher-common.ps1")

$context = Get-LauncherContext -ScriptRoot $PSScriptRoot

$state = "offline"

if ($context.ManagedPid -and $context.SiteAvailable) {
  $state = "online"
} elseif ($context.ManagedPid) {
  $state = "recovering"
} elseif ($context.SiteAvailable -or $context.ListenerPid) {
  $state = "external"
}

[pscustomobject]@{
  state = $state
  online = [bool]$context.SiteAvailable
  managed = [bool]$context.ManagedPid
  canStop = [bool]$context.ManagedPid
  canRestart = [bool]$context.ManagedPid
  canStart = ($state -eq "offline")
  pid = if ($context.ManagedPid) { [string]$context.ManagedPid } else { "" }
  listenerPid = if ($context.ListenerPid) { [string]$context.ListenerPid } else { "" }
  url = $context.Url
  runtimeDir = $context.RuntimeDir
} | ConvertTo-Json -Compress
