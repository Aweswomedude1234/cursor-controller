# Build MOUSE for Windows (x64) from the shared source.
# Produces an .exe installer under
# shared\src-tauri\target\x86_64-pc-windows-msvc\release\bundle\nsis\.

$ErrorActionPreference = "Stop"
$Target = "x86_64-pc-windows-msvc"
$Root = Resolve-Path (Join-Path $PSScriptRoot "..\shared")
Set-Location $Root

Write-Host "==> Installing frontend dependencies"
npm install

Write-Host "==> Building Python sidecar"
Push-Location src-python
pip install -r requirements.txt pyinstaller
pyinstaller mouse_backend.spec
Pop-Location

Write-Host "==> Staging sidecar binary for Tauri"
New-Item -ItemType Directory -Force -Path src-tauri\binaries | Out-Null
Copy-Item "src-python\dist\mouse-backend.exe" "src-tauri\binaries\mouse-backend-$Target.exe"

Write-Host "==> Building the Windows app"
npm run tauri build -- --target $Target

Write-Host "==> Done. Look in src-tauri\target\$Target\release\bundle\nsis\"
