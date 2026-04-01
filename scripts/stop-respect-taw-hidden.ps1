param(
  [switch]$SilentMessages
)

$ErrorActionPreference = "Stop"

. (Join-Path $PSScriptRoot "launcher-common.ps1")

function Show-Message([string]$Title, [string]$Message) {
  if ($SilentMessages) {
    return
  }

  try {
    Add-Type -AssemblyName PresentationFramework -ErrorAction Stop
    [System.Windows.MessageBox]::Show($Message, $Title) | Out-Null
  } catch {
    Write-Output "$Title`n$Message"
  }
}

$context = Get-LauncherContext -ScriptRoot $PSScriptRoot

if ($context.ManagedPid) {
  Stop-ManagedProjectServer -ProcessId $context.ManagedPid -PidFile $context.PidFile
  [void](Wait-ForPortRelease -Port 3000)
  Show-Message "Respect Taw" "The site has been stopped."
  exit 0
}

if ($context.SiteAvailable -or $context.ListenerPid) {
  Show-Message "Respect Taw" "Port 3000 is being used by another application and cannot be stopped from this launcher."
  exit 1
}

Show-Message "Respect Taw" "The site is not currently running."
