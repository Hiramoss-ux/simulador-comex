import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const distDir = path.join(root, 'dist');
const releaseDir = path.join(root, 'release');
const packageDir = path.join(releaseDir, 'simulador-comex-cloud-demo');
const manifestPath = path.join(packageDir, 'DEMO_CLOUD_MANIFEST.json');
const demoUsername = process.env.CLOUD_DEMO_USERNAME || '';
const demoPassword = process.env.CLOUD_DEMO_PASSWORD || '';

function assertFile(filePath, message) {
  if (!fs.existsSync(filePath)) throw new Error(message);
}

function ensureInsideRoot(targetPath) {
  const relative = path.relative(root, targetPath);
  if (relative.startsWith('..') || path.isAbsolute(relative)) {
    throw new Error(`Caminho fora da pasta do projeto: ${targetPath}`);
  }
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

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function main() {
  assertFile(path.join(distDir, 'index.html'), 'dist/index.html nao encontrado. Rode npm run build antes de empacotar.');
  ensureInsideRoot(packageDir);

  fs.rmSync(packageDir, { recursive: true, force: true });
  fs.mkdirSync(releaseDir, { recursive: true });
  fs.cpSync(distDir, packageDir, { recursive: true });

  if (demoPassword) {
    const username = demoUsername || 'demo';
    const workerSource = `const USERNAME = ${JSON.stringify(username)};
const PASSWORD = ${JSON.stringify(demoPassword)};
const EXPIRES_AT = ${JSON.stringify(process.env.CLOUD_DEMO_EXPIRES_AT || '')};

function unauthorized() {
  return new Response('Acesso restrito ao Simulador COMEX.', {
    status: 401,
    headers: {
      'WWW-Authenticate': 'Basic realm="Simulador COMEX Demo", charset="UTF-8"',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow, noarchive',
    },
  });
}

function isAuthorized(request) {
  const authorization = request.headers.get('Authorization') || '';
  const expected = 'Basic ' + btoa(USERNAME + ':' + PASSWORD);
  return authorization === expected;
}

export default {
  async fetch(request, env) {
    if (EXPIRES_AT && Date.now() > Date.parse(EXPIRES_AT)) {
      return new Response('Demo expirada.', {
        status: 410,
        headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow, noarchive' },
      });
    }

    if (!isAuthorized(request)) return unauthorized();

    const response = await env.ASSETS.fetch(request);
    const headers = new Headers(response.headers);
    headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
    headers.set('X-Content-Type-Options', 'nosniff');
    headers.set('Referrer-Policy', 'no-referrer');
    headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
    return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
  },
};
`;
    fs.writeFileSync(path.join(packageDir, '_worker.js'), workerSource, 'utf8');
  }

  const stats = countFiles(packageDir);
  const manifest = {
    name: 'simulador-comex-cloud-demo',
    createdAt: new Date().toISOString(),
    source: 'dist',
    files: stats.count,
    bytes: stats.bytes,
    recommendedHost: 'Cloudflare Pages Direct Upload',
    protectedByWorkerBasicAuth: Boolean(demoPassword),
    notes: [
      'Pacote contem apenas build estatico, nao contem src, .git, node_modules ou snapshots de registro.',
      demoPassword
        ? 'Pacote inclui _worker.js com Basic Auth na borda do Cloudflare Pages.'
        : 'Protecao real de acesso deve ser feita no provedor, por exemplo Cloudflare Access com allowlist de email, ou gere o pacote com CLOUD_DEMO_PASSWORD.',
      'IA local/Ollama nao funciona neste pacote cloud estatico; usar fallback offline ou backend futuro.',
    ],
  };

  fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');

  console.log('');
  console.log('============================================================');
  console.log(' SIMULADOR COMEX - Pacote cloud estatico');
  console.log('============================================================');
  console.log(`[OK] Pasta criada: ${packageDir}`);
  console.log(`[OK] Arquivos: ${stats.count}`);
  console.log(`[OK] Tamanho: ${formatBytes(stats.bytes)}`);
  console.log('');
  console.log('Para publicar, envie a pasta release/simulador-comex-cloud-demo por Cloudflare Pages Direct Upload.');
}

main();
