# Publica la web a GitHub Pages amb GitHub CLI.
# Ús:  .\publicar.ps1 -Repo tema6-indexos
#      .\publicar.ps1 -Repo tema6-indexos -Private
param(
    [string]$Repo = "tema6-indexos",
    [switch]$Private
)

$ErrorActionPreference = "Stop"
Set-Location -Path $PSScriptRoot

if (-not (Get-Command gh -ErrorAction SilentlyContinue)) {
    Write-Host "GitHub CLI (gh) no esta instalado." -ForegroundColor Yellow
    Write-Host "Instalalo con:" -ForegroundColor Yellow
    Write-Host "  winget install --id GitHub.cli" -ForegroundColor Cyan
    Write-Host "Luego cierra y reabre PowerShell y ejecuta: gh auth login" -ForegroundColor Yellow
    exit 1
}

gh auth status *> $null
if ($LASTEXITCODE -ne 0) {
    Write-Host "Inicia sesion en GitHub..." -ForegroundColor Yellow
    gh auth login
}

if (-not (Test-Path ".git")) {
    git init -b main | Out-Null
}
git add -A
git commit -m "Web dels temes 5 i 6: Taules i Indexos" 2>$null | Out-Null

$visibilidad = if ($Private) { "--private" } else { "--public" }
gh repo create $Repo $visibilidad --source=. --remote=origin --push

$owner = (gh api user --jq .login).Trim()

# Activar GitHub Pages (rama main, carpeta raiz)
$cuerpo = '{"source":{"branch":"main","path":"/"}}'
try {
    $cuerpo | gh api -X POST "repos/$owner/$Repo/pages" --input - *> $null
    Write-Host "GitHub Pages activado." -ForegroundColor Green
} catch {
    Write-Host "No se pudo activar Pages automaticamente." -ForegroundColor Yellow
    Write-Host "Activalo en Settings > Pages > Deploy from a branch > main / root." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "En 1-2 minutos estara en:" -ForegroundColor Green
Write-Host "  https://$owner.github.io/$Repo/" -ForegroundColor Cyan
