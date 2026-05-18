@echo off
setlocal
title Publicar Simulador COMEX no GitHub privado

cd /d "%~dp0"

set "GH=C:\Program Files\GitHub CLI\gh.exe"
if not exist "%GH%" (
  echo GitHub CLI nao encontrado em "%GH%".
  echo Instale pelo winget: winget install --id GitHub.cli -e
  pause
  exit /b 1
)

git rev-parse --is-inside-work-tree >nul 2>&1
if errorlevel 1 (
  echo Esta pasta ainda nao e um repositorio Git.
  pause
  exit /b 1
)

"%GH%" auth status >nul 2>&1
if errorlevel 1 (
  echo Faça login na sua conta GitHub na janela/navegador que vai abrir.
  "%GH%" auth login --hostname github.com --web --git-protocol https
  if errorlevel 1 (
    echo Login no GitHub nao concluido.
    pause
    exit /b 1
  )
)

git branch -M main
git remote remove origin >nul 2>&1

echo Criando repositorio privado Hiramoss-ux/simulador-comex e enviando codigo...
"%GH%" repo create Hiramoss-ux/simulador-comex --private --source=. --remote=origin --push
if errorlevel 1 (
  echo.
  echo Se o repositorio ja existir, tentando apenas conectar e enviar...
  git remote add origin https://github.com/Hiramoss-ux/simulador-comex.git
  git push -u origin main
  if errorlevel 1 (
    echo Falha ao publicar no GitHub.
    pause
    exit /b 1
  )
)

echo.
echo Publicado com sucesso:
echo https://github.com/Hiramoss-ux/simulador-comex
pause
