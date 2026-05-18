import fs from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';

const root = process.cwd();
const distDir = path.join(root, 'dist');
const distIndex = path.join(distDir, 'index.html');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

function getArg(name, fallback = '') {
  const prefix = `--${name}=`;
  const inline = process.argv.find(arg => arg.startsWith(prefix));
  if (inline) return inline.slice(prefix.length);
  const index = process.argv.indexOf(`--${name}`);
  return index >= 0 ? process.argv[index + 1] || fallback : fallback;
}

function hasFlag(name) {
  return process.argv.includes(`--${name}`);
}

async function isPortFree(host, port) {
  return new Promise(resolve => {
    const server = net.createServer();
    server.once('error', () => resolve(false));
    server.listen(port, host, () => {
      server.close(() => resolve(true));
    });
  });
}

async function findPort(host, preferredPort) {
  let port = Number(preferredPort) || 4173;
  for (let attempt = 0; attempt < 40; attempt += 1) {
    if (await isPortFree(host, port)) return port;
    port += 1;
  }
  throw new Error('Nao foi possivel encontrar uma porta livre para servir o build.');
}

function listLanUrls(port) {
  const urls = [];
  for (const addresses of Object.values(os.networkInterfaces())) {
    for (const address of addresses || []) {
      if (address.family === 'IPv4' && !address.internal) {
        urls.push(`http://${address.address}:${port}`);
      }
    }
  }
  return urls;
}

function openBrowser(url) {
  const command = process.platform === 'win32'
    ? 'cmd'
    : process.platform === 'darwin'
      ? 'open'
      : 'xdg-open';
  const args = process.platform === 'win32'
    ? ['/c', 'start', '""', url]
    : [url];

  const child = spawn(command, args, { stdio: 'ignore', detached: true });
  child.unref();
}

function resolveRequestPath(url) {
  const requestUrl = new URL(url, 'http://localhost');
  const decodedPath = decodeURIComponent(requestUrl.pathname);
  const normalizedPath = path.normalize(decodedPath).replace(/^(\.\.[/\\])+/, '');
  const filePath = path.join(distDir, normalizedPath);
  const relative = path.relative(distDir, filePath);

  if (relative.startsWith('..') || path.isAbsolute(relative)) {
    return null;
  }

  return filePath;
}

function sendFile(response, filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const type = MIME_TYPES[ext] || 'application/octet-stream';
  const stream = fs.createReadStream(filePath);

  response.writeHead(200, {
    'Content-Type': type,
    'Cache-Control': ext === '.html' ? 'no-store' : 'public, max-age=31536000, immutable',
  });
  stream.pipe(response);
  stream.on('error', () => {
    if (!response.headersSent) response.writeHead(500);
    response.end('Erro lendo arquivo.');
  });
}

async function main() {
  if (!fs.existsSync(distIndex)) {
    throw new Error('dist/index.html nao encontrado. Rode npm run build antes de abrir a demo build.');
  }

  const host = getArg('host', '127.0.0.1');
  const port = await findPort(host, getArg('port', '4173'));
  const server = http.createServer((request, response) => {
    if (!['GET', 'HEAD'].includes(request.method || 'GET')) {
      response.writeHead(405);
      response.end('Metodo nao permitido.');
      return;
    }

    const filePath = resolveRequestPath(request.url || '/');
    if (!filePath) {
      response.writeHead(403);
      response.end('Acesso negado.');
      return;
    }

    const candidate = fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()
      ? path.join(filePath, 'index.html')
      : filePath;
    const finalPath = fs.existsSync(candidate) ? candidate : distIndex;

    if (request.method === 'HEAD') {
      response.writeHead(200);
      response.end();
      return;
    }

    sendFile(response, finalPath);
  });

  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, host, resolve);
  });

  const localUrl = `http://${host === '0.0.0.0' ? '127.0.0.1' : host}:${port}`;
  console.log('');
  console.log('============================================================');
  console.log(' SIMULADOR COMEX - Demo build');
  console.log('============================================================');
  console.log(`[OK] Servindo dist em ${localUrl}`);

  if (host === '0.0.0.0') {
    const lanUrls = listLanUrls(port);
    if (lanUrls.length > 0) {
      console.log('');
      console.log('URLs possiveis na mesma rede:');
      for (const url of lanUrls) console.log(`- ${url}`);
    }
  }

  console.log('');
  console.log('Para encerrar, pressione Ctrl+C nesta janela.');

  if (hasFlag('open')) openBrowser(localUrl);
}

main().catch(error => {
  console.error(`[ERRO] ${error.message}`);
  process.exit(1);
});
