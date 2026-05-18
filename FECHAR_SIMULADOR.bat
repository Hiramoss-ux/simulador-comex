@echo off
chcp 65001 >nul
title SIMULADOR COMEX - Encerrando processos

echo.
echo Encerrando processos que podem estar pesando o PC...
echo.

taskkill /f /im ollama.exe >nul 2>&1
if errorlevel 1 (
    echo Ollama: nenhum processo encontrado.
) else (
    echo Ollama: encerrado.
)

taskkill /f /im node.exe >nul 2>&1
if errorlevel 1 (
    echo Node/Vite: nenhum processo encontrado.
) else (
    echo Node/Vite: encerrado.
)

echo.
echo Concluido. Pode fechar esta janela.
pause >nul
