Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
Add-Type @"
using System;
using System.Runtime.InteropServices;
public static class RespectTawLauncherNative {
  [DllImport("kernel32.dll")]
  public static extern IntPtr GetConsoleWindow();

  [DllImport("user32.dll")]
  public static extern bool ShowWindow(IntPtr hWnd, int nCmdShow);
}
"@

$ErrorActionPreference = "Stop"

. (Join-Path $PSScriptRoot "launcher-common.ps1")

$consoleHandle = [RespectTawLauncherNative]::GetConsoleWindow()

if ($consoleHandle -ne [IntPtr]::Zero) {
  [RespectTawLauncherNative]::ShowWindow($consoleHandle, 0) | Out-Null
}

[System.Windows.Forms.Application]::EnableVisualStyles()

function New-Color([int]$r, [int]$g, [int]$b) {
  return [System.Drawing.Color]::FromArgb($r, $g, $b)
}

function New-Font([string]$name, [float]$size, [System.Drawing.FontStyle]$style = [System.Drawing.FontStyle]::Regular) {
  return New-Object System.Drawing.Font($name, $size, $style)
}

function Start-LauncherTask([string]$ScriptName, [string[]]$Arguments) {
  $scriptPath = Join-Path $PSScriptRoot $ScriptName
  $argumentList = @(
    "-NoProfile",
    "-ExecutionPolicy",
    "Bypass",
    "-WindowStyle",
    "Hidden",
    "-File",
    $scriptPath
  ) + $Arguments

  Start-Process -FilePath "powershell.exe" -ArgumentList $argumentList -WindowStyle Hidden | Out-Null
}

function Get-LauncherStatusInfo {
  $context = Get-LauncherContext -ScriptRoot $PSScriptRoot
  $state = "offline"

  if ($context.ManagedPid -and $context.SiteAvailable) {
    $state = "online"
  } elseif ($context.ManagedPid) {
    $state = "recovering"
  } elseif ($context.SiteAvailable -or $context.ListenerPid) {
    $state = "external"
  }

  return [pscustomobject]@{
    State = $state
    Url = $context.Url
    RuntimeDir = $context.RuntimeDir
    ManagedPid = if ($context.ManagedPid) { [string]$context.ManagedPid } else { "" }
    ListenerPid = if ($context.ListenerPid) { [string]$context.ListenerPid } else { "" }
    CanStart = ($state -eq "offline")
    CanRestart = [bool]$context.ManagedPid
    CanStop = [bool]$context.ManagedPid
  }
}

function Get-StateVisual([string]$State) {
  switch ($State) {
    "online" {
      return @{
        Label = "شغال"
        Message = "الموقع يعمل الآن من نفس المشروع، ويمكنك فتحه أو إعادة تشغيله أو إيقافه مباشرة."
        BackColor = (New-Color 22 76 58)
        ForeColor = (New-Color 132 255 210)
      }
    }
    "recovering" {
      return @{
        Label = "قيد الاستعادة"
        Message = "تم العثور على عملية تخص المشروع لكنها لم تستقر بعد. يمكنك الانتظار قليلًا أو تنفيذ إعادة تشغيل."
        BackColor = (New-Color 64 44 112)
        ForeColor = (New-Color 226 208 255)
      }
    }
    "external" {
      return @{
        Label = "منفذ مشغول"
        Message = "المنفذ 3000 مستخدم من جلسة خارجية أو تطبيق آخر. يمكنك فتح الموقع، لكن الإيقاف من هنا لن يطال أي عملية لا تخص المشروع."
        BackColor = (New-Color 92 64 14)
        ForeColor = (New-Color 255 222 148)
      }
    }
    default {
      return @{
        Label = "متوقف"
        Message = "الموقع غير شغال حاليًا. اضغط تشغيل الموقع لبدءه في الخلفية بدون أي نافذة CMD."
        BackColor = (New-Color 93 34 47)
        ForeColor = (New-Color 255 196 206)
      }
    }
  }
}

