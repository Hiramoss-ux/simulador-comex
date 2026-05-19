@echo off
chcp 65001 >nul
setlocal
title SIMULADOR COMEX - Demo segura

cd /d "%~dp0"

where node >nul 2>&1
if errorlevel 1 (
    echo [ERRO] Node.js nao encontrado no PATH.
    echo        Instale o Node.js LTS: https://nodejs.org/
    pause
    exit /b 1
)

where npm >nul 2>&1
if errorlevel 1 (
    echo [ERRO] npm nao encontrado no PATH.
    echo        Reinstale o Node.js LTS marcando npm.
    pause
    exit /b 1
)

echo.
echo ============================================================
echo  SIMULADOR COMEX - Demo segura
echo ============================================================
echo.
echo Este modo gera o build de producao e abre uma demo com senha.
echo A senha sera exibida nesta janela.
echo.

call npm run build
if errorlevel 1 (
    echo.
    echo [ERRO] Build falhou. Corrija antes de abrir a demo segura.
    pause
    exit /b 1
)

echo.
echo Iniciando servidor seguro...
echo.
node scripts\secureDemoServer.mjs --host 127.0.0.1 --port 4174 --open

endlocal
