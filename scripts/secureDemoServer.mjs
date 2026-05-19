import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';

const root = process.cwd();
const distDir = path.join(root, 'dist');
const distIndex = path.join(distDir, 'index.html');
const sessionCookie = 'simulador_demo_session';
const maxBodyBytes = 8 * 1024;
const maxProxyBodyBytes = 256 * 1024;
const maxProxyResponseBytes = 2 * 1024 * 1024;
const ollamaHost = '127.0.0.1';
const ollamaPort = 11434;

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

function generatePassword() {
  return crypto.randomBytes(4).toString('hex').toUpperCase();
}

function generateToken() {
  return crypto.randomBytes(32).toString('base64url');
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
  let port = Number(preferredPort) || 4174;
  for (let attempt = 0; attempt < 40; attempt += 1) {
    if (await isPortFree(host, port)) return port;
    port += 1;
  }
  throw new Error('Nao foi possivel encontrar uma porta livre para servir a demo segura.');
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

function parseCookies(request) {
  const header = request.headers.cookie || '';
  return Object.fromEntries(
    header
      .split(';')
      .map(part => part.trim())
      .filter(Boolean)
      .map(part => {
        const index = part.indexOf('=');
        if (index < 0) return [part, ''];
        return [part.slice(0, index), decodeURIComponent(part.slice(index + 1))];
      }),
  );
}

function baseHeaders(extra = {}) {
  return {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'no-referrer',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
    'X-Robots-Tag': 'noindex, nofollow, noarchive',
    ...extra,
  };
}

function send(response, status, body, headers = {}) {
  response.writeHead(status, baseHeaders(headers));
  response.end(body);
}

function sendJson(response, status, payload) {
  send(response, status, JSON.stringify(payload), {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
}

function redirect(response, location) {
  response.writeHead(302, baseHeaders({ Location: location, 'Cache-Control': 'no-store' }));
  response.end();
}

function renderLoginPage({ error = '', ttlMinutes }) {
  return `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="noindex,nofollow,noarchive" />
  <title>Simulador COMEX - Acesso demo</title>
  <style>
    :root { color-scheme: light; font-family: Inter, Segoe UI, Arial, sans-serif; }
    body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #eef3f8; color: #071d41; }
    main { width: min(440px, calc(100vw - 32px)); background: #fff; border: 1px solid #d9e3f0; border-radius: 10px; padding: 28px; box-shadow: 0 18px 50px rgba(7,29,65,.12); }
    .tag { display: inline-flex; align-items: center; padding: 6px 10px; border-radius: 999px; background: #e0edff; color: #1351b4; font-size: 12px; font-weight: 800; text-transform: uppercase; letter-spacing: .04em; }
    h1 { margin: 16px 0 8px; font-size: 24px; line-height: 1.15; }
    p { margin: 0 0 18px; color: #425466; font-size: 14px; line-height: 1.55; }
    label { display: block; font-weight: 800; font-size: 13px; margin-bottom: 8px; }
    input { box-sizing: border-box; width: 100%; border: 1px solid #b6c4d6; border-radius: 8px; padding: 12px 14px; font-size: 16px; }
    button { width: 100%; border: 0; border-radius: 8px; margin-top: 14px; padding: 12px 14px; background: #1351b4; color: #fff; font-weight: 800; font-size: 15px; cursor: pointer; }
    button:hover { background: #0b3d8a; }
    .error { margin: 0 0 14px; padding: 10px 12px; border-radius: 8px; background: #fff1f2; color: #9f1239; border: 1px solid #fecdd3; font-size: 13px; font-weight: 700; }
    .foot { margin-top: 16px; font-size: 12px; color: #667085; }
  </style>
</head>
<body>
  <main>
    <span class="tag">Acesso controlado</span>
    <h1>Simulador COMEX</h1>
    <p>Ambiente privado de demonstracao. A sessao expira automaticamente em ${ttlMinutes} minutos.</p>
    ${error ? `<div class="error">${error}</div>` : ''}
    <form method="post" action="/login">
      <label for="password">Senha da demo</label>
      <input id="password" name="password" type="password" autocomplete="current-password" autofocus required />
      <button type="submit">Entrar na demo</button>
    </form>
    <div class="foot">Nao compartilhe este acesso fora da demonstracao combinada.</div>
  </main>
</body>
</html>`;
}

function resolveRequestPath(url) {
  const requestUrl = new URL(url, 'http://localhost');
  const decodedPath = decodeURIComponent(requestUrl.pathname);
  if (decodedPath.endsWith('.map')) return null;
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

  response.writeHead(200, baseHeaders({
    'Content-Type': type,
    'Cache-Control': 'no-store, max-age=0',
  }));
  stream.pipe(response);
  stream.on('error', () => {
    if (!response.headersSent) response.writeHead(500, baseHeaders());
    response.end('Erro lendo arquivo.');
  });
}

async function readBody(request, limit = maxBodyBytes) {
  return new Promise((resolve, reject) => {
    let body = '';
    request.setEncoding('utf8');
    request.on('data', chunk => {
      body += chunk;
      if (body.length > limit) {
        reject(new Error('Corpo da requisicao muito grande.'));
        request.destroy();
      }
    });
    request.on('end', () => resolve(body));
    request.on('error', reject);
  });
}

async function proxyOllamaRequest(request, response, { method, path: proxyPath }) {
  if (request.method !== method) {
    sendJson(response, 405, { error: 'METHOD_NOT_ALLOWED' });
    return;
  }

  let requestBody = '';
  try {
    if (method === 'POST') {
      requestBody = await readBody(request, maxProxyBodyBytes);
    }
  } catch {
    sendJson(response, 413, { error: 'REQUEST_TOO_LARGE' });
    return;
  }

  await new Promise(resolve => {
    const headers = {
      Accept: 'application/json',
    };

    if (method === 'POST') {
      headers['Content-Type'] = 'application/json';
      headers['Content-Length'] = Buffer.byteLength(requestBody);
    }

    const proxyRequest = http.request({
      host: ollamaHost,
      port: ollamaPort,
      path: proxyPath,
      method,
      headers,
      timeout: 125_000,
    }, proxyResponse => {
      let responseBody = '';
      proxyResponse.setEncoding('utf8');
      proxyResponse.on('data', chunk => {
        responseBody += chunk;
        if (responseBody.length > maxProxyResponseBytes) {
          proxyRequest.destroy(new Error('Ollama response too large.'));
        }
      });
      proxyResponse.on('end', () => {
        send(response, proxyResponse.statusCode || 502, responseBody, {
          'Content-Type': proxyResponse.headers['content-type'] || 'application/json; charset=utf-8',
          'Cache-Control': 'no-store',
        });
        resolve();
      });
    });

    proxyRequest.on('timeout', () => {
      proxyRequest.destroy(new Error('Ollama timeout.'));
    });

    proxyRequest.on('error', () => {
      if (!response.headersSent) {
        sendJson(response, 503, { error: 'OLLAMA_UNAVAILABLE' });
      } else {
        response.end();
      }
      resolve();
    });

    if (requestBody) proxyRequest.write(requestBody);
    proxyRequest.end();
  });
}

async function main() {
  if (!fs.existsSync(distIndex)) {
    throw new Error('dist/index.html nao encontrado. Rode npm run build antes de abrir a demo segura.');
  }

  const host = getArg('host', '127.0.0.1');
  const port = await findPort(host, getArg('port', '4174'));
  const ttlMinutes = Math.max(5, Number(getArg('ttl-minutes', process.env.DEMO_TTL_MINUTES || '120')) || 120);
  const password = getArg('password', process.env.DEMO_PASSWORD || generatePassword());
  const cookieSecure = hasFlag('secure-cookie') || process.env.DEMO_COOKIE_SECURE === '1';
  const sessions = new Map();
  const failures = new Map();

  function isAuthenticated(request) {
    const token = parseCookies(request)[sessionCookie];
    if (!token) return false;
    const expiresAt = sessions.get(token);
    if (!expiresAt) return false;
    if (Date.now() > expiresAt) {
      sessions.delete(token);
      return false;
    }
    return true;
  }

  function createSession(response) {
    const token = generateToken();
    const maxAge = ttlMinutes * 60;
    sessions.set(token, Date.now() + maxAge * 1000);
    const secure = cookieSecure ? '; Secure' : '';
    response.writeHead(302, baseHeaders({
      Location: '/',
      'Set-Cookie': `${sessionCookie}=${encodeURIComponent(token)}; HttpOnly; Path=/; Max-Age=${maxAge}; SameSite=Lax${secure}`,
      'Cache-Control': 'no-store',
    }));
    response.end();
  }

  const server = http.createServer(async (request, response) => {
    const requestUrl = new URL(request.url || '/', 'http://localhost');

    if (requestUrl.pathname === '/api/health') {
      send(response, 200, JSON.stringify({ ok: true, authenticated: isAuthenticated(request) }), {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
      });
      return;
    }

    if (requestUrl.pathname === '/logout') {
      const token = parseCookies(request)[sessionCookie];
      if (token) sessions.delete(token);
      response.writeHead(302, baseHeaders({
        Location: '/login',
        'Set-Cookie': `${sessionCookie}=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax`,
        'Cache-Control': 'no-store',
      }));
      response.end();
      return;
    }

    if (requestUrl.pathname === '/login' && request.method === 'GET') {
      send(response, 200, renderLoginPage({ ttlMinutes }), {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
      });
      return;
    }

    if (requestUrl.pathname === '/login' && request.method === 'POST') {
      const ip = request.socket.remoteAddress || 'unknown';
      const failed = failures.get(ip) || 0;
      if (failed >= 8) {
        send(response, 429, renderLoginPage({ ttlMinutes, error: 'Muitas tentativas. Reinicie o servidor para liberar este acesso.' }), {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-store',
        });
        return;
      }

      try {
        const body = await readBody(request);
        const form = new URLSearchParams(body);
        if (form.get('password') === password) {
          failures.delete(ip);
          createSession(response);
        } else {
          failures.set(ip, failed + 1);
          send(response, 401, renderLoginPage({ ttlMinutes, error: 'Senha incorreta.' }), {
            'Content-Type': 'text/html; charset=utf-8',
            'Cache-Control': 'no-store',
          });
        }
      } catch {
        send(response, 400, 'Requisicao invalida.');
      }
      return;
    }

    if (requestUrl.pathname === '/api/ollama/tags' || requestUrl.pathname === '/api/ollama/chat') {
      if (!isAuthenticated(request)) {
        sendJson(response, 401, { error: 'UNAUTHORIZED' });
        return;
      }

      await proxyOllamaRequest(request, response, {
        method: requestUrl.pathname === '/api/ollama/tags' ? 'GET' : 'POST',
        path: requestUrl.pathname === '/api/ollama/tags' ? '/api/tags' : '/api/chat',
      });
      return;
    }

    if (!['GET', 'HEAD'].includes(request.method || 'GET')) {
      send(response, 405, 'Metodo nao permitido.');
      return;
    }

    if (!isAuthenticated(request)) {
      redirect(response, '/login');
      return;
    }

    const filePath = resolveRequestPath(request.url || '/');
    if (!filePath) {
      send(response, 404, 'Arquivo nao encontrado.');
      return;
    }

    const candidate = fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()
      ? path.join(filePath, 'index.html')
      : filePath;
    const finalPath = fs.existsSync(candidate) ? candidate : distIndex;

    if (request.method === 'HEAD') {
      response.writeHead(200, baseHeaders({ 'Cache-Control': 'no-store' }));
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
  console.log(' SIMULADOR COMEX - Demo segura');
  console.log('============================================================');
  console.log(`[OK] Servindo build protegido em ${localUrl}`);
  console.log(`[OK] Senha da demo: ${password}`);
  console.log(`[OK] Sessao expira em ${ttlMinutes} minutos`);
  console.log('');
  console.log('Para link externo, aponte Cloudflare Tunnel/ngrok/Tailscale para:');
  console.log(`${localUrl}`);

  if (host === '0.0.0.0') {
    const lanUrls = listLanUrls(port);
    if (lanUrls.length > 0) {
      console.log('');
      console.log('URLs possiveis na mesma rede:');
      for (const url of lanUrls) console.log(`- ${url}`);
    }
  }

  console.log('');
  console.log('Para encerrar a demo, pressione Ctrl+C nesta janela.');

  if (hasFlag('open')) openBrowser(localUrl);
}

main().catch(error => {
  console.error(`[ERRO] ${error.message}`);
  process.exit(1);
});