function Set-Activity([string]$Text) {
  $script:activityValue.Text = $Text
}

function Set-BusyState([string]$Text, [int]$Seconds = 8) {
  $script:busyUntil = (Get-Date).AddSeconds($Seconds)
  Set-Activity $Text
  Update-LauncherUi
}

function Is-Busy {
  return $script:busyUntil -and (Get-Date) -lt $script:busyUntil
}

function Update-LauncherUi {
  $status = Get-LauncherStatusInfo
  $visual = Get-StateVisual -State $status.State
  $busy = Is-Busy

  $script:statusTitle.Text = "حالة الموقع الآن"
  $script:statusBody.Text = if ($busy) { $script:activityValue.Text } else { $visual.Message }
  $script:statusBadge.Text = $visual.Label
  $script:statusBadge.BackColor = $visual.BackColor
  $script:statusBadge.ForeColor = $visual.ForeColor

  $script:urlValue.Text = $status.Url
  $script:pidValue.Text = if ($status.ManagedPid) { $status.ManagedPid } elseif ($status.ListenerPid) { $status.ListenerPid } else { "غير متاح" }
  $script:modeValue.Text = switch ($status.State) {
    "online" { "مدار من المشغل" }
    "recovering" { "عملية المشروع تحتاج إعادة تنظيم" }
    "external" { "تطبيق آخر أو جلسة خارجية" }
    default { "لا يوجد تشغيل" }
  }
  $script:runtimeValue.Text = $status.RuntimeDir

  if (-not $busy) {
    Set-Activity "آخر تحديث تم بنجاح. يمكنك التحكم الآن من الأزرار السفلية."
  }

  $script:startButton.Enabled = (-not $busy) -and $status.CanStart
  $script:restartButton.Enabled = (-not $busy) -and $status.CanRestart
  $script:stopButton.Enabled = (-not $busy) -and $status.CanStop
}

function New-ActionButton {
  param(
    [string]$Title,
    [string]$Description,
    [System.Drawing.Color]$BackColor,
    [System.Drawing.Color]$ForeColor,
    [int]$X,
    [int]$Y,
    [int]$Width,
    [int]$Height
  )

  $button = New-Object System.Windows.Forms.Button
  $button.Location = New-Object System.Drawing.Point($X, $Y)
  $button.Size = New-Object System.Drawing.Size($Width, $Height)
  $button.FlatStyle = [System.Windows.Forms.FlatStyle]::Flat
  $button.FlatAppearance.BorderSize = 0
  $button.BackColor = $BackColor
  $button.ForeColor = $ForeColor
  $button.Font = New-Font "Segoe UI" 11 ([System.Drawing.FontStyle]::Bold)
  $button.Text = "$Title`n$Description"
  $button.TextAlign = [System.Drawing.ContentAlignment]::MiddleCenter
  $button.UseCompatibleTextRendering = $true
  $button.Cursor = [System.Windows.Forms.Cursors]::Hand
  return $button
}

function New-InfoCard {
  param(
    [string]$LabelText,
    [string]$InitialValue,
    [int]$X,
    [int]$Y,
    [int]$Width,
    [int]$Height
  )

  $panel = New-Object System.Windows.Forms.Panel
  $panel.Location = New-Object System.Drawing.Point($X, $Y)
  $panel.Size = New-Object System.Drawing.Size($Width, $Height)
  $panel.BackColor = New-Color 31 24 42

  $label = New-Object System.Windows.Forms.Label
  $label.Location = New-Object System.Drawing.Point(18, 12)
  $label.Size = New-Object System.Drawing.Size -ArgumentList @([int]($Width - 36), 20)
  $label.ForeColor = New-Color 183 166 213
  $label.Font = New-Font "Segoe UI" 9
  $label.TextAlign = [System.Drawing.ContentAlignment]::MiddleRight
  $label.Text = $LabelText

  $value = New-Object System.Windows.Forms.Label
  $value.Location = New-Object System.Drawing.Point(18, 38)
  $value.Size = New-Object System.Drawing.Size -ArgumentList @([int]($Width - 36), [int]($Height - 48))
  $value.ForeColor = [System.Drawing.Color]::White
  $value.Font = New-Font "Segoe UI" 10
  $value.TextAlign = [System.Drawing.ContentAlignment]::TopRight
  $value.Text = $InitialValue
  $value.AutoEllipsis = $true

  $panel.Controls.Add($label)
  $panel.Controls.Add($value)

  return @{
    Panel = $panel
    Value = $value
  }
}

