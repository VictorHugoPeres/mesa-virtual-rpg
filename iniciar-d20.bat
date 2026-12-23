@echo off
chcp 65001 >nul
title D20 — Mesa Virtual RPG (Local / LAN)
cd /d "%~dp0"

echo ========================================
echo   D20 - Mesa Virtual de RPG (LAN)
echo ========================================
echo.

if not exist ".next" (
  echo [1/2] Build de producao nao encontrada. Executando npm run build...
  call npm run build
  if errorlevel 1 (
    echo.
    echo [ERRO] Falha ao executar npm run build.
    pause
    exit /b 1
  )
) else (
  echo [1/2] Build .next encontrada. Pulando compilacao.
)

echo [2/2] Abrindo navegador e iniciando servidor LAN na porta 3000...
start "" "http://localhost:3000"
call npm run start:lan
pause
