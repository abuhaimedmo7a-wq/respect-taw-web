function Get-ProjectRoot([string]$ScriptRoot) {
  return (Resolve-Path (Join-Path $ScriptRoot "..")).Path
}

function Get-RuntimeDirectory([string]$Root) {
  $runtimeDir = Join-Path $Root ".runtime"
  New-Item -ItemType Directory -Force -Path $runtimeDir | Out-Null
  return $runtimeDir
}

function Get-PidFilePath([string]$RuntimeDir) {
  return Join-Path $RuntimeDir "respect-taw.pid"
}

function Get-PidFromFile([string]$PidFile) {
  if (-not (Test-Path $PidFile)) {
    return $null
  }

  $value = Get-Content -LiteralPath $PidFile -ErrorAction SilentlyContinue | Select-Object -First 1

  if ($value -match "^\d+$") {
    return [int]$value
  }

  return $null
}

function Set-PidFile([string]$PidFile, [int]$ProcessId) {
  Set-Content -LiteralPath $PidFile -Value $ProcessId -Encoding ascii
}

function Clear-PidFile([string]$PidFile) {
  if (Test-Path $PidFile) {
    Remove-Item -LiteralPath $PidFile -Force -ErrorAction SilentlyContinue
  }
}

function Test-ProcessAlive([int]$ProcessId) {
  return [bool](Get-Process -Id $ProcessId -ErrorAction SilentlyContinue)
}

function Get-ProcessCommandLine([int]$ProcessId) {
  $process = Get-CimInstance Win32_Process -Filter "ProcessId = $ProcessId" -ErrorAction SilentlyContinue

  if ($process) {
    return [string]$process.CommandLine
  }

  return ""
}

function Get-ListenerProcessId([int]$Port = 3000) {
  try {
    $connection = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction Stop | Select-Object -First 1

    if ($connection) {
      return [int]$connection.OwningProcess
    }
  } catch {
  }

  foreach ($line in (netstat -ano -p tcp)) {
    if ($line -match "^\s*TCP\s+\S+:$Port\s+\S+\s+LISTENING\s+(\d+)\s*$") {
      return [int]$Matches[1]
    }
  }

  return $null
}

function Test-IsManagedProjectProcess([int]$ProcessId, [string]$Root) {
  $process = Get-Process -Id $ProcessId -ErrorAction SilentlyContinue

  if (-not $process) {
    return $false
  }

  if ($process.ProcessName -ne "node") {
    return $false
  }

  $commandLine = Get-ProcessCommandLine -ProcessId $ProcessId

  if ([string]::IsNullOrWhiteSpace($commandLine)) {
    return $false
  }

  return $commandLine.IndexOf($Root, [System.StringComparison]::OrdinalIgnoreCase) -ge 0
}

function Test-SiteAvailable([string]$Url) {
  try {
    $response = Invoke-WebRequest -Uri $Url -UseBasicParsing -TimeoutSec 2
    return $response.StatusCode -ge 200
  } catch {
    return $false
  }
}

function Wait-ForSite([string]$Url, [int]$Attempts = 50) {
  for ($index = 0; $index -lt $Attempts; $index++) {
    Start-Sleep -Milliseconds 500

    if (Test-SiteAvailable -Url $Url) {
      return $true
    }
  }

  return $false
}

function Wait-ForPortRelease([int]$Port = 3000, [int]$Attempts = 30) {
  for ($index = 0; $index -lt $Attempts; $index++) {
    Start-Sleep -Milliseconds 500

    if (-not (Get-ListenerProcessId -Port $Port)) {
      return $true
    }
  }

  return $false
}

function Stop-ManagedProjectServer([int]$ProcessId, [string]$PidFile) {
  $process = Get-Process -Id $ProcessId -ErrorAction SilentlyContinue

  if ($process) {
    Stop-Process -Id $ProcessId -Force -ErrorAction SilentlyContinue
  }

  Clear-PidFile -PidFile $PidFile
}

function Get-LauncherContext([string]$ScriptRoot) {
  $root = Get-ProjectRoot -ScriptRoot $ScriptRoot
  $runtimeDir = Get-RuntimeDirectory -Root $root
  $pidFile = Get-PidFilePath -RuntimeDir $runtimeDir
  $listenerPid = Get-ListenerProcessId -Port 3000
  $pidFromFile = Get-PidFromFile -PidFile $pidFile
  $managedPid = $null

  if ($pidFromFile -and (Test-ProcessAlive -ProcessId $pidFromFile) -and (Test-IsManagedProjectProcess -ProcessId $pidFromFile -Root $root)) {
    $managedPid = $pidFromFile
  }

  if (-not $managedPid -and $listenerPid -and (Test-IsManagedProjectProcess -ProcessId $listenerPid -Root $root)) {
    $managedPid = $listenerPid
  }

  if ($managedPid) {
    Set-PidFile -PidFile $pidFile -ProcessId $managedPid
  } else {
    Clear-PidFile -PidFile $pidFile
  }

  return [pscustomobject]@{
    Root = $root
    RuntimeDir = $runtimeDir
    PidFile = $pidFile
    Url = "http://localhost:3000"
    ListenerPid = $listenerPid
    ManagedPid = $managedPid
    SiteAvailable = (Test-SiteAvailable -Url "http://127.0.0.1:3000")
  }
}