$script:busyUntil = $null

$form = New-Object System.Windows.Forms.Form
$form.Text = "Respect Taw Launcher"
$form.StartPosition = [System.Windows.Forms.FormStartPosition]::CenterScreen
$form.ClientSize = New-Object System.Drawing.Size(1060, 760)
$form.MinimumSize = New-Object System.Drawing.Size(1060, 760)
$form.MaximumSize = New-Object System.Drawing.Size(1060, 760)
$form.FormBorderStyle = [System.Windows.Forms.FormBorderStyle]::FixedSingle
$form.MaximizeBox = $false
$form.BackColor = New-Color 10 8 15
$form.RightToLeft = [System.Windows.Forms.RightToLeft]::Yes
$form.RightToLeftLayout = $true

$header = New-Object System.Windows.Forms.Panel
$header.Location = New-Object System.Drawing.Point(18, 18)
$header.Size = New-Object System.Drawing.Size(1024, 150)
$header.BackColor = New-Color 21 16 31

$accent = New-Object System.Windows.Forms.Panel
$accent.Location = New-Object System.Drawing.Point(0, 0)
$accent.Size = New-Object System.Drawing.Size(1024, 6)
$accent.BackColor = New-Color 145 84 255
$header.Controls.Add($accent)

$iconBox = New-Object System.Windows.Forms.PictureBox
$iconBox.Location = New-Object System.Drawing.Point(40, 28)
$iconBox.Size = New-Object System.Drawing.Size(100, 100)
$iconBox.SizeMode = [System.Windows.Forms.PictureBoxSizeMode]::Zoom
$iconPath = Join-Path (Get-ProjectRoot -ScriptRoot $PSScriptRoot) "public\assets\respect-taw-mark.png"
if (Test-Path $iconPath) {
  $iconBox.Image = [System.Drawing.Image]::FromFile($iconPath)
}
$header.Controls.Add($iconBox)

$eyebrow = New-Object System.Windows.Forms.Label
$eyebrow.Location = New-Object System.Drawing.Point(180, 28)
$eyebrow.Size = New-Object System.Drawing.Size(400, 24)
$eyebrow.ForeColor = New-Color 201 173 255
$eyebrow.Font = New-Font "Segoe UI" 9 ([System.Drawing.FontStyle]::Bold)
$eyebrow.TextAlign = [System.Drawing.ContentAlignment]::MiddleRight
$eyebrow.Text = "LOCAL LAUNCH CONTROL"
$header.Controls.Add($eyebrow)

$title = New-Object System.Windows.Forms.Label
$title.Location = New-Object System.Drawing.Point(180, 52)
$title.Size = New-Object System.Drawing.Size(720, 42)
$title.ForeColor = [System.Drawing.Color]::White
$title.Font = New-Font "Segoe UI" 24 ([System.Drawing.FontStyle]::Bold)
$title.TextAlign = [System.Drawing.ContentAlignment]::MiddleRight
$title.Text = "مشغل Respect Taw"
$header.Controls.Add($title)

$subtitle = New-Object System.Windows.Forms.Label
$subtitle.Location = New-Object System.Drawing.Point(180, 96)
$subtitle.Size = New-Object System.Drawing.Size(720, 34)
$subtitle.ForeColor = New-Color 210 198 233
$subtitle.Font = New-Font "Segoe UI" 10
$subtitle.TextAlign = [System.Drawing.ContentAlignment]::MiddleRight
$subtitle.Text = "واجهة ويندوز واضحة لإدارة الموقع محليًا بدون CMD، مع تشغيل وإعادة تشغيل وإيقاف فعلي من نفس المشغل."
$header.Controls.Add($subtitle)

