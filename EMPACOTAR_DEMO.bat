@echo off
chcp 65001 >nul
setlocal
title SIMULADOR COMEX - Empacotar demo

set "APP_DIR=%~dp0"
set "RELEASE_DIR=%APP_DIR%release"
set "PACKAGE_DIR=%RELEASE_DIR%\simulador-comex-demo"
set "ZIP_PATH=%RELEASE_DIR%\simulador-comex-demo.zip"

echo.
echo ============================================================
echo  SIMULADOR COMEX - Empacotar demo local
echo ============================================================
echo.

cd /d "%APP_DIR%"

where node >nul 2>&1
if errorlevel 1 (
    echo [ERRO] Node.js nao encontrado no PATH.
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
    echo [1/4] Dependencias nao encontradas. Executando npm install...
    call npm install
    if errorlevel 1 (
        echo [ERRO] npm install falhou.
        pause
        exit /b 1
    )
) else (
    echo [1/4] Dependencias Node encontradas.
)

echo.
echo [2/4] Gerando build de producao...
call npm run build
if errorlevel 1 (
    echo [ERRO] Build falhou.
    pause
    exit /b 1
)

echo.
echo [3/4] Montando pasta de demo...
call npm run package:demo
if errorlevel 1 (
    echo [ERRO] Empacotamento falhou.
    pause
    exit /b 1
)

echo.
echo [4/4] Gerando ZIP...
powershell -NoProfile -ExecutionPolicy Bypass -Command "$release = Resolve-Path '%RELEASE_DIR%'; $package = Resolve-Path '%PACKAGE_DIR%'; $zip = '%ZIP_PATH%'; if (-not ($package.Path.StartsWith($release.Path))) { throw 'Caminho de pacote fora de release.' }; if (Test-Path -LiteralPath $zip) { Remove-Item -LiteralPath $zip -Force }; Compress-Archive -LiteralPath $package.Path -DestinationPath $zip -Force"
if errorlevel 1 (
    echo [ERRO] ZIP falhou. A pasta de demo foi criada em:
    echo %PACKAGE_DIR%
    pause
    exit /b 1
)

echo.
echo ============================================================
echo  DEMO EMPACOTADA
echo ============================================================
echo Pasta: %PACKAGE_DIR%
echo ZIP:   %ZIP_PATH%
echo.
pause

endlocal
