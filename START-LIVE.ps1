$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
if (Get-NetTCPConnection -LocalPort 8796 -State Listen -ErrorAction SilentlyContinue) { Write-Host 'Cong 8796 dang dung. Dong dung cua so SkyPort cu truoc khi mo LIVE.'; exit 1 }
if (-not (Test-Path -LiteralPath 'node_modules/tiktok-live-connector')) { npm ci --no-audit --no-fund; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE } }
$skyportKey = Read-Host 'Nhap SIGN_API_KEY (an ky tu, chi giu trong RAM)' -AsSecureString
$skyportPtr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($skyportKey)
try {
  $env:SIGN_API_KEY = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($skyportPtr)
  Start-Process 'http://127.0.0.1:8796/'
  node server.mjs
} finally {
  Remove-Item Env:SIGN_API_KEY -ErrorAction SilentlyContinue
  [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($skyportPtr)
}
