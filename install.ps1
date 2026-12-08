# HEARTH installer for Windows
# Usage: irm https://hearth.sh/install.ps1 | iex
$ErrorActionPreference = "Stop"

$repo = "AnuragSS/hearth-releases"
$binName = "hearth.exe"
$installDir = if ($env:HEARTH_INSTALL_DIR) { $env:HEARTH_INSTALL_DIR } else { "$env:LOCALAPPDATA\Hearth\bin" }

$arch = if ([Environment]::Is64BitOperatingSystem) {
    if ($env:PROCESSOR_ARCHITECTURE -eq "ARM64") { "arm64" } else { "amd64" }
} else {
    Write-Error "Unsupported architecture (32-bit Windows is not supported)"
    exit 1
}

$asset = "hearth-windows-$arch.exe"
$url = "https://github.com/$repo/releases/latest/download/$asset"

Write-Host "Downloading $asset..."
New-Item -ItemType Directory -Force -Path $installDir | Out-Null
$dest = Join-Path $installDir $binName
Invoke-WebRequest -Uri $url -OutFile $dest

Write-Host "Installed to $dest"

$userPath = [Environment]::GetEnvironmentVariable("Path", "User")
if ($userPath -notlike "*$installDir*") {
    [Environment]::SetEnvironmentVariable("Path", "$userPath;$installDir", "User")
    Write-Host "Added $installDir to your user PATH. Restart your terminal to use 'hearth' directly."
} else {
    Write-Host "Run 'hearth' to get started."
}
