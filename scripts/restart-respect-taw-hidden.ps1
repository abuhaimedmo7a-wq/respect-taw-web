param(
  [switch]$SilentMessages,
  [switch]$SkipOpenBrowser
)

$ErrorActionPreference = "Stop"

$stopScript = Join-Path $PSScriptRoot "stop-respect-taw-hidden.ps1"
$startScript = Join-Path $PSScriptRoot "start-respect-taw-hidden.ps1"

& $stopScript -SilentMessages:$SilentMessages

if ($LASTEXITCODE -gt 0) {
  exit $LASTEXITCODE
}

Start-Sleep -Milliseconds 800

& $startScript -SilentMessages:$SilentMessages -SkipOpenBrowser:$SkipOpenBrowser

if ($LASTEXITCODE -gt 0) {
  exit $LASTEXITCODE
}
