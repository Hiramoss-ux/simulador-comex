@echo off
chcp 65001 >nul
setlocal EnableExtensions EnableDelayedExpansion
title SIMULADOR COMEX - Inicializando

set "APP_DIR=%~dp0"
set "OLLAMA_BIN=%LOCALAPPDATA%\Programs\Ollama\ollama.exe"
set "OLLAMA_MODELS_DIR=D:\LLM\Ollama\models"
set "AI_MODEL=gemma3:4b"
set "MODEL_CANDIDATES=gemma3:4b qwen3-vl:8b qwen3.6:35b-a3b qwen3.6:27b gemma4:26b"

echo.
echo ============================================================
echo  SIMULADOR COMEX - Ambiente de Treinamento
echo ============================================================
echo.

cd /d "%APP_DIR%"

where node >nul 2>&1
if errorlevel 1 (
    echo [ERRO] Node.js nao encontrado no PATH.
    echo        Instale o Node.js LTS e execute este arquivo novamente.
    echo        Download: https://nodejs.org/
    pause
    exit /b 1
)

where npm >nul 2>&1
if errorlevel 1 (
    echo [ERRO] npm nao encontrado no PATH.
    echo        Reinstale o Node.js LTS marcando a opcao de instalar npm.
    pause
    exit /b 1
)

if not exist "%APP_DIR%package.json" (
    echo [ERRO] package.json nao encontrado em "%APP_DIR%".
    echo        Confirme se este BAT esta dentro da pasta do Simulador COMEX.
    pause
    exit /b 1
)

if not exist "%APP_DIR%node_modules" (
    echo [0/5] Dependencias nao encontradas. Executando npm install...
    call npm install
    if errorlevel 1 (
        echo [ERRO] npm install falhou. Verifique a internet e tente novamente.
        pause
        exit /b 1
    )
) else (
    echo [0/5] Dependencias Node encontradas.
)

if not exist "%OLLAMA_MODELS_DIR%" (
    echo [1/5] Criando pasta de modelos em "%OLLAMA_MODELS_DIR%"...
    mkdir "%OLLAMA_MODELS_DIR%" >nul 2>&1
) else (
    echo [1/5] Pasta de modelos encontrada.
)

set "OLLAMA_MODELS=%OLLAMA_MODELS_DIR%"
setx OLLAMA_MODELS "%OLLAMA_MODELS_DIR%" >nul 2>&1

if not exist "%OLLAMA_BIN%" (
    echo [2/5] Ollama nao encontrado.
    echo       O app vai abrir normalmente, mas a IA ficara em modo offline/provisorio.
    echo       Para usar IA: https://ollama.com/download
    goto START_APP
)

echo [2/5] Ollama encontrado.

echo [3/5] Reiniciando servidor Ollama em segundo plano...
taskkill /f /im ollama.exe >nul 2>&1
timeout /t 1 /nobreak >nul
start /min "Ollama Server" "%OLLAMA_BIN%" serve
timeout /t 3 /nobreak >nul

echo [4/5] Verificando modelos locais recomendados...
set "SELECTED_MODEL="
for %%M in (%MODEL_CANDIDATES%) do (
    "%OLLAMA_BIN%" list 2>nul | findstr /i /c:"%%M" >nul
    if not errorlevel 1 if not defined SELECTED_MODEL set "SELECTED_MODEL=%%M"
)

if defined SELECTED_MODEL (
    set "AI_MODEL=!SELECTED_MODEL!"
    echo       Modelo selecionado: !AI_MODEL!
) else (
    echo       Nenhum modelo recomendado encontrado.
    echo       Modelo leve sugerido: %AI_MODEL%
    choice /C SN /N /M "       Baixar %AI_MODEL% agora? [S/N] "
    if errorlevel 2 (
        echo       Pulando download. O app pode usar fallback ou modo offline.
    ) else (
        "%OLLAMA_BIN%" pull %AI_MODEL%
        if errorlevel 1 (
            echo       Falha ao baixar %AI_MODEL%. O app abrira em fallback/offline.
        )
    )
)

:START_APP
echo.
echo [5/5] Iniciando app em http://localhost:5173
echo.
echo Para encerrar o app, feche esta janela.
echo Se o PC ficar pesado, rode:
echo   taskkill /f /im ollama.exe
echo   taskkill /f /im node.exe
echo.

set "VITE_AI_MODEL=%AI_MODEL%"
call npm run dev -- --open

endlocal
