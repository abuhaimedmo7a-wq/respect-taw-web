param(
  [switch]$SilentMessages,
  [switch]$SkipOpenBrowser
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
$buildOutLog = Join-Path $context.RuntimeDir "build.out.log"
$buildErrLog = Join-Path $context.RuntimeDir "build.err.log"
$serverOutLog = Join-Path $context.RuntimeDir "server.out.log"
$serverErrLog = Join-Path $context.RuntimeDir "server.err.log"

if ($context.SiteAvailable) {
  if ($context.ManagedPid) {
    if (-not $SkipOpenBrowser) {
      Start-Process $context.Url
    }

    exit 0
  }

  Show-Message "Respect Taw" "Port 3000 is already in use by another application."
  exit 1
}

if ($context.ListenerPid -and -not $context.ManagedPid) {
  Show-Message "Respect Taw" "Port 3000 is already reserved by another application."
  exit 1
}

$node = (Get-Command node.exe -ErrorAction Stop).Source
$nextCli = Join-Path $context.Root "node_modules\next\dist\bin\next"

if (-not (Test-Path $nextCli)) {
  Show-Message "Respect Taw" "Project dependencies were not found. Run npm install once first."
  exit 1
}

Remove-Item -LiteralPath $buildOutLog, $buildErrLog, $serverOutLog, $serverErrLog -Force -ErrorAction SilentlyContinue

$buildProcess = Start-Process `
  -FilePath $node `
  -ArgumentList @($nextCli, "build") `
  -WorkingDirectory $context.Root `
  -RedirectStandardOutput $buildOutLog `
  -RedirectStandardError $buildErrLog `
  -WindowStyle Hidden `
  -PassThru `
  -Wait

if ($buildProcess.ExitCode -ne 0) {
  Show-Message "Respect Taw" "Project build failed. Check the logs inside the .runtime folder."
  exit 1
}

$serverProcess = Start-Process `
  -FilePath $node `
  -ArgumentList @($nextCli, "start", "-H", "127.0.0.1", "-p", "3000") `
  -WorkingDirectory $context.Root `
  -RedirectStandardOutput $serverOutLog `
  -RedirectStandardError $serverErrLog `
  -WindowStyle Hidden `
  -PassThru

Set-PidFile -PidFile $context.PidFile -ProcessId $serverProcess.Id

$siteReady = Wait-ForSite -Url "http://127.0.0.1:3000"

if ($serverProcess.HasExited) {
  Clear-PidFile -PidFile $context.PidFile
  Show-Message "Respect Taw" "The site could not be started. Check the logs inside the .runtime folder."
  exit 1
}

if (-not $SkipOpenBrowser) {
  Start-Process $context.Url
}

if (-not $siteReady) {
  Show-Message "Respect Taw" "The site started in the background, but it may need a few extra seconds before it responds."
}
