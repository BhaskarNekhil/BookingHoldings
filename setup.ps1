$ErrorActionPreference = "Stop"

$backendPath = Join-Path $PSScriptRoot "backend"
$envPath = Join-Path $backendPath ".env"
$envExamplePath = Join-Path $backendPath ".env.example"

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  throw "Node.js is required. Install Node.js, reopen PowerShell, and run this script again."
}

if (-not (Test-Path -LiteralPath $envPath)) {
  Copy-Item -LiteralPath $envExamplePath -Destination $envPath
  Write-Host "Created backend/.env from the safe example. Edit DATABASE_PASSWORD and JWT_SECRET, then run setup.ps1 again."
  exit 0
}

Push-Location $backendPath
try {
  npm ci
  if ($LASTEXITCODE -ne 0) { throw "npm ci failed." }

  npm run db:schema
  if ($LASTEXITCODE -ne 0) { throw "Database schema setup failed. Check PostgreSQL and backend/.env." }

  npm run db:seed
  if ($LASTEXITCODE -ne 0) { throw "Database seeding failed. Check PostgreSQL and the included data pack." }

  Write-Host "Setup complete. Start the app with: npm run dev (from backend/)."
} finally {
  Pop-Location
}