$statusPanel = New-Object System.Windows.Forms.Panel
$statusPanel.Location = New-Object System.Drawing.Point(18, 186)
$statusPanel.Size = New-Object System.Drawing.Size(1024, 132)
$statusPanel.BackColor = New-Color 21 16 31

$script:statusTitle = New-Object System.Windows.Forms.Label
$script:statusTitle.Location = New-Object System.Drawing.Point(24, 18)
$script:statusTitle.Size = New-Object System.Drawing.Size(730, 36)
$script:statusTitle.ForeColor = [System.Drawing.Color]::White
$script:statusTitle.Font = New-Font "Segoe UI" 18 ([System.Drawing.FontStyle]::Bold)
$script:statusTitle.TextAlign = [System.Drawing.ContentAlignment]::MiddleRight
$statusPanel.Controls.Add($script:statusTitle)

$script:statusBody = New-Object System.Windows.Forms.Label
$script:statusBody.Location = New-Object System.Drawing.Point(24, 60)
$script:statusBody.Size = New-Object System.Drawing.Size(730, 52)
$script:statusBody.ForeColor = New-Color 212 202 230
$script:statusBody.Font = New-Font "Segoe UI" 10
$script:statusBody.TextAlign = [System.Drawing.ContentAlignment]::MiddleRight
$statusPanel.Controls.Add($script:statusBody)

$script:statusBadge = New-Object System.Windows.Forms.Label
$script:statusBadge.Location = New-Object System.Drawing.Point(778, 42)
$script:statusBadge.Size = New-Object System.Drawing.Size(220, 46)
$script:statusBadge.Font = New-Font "Segoe UI" 12 ([System.Drawing.FontStyle]::Bold)
$script:statusBadge.TextAlign = [System.Drawing.ContentAlignment]::MiddleCenter
$statusPanel.Controls.Add($script:statusBadge)

$activityPanel = New-Object System.Windows.Forms.Panel
$activityPanel.Location = New-Object System.Drawing.Point(18, 332)
$activityPanel.Size = New-Object System.Drawing.Size(1024, 58)
$activityPanel.BackColor = New-Color 28 21 38

$script:activityValue = New-Object System.Windows.Forms.Label
$script:activityValue.Location = New-Object System.Drawing.Point(20, 14)
$script:activityValue.Size = New-Object System.Drawing.Size(984, 28)
$script:activityValue.ForeColor = New-Color 222 212 241
$script:activityValue.Font = New-Font "Segoe UI" 10
$script:activityValue.TextAlign = [System.Drawing.ContentAlignment]::MiddleRight
$activityPanel.Controls.Add($script:activityValue)

$script:startButton = New-ActionButton -Title "تشغيل الموقع" -Description "بناء نسخة الإنتاج وتشغيلها في الخلفية" -BackColor (New-Color 134 80 255) -ForeColor ([System.Drawing.Color]::White) -X 18 -Y 408 -Width 328 -Height 86
$script:restartButton = New-ActionButton -Title "إعادة التشغيل" -Description "إيقاف النسخة الحالية ثم تشغيلها من جديد" -BackColor (New-Color 54 36 89) -ForeColor ([System.Drawing.Color]::White) -X 364 -Y 408 -Width 328 -Height 86
$script:stopButton = New-ActionButton -Title "إيقاف الموقع" -Description "إغلاق عملية المشروع وتحرير المنفذ" -BackColor (New-Color 103 39 55) -ForeColor ([System.Drawing.Color]::White) -X 710 -Y 408 -Width 332 -Height 86

