@echo off
chcp 65001 >nul
title D20 — Mesa Virtual RPG (Online via Cloudflare Tunnel)
cd /d "%~dp0"

echo ========================================
echo   D20 - Modo Online (Cloudflare Tunnel)
echo ========================================
echo.

set "CF_CMD="
where cloudflared >nul 2>nul
if not errorlevel 1 (
  set "CF_CMD=cloudflared"
) else if exist "%ProgramFiles(x86)%\cloudflared\cloudflared.exe" (
  set "CF_CMD=%ProgramFiles(x86)%\cloudflared\cloudflared.exe"
) else if exist "%ProgramFiles%\cloudflared\cloudflared.exe" (
  set "CF_CMD=%ProgramFiles%\cloudflared\cloudflared.exe"
) else if exist "%LocalAppData%\Programs\cloudflared\cloudflared.exe" (
  set "CF_CMD=%LocalAppData%\Programs\cloudflared\cloudflared.exe"
)

if "%CF_CMD%"=="" (
  echo [ERRO] cloudflared nao encontrado no PATH nem nas pastas padrao do Windows.
  echo Instale em: https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/downloads/
  pause
  exit /b 1
)

if not exist ".next" (
  echo Build de producao nao encontrada. Executando npm run build...
  call npm run build
  if errorlevel 1 (
    echo [ERRO] Falha ao executar npm run build.
    pause
    exit /b 1
  )
)

echo Iniciando servidor D20 (npm run start:lan) em uma nova janela...
start "D20 Servidor" cmd /k "cd /d ""%~dp0"" && npm run start:lan"

timeout /t 3 /nobreak >nul

echo Iniciando Cloudflare Tunnel em outra janela...
start "D20 Tunnel" cmd /k """%CF_CMD%"" tunnel --url http://localhost:3000"

echo.
echo ============================================================
echo  LEMBRETE IMPORTANTE:
echo  Na janela "D20 Tunnel", copie o link https://...trycloudflare.com
echo  e adicione /jogador ao final para enviar aos jogadores!
echo  Ex: https://seu-link.trycloudflare.com/jogador
echo ============================================================
echo.
echo  Dica: Configure MASTER_PIN no .env para proteger o painel do Mestre.
echo.
pause
