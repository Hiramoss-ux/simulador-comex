import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const distDir = path.join(root, 'dist');
const distIndex = path.join(distDir, 'index.html');
const releaseDir = path.join(root, 'release');
const packageDir = path.join(releaseDir, 'simulador-comex-demo');
const packageDistDir = path.join(packageDir, 'dist');
const packageScriptsDir = path.join(packageDir, 'scripts');
const packageDocsDir = path.join(packageDir, 'docs');
const packagePrintsDir = path.join(packageDir, 'prints-linkedin');

function ensureInsideRoot(targetPath) {
  const relative = path.relative(root, targetPath);
  if (relative.startsWith('..') || path.isAbsolute(relative)) {
    throw new Error(`Caminho fora da pasta do projeto: ${targetPath}`);
  }
}

function assertFile(filePath, message) {
  if (!fs.existsSync(filePath)) throw new Error(message);
}

function countFiles(dir) {
  let count = 0;
  let bytes = 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      const child = countFiles(fullPath);
      count += child.count;
      bytes += child.bytes;
    } else {
      count += 1;
      bytes += fs.statSync(fullPath).size;
    }
  }
  return { count, bytes };
}

function writeText(relativePath, content) {
  const filePath = path.join(packageDir, relativePath);
  ensureInsideRoot(filePath);
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content, 'utf8');
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function main() {
  assertFile(distIndex, 'dist/index.html nao encontrado. Rode npm run build antes de empacotar.');
  assertFile(path.join(root, 'scripts', 'serveDist.mjs'), 'scripts/serveDist.mjs nao encontrado.');

  ensureInsideRoot(packageDir);
  fs.rmSync(packageDir, { recursive: true, force: true });
  fs.mkdirSync(packageScriptsDir, { recursive: true });

  fs.cpSync(distDir, packageDistDir, { recursive: true });
  fs.copyFileSync(path.join(root, 'scripts', 'serveDist.mjs'), path.join(packageScriptsDir, 'serveDist.mjs'));
  fs.copyFileSync(path.join(root, 'scripts', 'secureDemoServer.mjs'), path.join(packageScriptsDir, 'secureDemoServer.mjs'));
  if (fs.existsSync(path.join(root, 'docs', 'DEMO_EDUCOMEX.md'))) {
    fs.mkdirSync(packageDocsDir, { recursive: true });
    fs.copyFileSync(path.join(root, 'docs', 'DEMO_EDUCOMEX.md'), path.join(packageDocsDir, 'DEMO_EDUCOMEX.md'));
  }
  if (fs.existsSync(path.join(root, 'docs', 'DEMO_REMOTA_SEGURA.md'))) {
    fs.mkdirSync(packageDocsDir, { recursive: true });
    fs.copyFileSync(path.join(root, 'docs', 'DEMO_REMOTA_SEGURA.md'), path.join(packageDocsDir, 'DEMO_REMOTA_SEGURA.md'));
  }
  if (fs.existsSync(path.join(root, 'prints-linkedin'))) {
    fs.cpSync(path.join(root, 'prints-linkedin'), packagePrintsDir, { recursive: true });
  }

  writeText('ABRIR_DEMO_PORTATIL.bat', `@echo off
chcp 65001 >nul
setlocal
title SIMULADOR COMEX - Demo portatil

cd /d "%~dp0"

where node >nul 2>&1
if errorlevel 1 (
    echo [ERRO] Node.js nao encontrado no PATH.
    echo        Instale o Node.js LTS: https://nodejs.org/
    pause
    exit /b 1
)

node scripts\\serveDist.mjs --host 127.0.0.1 --port 4173 --open

endlocal
`);

  writeText('ABRIR_NA_REDE_LOCAL.bat', `@echo off
chcp 65001 >nul
setlocal
title SIMULADOR COMEX - Demo na rede local

cd /d "%~dp0"

where node >nul 2>&1
if errorlevel 1 (
    echo [ERRO] Node.js nao encontrado no PATH.
    echo        Instale o Node.js LTS: https://nodejs.org/
    pause
    exit /b 1
)

node scripts\\serveDist.mjs --host 0.0.0.0 --port 4173 --open

endlocal
`);

  writeText('ABRIR_DEMO_SEGURA_PORTATIL.bat', `@echo off
chcp 65001 >nul
setlocal
title SIMULADOR COMEX - Demo segura portatil

cd /d "%~dp0"

where node >nul 2>&1
if errorlevel 1 (
    echo [ERRO] Node.js nao encontrado no PATH.
    echo        Instale o Node.js LTS: https://nodejs.org/
    pause
    exit /b 1
)

node scripts\\secureDemoServer.mjs --host 127.0.0.1 --port 4174 --open

endlocal
`);

  const stats = countFiles(packageDir);
  writeText('README_DEMO_LOCAL.md', `# Simulador COMEX - Demo local

Esta pasta contem uma versao buildada do Simulador COMEX para demonstracao local.

## Roteiro EduComex

Para uma conversa com EduComex/Yuri da Cunha Ferreira, use:

\`\`\`txt
docs\\DEMO_EDUCOMEX.md
\`\`\`

Os prints de apoio ficam em:

\`\`\`txt
prints-linkedin
\`\`\`

## Demo segura com senha

Para abrir uma versao local com senha e sessao temporaria:

\`\`\`bat
ABRIR_DEMO_SEGURA_PORTATIL.bat
\`\`\`

Para expor essa demo por tunel, leia:

\`\`\`txt
docs\\DEMO_REMOTA_SEGURA.md
\`\`\`

## Como abrir

De duplo clique em:

\`\`\`bat
ABRIR_DEMO_PORTATIL.bat
\`\`\`

O app deve abrir em:

\`\`\`txt
http://127.0.0.1:4173
\`\`\`

## Abrir na mesma rede

Se quiser testar em outro dispositivo na mesma rede Wi-Fi, use:

\`\`\`bat
ABRIR_NA_REDE_LOCAL.bat
\`\`\`

O terminal vai mostrar os enderecos possiveis da rede local.

## Requisito

Esta demo precisa apenas de Node.js instalado na maquina que vai abrir a pasta.

Gerado em: ${new Date().toISOString()}
Arquivos: ${stats.count}
Tamanho aproximado: ${formatBytes(stats.bytes)}
`);

  writeText('manifest.json', `${JSON.stringify({
    name: 'simulador-comex-demo',
    createdAt: new Date().toISOString(),
    files: stats.count,
    bytes: stats.bytes,
    entrypoint: 'ABRIR_DEMO_PORTATIL.bat',
    secureEntrypoint: 'ABRIR_DEMO_SEGURA_PORTATIL.bat',
    localUrl: 'http://127.0.0.1:4173',
    secureLocalUrl: 'http://127.0.0.1:4174',
  }, null, 2)}\n`);

  console.log('');
  console.log('============================================================');
  console.log(' SIMULADOR COMEX - Pacote de demo');
  console.log('============================================================');
  console.log(`[OK] Pasta criada: ${packageDir}`);
  console.log(`[OK] Arquivos: ${stats.count}`);
  console.log(`[OK] Tamanho: ${formatBytes(stats.bytes)}`);
  console.log('');
  console.log('Abra: release\\simulador-comex-demo\\ABRIR_DEMO_PORTATIL.bat');
}

main();
