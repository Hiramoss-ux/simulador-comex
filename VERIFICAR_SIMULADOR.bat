@echo off
chcp 65001 >nul
setlocal
title SIMULADOR COMEX - Verificacao de saude

set "APP_DIR=%~dp0"

echo.
echo ============================================================
echo  SIMULADOR COMEX - Verificacao de saude
echo ============================================================
echo.

cd /d "%APP_DIR%"

if not exist "%APP_DIR%package.json" (
    echo [ERRO] package.json nao encontrado em "%APP_DIR%".
    echo        Confirme se este BAT esta dentro da pasta do Simulador COMEX.
    pause
    exit /b 1
)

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
    echo [1/6] Dependencias nao encontradas. Executando npm install...
    call npm install
    if errorlevel 1 (
        echo [ERRO] npm install falhou.
        pause
        exit /b 1
    )
) else (
    echo [1/6] Dependencias Node encontradas.
)

echo.
echo [2/6] Rodando doctor local diario...
call npm run doctor
if errorlevel 1 (
    echo.
    echo [ERRO] Doctor local falhou. Corrija os itens indicados antes de usar uma sessao longa.
    pause
    exit /b 1
)

echo.
echo [3/6] Rodando testes automatizados...
call npm test
if errorlevel 1 (
    echo.
    echo [ERRO] Testes falharam. Corrija antes de usar uma sessao longa.
    pause
    exit /b 1
)

echo.
echo [4/6] Gerando build de producao...
call npm run build
if errorlevel 1 (
    echo.
    echo [ERRO] Build falhou. O app pode nao abrir corretamente.
    pause
    exit /b 1
)

echo.
echo [5/6] Validando preview HTTP local...
call npm run smoke:local
if errorlevel 1 (
    echo.
    echo [ERRO] Smoke HTTP falhou. O build foi gerado, mas nao abriu corretamente no servidor local.
    pause
    exit /b 1
)

echo.
echo [6/6] Auditando checklist final...
call npm run checklist:final
if errorlevel 1 (
    echo.
    echo [ERRO] Auditoria da checklist final falhou. Revise os itens indicados.
    pause
    exit /b 1
)

echo.
echo ============================================================
echo  SAUDE OK - doctor, testes, build, smoke HTTP e checklist passaram.
echo ============================================================
echo.
echo Para estudar, rode INICIAR_SIMULADOR.bat.
pause

endlocal
