# Mở một file .exe trên Windows, chờ cửa sổ của app hiện ra và chụp màn hình.
param([Parameter(Mandatory)][string]$Exe, [Parameter(Mandatory)][string]$Name)
$env:ELECTRON_ENABLE_LOGGING = "1"
New-Item -ItemType Directory -Force shots | Out-Null
$p = Start-Process -FilePath $Exe -PassThru -RedirectStandardError "shots/$Name.log"
$title = $null
for ($i = 0; $i -lt 90; $i++) {
  Start-Sleep 1
  $title = Get-Process | Where-Object { $_.MainWindowTitle -like "*ng v* th* c*" } | Select-Object -First 1 -ExpandProperty MainWindowTitle
  if ($title) { break }
}
Start-Sleep 4
Add-Type -AssemblyName System.Windows.Forms, System.Drawing
$b = [System.Windows.Forms.SystemInformation]::VirtualScreen
$bmp = New-Object System.Drawing.Bitmap $b.Width, $b.Height
[System.Drawing.Graphics]::FromImage($bmp).CopyFromScreen($b.Location, [System.Drawing.Point]::Empty, $b.Size)
$bmp.Save("$PWD/shots/$Name.png")
Get-Content "shots/$Name.log" -ErrorAction SilentlyContinue | Select-Object -First 30
Write-Host "Sau $i giay, cua so: '$title', exited: $($p.HasExited) code: $($p.ExitCode)"
Get-Process | Where-Object { $_.ProcessName -like "Xuong*" } | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep 2
if (-not $title) { exit 1 }
