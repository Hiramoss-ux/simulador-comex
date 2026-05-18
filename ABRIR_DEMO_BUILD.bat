@echo off
chcp 65001 >nul
setlocal
title SIMULADOR COMEX - Demo build

set "APP_DIR=%~dp0"

echo.
echo ============================================================
echo  SIMULADOR COMEX - Demo build local
echo ============================================================
echo.

cd /d "%APP_DIR%"

where node >nul 2>&1
if errorlevel 1 (
    echo [ERRO] Node.js nao encontrado no PATH.
    echo        Instale o Node.js LTS e execute novamente.
    pause
    exit /b 1
)

where npm >nul 2>&1
if errorlevel 1 (
    echo [ERRO] npm nao encontrado no PATH.
    pause
    exit /b 1
)

if not exist "%APP_DIR%node_modules" (
    echo [1/3] Dependencias nao encontradas. Executando npm install...
    call npm install
    if errorlevel 1 (
        echo [ERRO] npm install falhou.
        pause
        exit /b 1
    )
) else (
    echo [1/3] Dependencias Node encontradas.
)

echo.
echo [2/3] Gerando build de producao...
call npm run build
if errorlevel 1 (
    echo [ERRO] Build falhou. Corrija antes de abrir a demo.
    pause
    exit /b 1
)

echo.
echo [3/3] Abrindo demo build...
node scripts\serveDist.mjs --host 127.0.0.1 --port 4173 --open

endlocal