$openButton = New-ActionButton -Title "فتح الموقع" -Description "يفتح النسخة المحلية في المتصفح" -BackColor (New-Color 31 24 42) -ForeColor ([System.Drawing.Color]::White) -X 18 -Y 510 -Width 328 -Height 70
$logsButton = New-ActionButton -Title "فتح السجلات" -Description "الوصول إلى ملفات .runtime" -BackColor (New-Color 31 24 42) -ForeColor ([System.Drawing.Color]::White) -X 364 -Y 510 -Width 328 -Height 70
$projectButton = New-ActionButton -Title "مجلد المشروع" -Description "فتح مجلد Respect Taw مباشرة" -BackColor (New-Color 31 24 42) -ForeColor ([System.Drawing.Color]::White) -X 710 -Y 510 -Width 332 -Height 70

$urlCard = New-InfoCard -LabelText "الرابط المحلي" -InitialValue "http://localhost:3000" -X 18 -Y 600 -Width 244 -Height 112
$pidCard = New-InfoCard -LabelText "رقم العملية" -InitialValue "غير متاح" -X 278 -Y 600 -Width 244 -Height 112
$modeCard = New-InfoCard -LabelText "نوع التشغيل" -InitialValue "جار التحقق" -X 538 -Y 600 -Width 244 -Height 112
$runtimeCard = New-InfoCard -LabelText "مجلد التشغيل" -InitialValue ".runtime" -X 798 -Y 600 -Width 244 -Height 112

$script:urlValue = $urlCard.Value
$script:pidValue = $pidCard.Value
$script:modeValue = $modeCard.Value
$script:runtimeValue = $runtimeCard.Value

$note = New-Object System.Windows.Forms.Label
$note.Location = New-Object System.Drawing.Point(26, 722)
$note.Size = New-Object System.Drawing.Size(1010, 22)
$note.ForeColor = New-Color 188 172 214
$note.Font = New-Font "Segoe UI" 9
$note.TextAlign = [System.Drawing.ContentAlignment]::MiddleRight
$note.Text = "إذا شغلت launch-respect-taw.vbs فسيتم فتح هذا المشغل مباشرة. التشغيل والإيقاف وإعادة التشغيل مرتبطة الآن بحالة المشروع الفعلية."

$script:startButton.Add_Click({
  Set-BusyState "جار بناء المشروع وتشغيله في الخلفية. قد يستغرق هذا بضع ثوان." 10
  Start-LauncherTask -ScriptName "start-respect-taw-hidden.ps1" -Arguments @("-SilentMessages", "-SkipOpenBrowser")
})

$script:restartButton.Add_Click({
  Set-BusyState "جار إيقاف النسخة الحالية ثم تشغيلها من جديد بشكل نظيف." 12
  Start-LauncherTask -ScriptName "restart-respect-taw-hidden.ps1" -Arguments @("-SilentMessages", "-SkipOpenBrowser")
})

$script:stopButton.Add_Click({
  Set-BusyState "جار إيقاف عملية الموقع الحالية وتحرير المنفذ 3000." 6
  Start-LauncherTask -ScriptName "stop-respect-taw-hidden.ps1" -Arguments @("-SilentMessages")
})

$openButton.Add_Click({
  Start-Process "http://localhost:3000" | Out-Null
})

$logsButton.Add_Click({
  Start-Process explorer.exe -ArgumentList (Get-RuntimeDirectory -Root (Get-ProjectRoot -ScriptRoot $PSScriptRoot)) | Out-Null
})

$projectButton.Add_Click({
  Start-Process explorer.exe -ArgumentList (Get-ProjectRoot -ScriptRoot $PSScriptRoot) | Out-Null
})

$timer = New-Object System.Windows.Forms.Timer
$timer.Interval = 2500
$timer.Add_Tick({
  Update-LauncherUi
})

$form.Controls.AddRange(@(
  $header,
  $statusPanel,
  $activityPanel,
  $script:startButton,
  $script:restartButton,
  $script:stopButton,
  $openButton,
  $logsButton,
  $projectButton,
  $urlCard.Panel,
  $pidCard.Panel,
  $modeCard.Panel,
  $runtimeCard.Panel,
  $note
))

$form.Add_Shown({
  Update-LauncherUi
  $timer.Start()
})

[void]$form.ShowDialog()
