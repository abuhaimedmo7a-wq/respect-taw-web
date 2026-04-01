Set shell = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")

root = fso.GetParentFolderName(WScript.ScriptFullName)
launcherPath = fso.BuildPath(root, "scripts\show-respect-taw-launcher.ps1")

shell.Run "powershell.exe -NoProfile -ExecutionPolicy Bypass -STA -File """ & launcherPath & """", 1, False
