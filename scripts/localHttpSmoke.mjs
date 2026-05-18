import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { spawn } from 'node:child_process';

const root = process.cwd();
const distIndex = path.join(root, 'dist', 'index.html');
const viteBin = path.join(root, 'node_modules', 'vite', 'bin', 'vite.js');

function assertFile(filePath, message) {
  if (!fs.existsSync(filePath)) {
    throw new Error(message);
  }
}

async function getFreePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      const port = typeof address === 'object' && address ? address.port : null;
      server.close(() => {
        if (port) resolve(port);
        else reject(new Error('Nao foi possivel reservar uma porta local livre.'));
      });
    });
  });
}

async function waitForOk(url, attempts = 80) {
  let lastError = null;

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      const response = await fetch(url, { cache: 'no-store' });
      if (response.ok) return response;
      lastError = new Error(`HTTP ${response.status} em ${url}`);
    } catch (error) {
      lastError = error;
    }

    await new Promise(resolve => setTimeout(resolve, 250));
  }

  throw lastError || new Error(`Timeout acessando ${url}`);
}

function extractAssetPaths(html) {
  const paths = new Set();
  const pattern = /\b(?:src|href)="([^"]+)"/g;
  let match = pattern.exec(html);

  while (match) {
    const value = match[1];
    if (value.startsWith('/assets/')) {
      paths.add(value);
    }
    match = pattern.exec(html);
  }

  return [...paths];
}

function stopPreview(child) {
  if (!child || child.killed) return;
  child.kill('SIGTERM');
  setTimeout(() => {
    if (!child.killed) child.kill('SIGKILL');
  }, 1000).unref();
}

async function main() {
  assertFile(distIndex, 'dist/index.html nao encontrado. Rode npm run build antes do smoke local.');
  assertFile(viteBin, 'Vite nao encontrado em node_modules. Rode npm install antes do smoke local.');

  const port = await getFreePort();
  const url = `http://127.0.0.1:${port}`;
  const logs = [];
  const preview = spawn(process.execPath, [
    viteBin,
    'preview',
    '--host',
    '127.0.0.1',
    '--port',
    String(port),
    '--strictPort',
  ], {
    cwd: root,
    env: { ...process.env, FORCE_COLOR: '0' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  preview.stdout.on('data', chunk => logs.push(String(chunk)));
  preview.stderr.on('data', chunk => logs.push(String(chunk)));

  try {
    const homeResponse = await waitForOk(url);
    const html = await homeResponse.text();

    if (!html.includes('id="root"')) {
      throw new Error('HTML carregou, mas nao contem o elemento raiz do React.');
    }

    const assetPaths = extractAssetPaths(html);
    if (assetPaths.length === 0) {
      throw new Error('HTML carregou, mas nenhum asset de build foi encontrado.');
    }

    const assetResults = await Promise.all(assetPaths.map(async (assetPath) => {
      const assetResponse = await fetch(`${url}${assetPath}`, { cache: 'no-store' });
      return {
        path: assetPath,
        ok: assetResponse.ok,
        status: assetResponse.status,
      };
    }));

    const failedAssets = assetResults.filter(asset => !asset.ok);
    if (failedAssets.length > 0) {
      const detail = failedAssets.map(asset => `${asset.path} HTTP ${asset.status}`).join('; ');
      throw new Error(`Assets de build falharam: ${detail}`);
    }

    console.log('');
    console.log('============================================================');
    console.log(' SIMULADOR COMEX - Smoke HTTP local');
    console.log('============================================================');
    console.log(`[OK] Preview local respondeu em ${url}`);
    console.log('[OK] HTML contem raiz React');
    console.log(`[OK] ${assetResults.length} asset(s) de build carregaram com HTTP 200`);
    console.log('Resultado: SMOKE HTTP OK. Build abre via servidor local.');
  } catch (error) {
    console.error('');
    console.error('============================================================');
    console.error(' SIMULADOR COMEX - Smoke HTTP local');
    console.error('============================================================');
    console.error(`[ERRO] ${error.message}`);
    if (logs.length > 0) {
      console.error('');
      console.error('Logs do preview:');
      console.error(logs.join('').trim());
    }
    process.exitCode = 1;
  } finally {
    stopPreview(preview);
  }
}

main().catch((error) => {
  console.error(`[ERRO] ${error.message}`);
  process.exit(1);
});
