import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const checks = [];

function exists(relativePath) {
  return fs.existsSync(path.join(root, relativePath));
}

function readText(relativePath) {
  return fs.readFileSync(path.join(root, relativePath), 'utf8');
}

function addCheck(label, ok, detail = '', level = 'error') {
  checks.push({ label, ok, detail, level });
}

function hasText(relativePath, snippets) {
  if (!exists(relativePath)) return false;
  const content = readText(relativePath);
  return snippets.every(snippet => content.includes(snippet));
}

function isAscii(relativePath) {
  if (!exists(relativePath)) return false;
  const bytes = fs.readFileSync(path.join(root, relativePath));
  return bytes.every(byte => byte <= 127);
}

let pkg = null;
try {
  pkg = JSON.parse(readText('package.json'));
  addCheck('package.json valido', true);
} catch (error) {
  addCheck('package.json valido', false, error.message);
}

const nodeMajor = Number(process.versions.node.split('.')[0]);
addCheck('Node.js 18+ no ambiente atual', nodeMajor >= 18, `versao atual: ${process.versions.node}`);

for (const relativePath of [
  'package-lock.json',
  'vite.config.js',
  'src/App.jsx',
  'src/main.jsx',
  'src/index.css',
  'src/services/appReadinessService.js',
  'src/services/finalValidationService.js',
  'src/simulation/campaigns/scenarioCampaigns.js',
  'scripts/localHttpSmoke.mjs',
  'scripts/serveDist.mjs',
  'scripts/secureDemoServer.mjs',
  'scripts/packageDemo.mjs',
  'scripts/packageCloudDemo.mjs',
  'scripts/finalChecklistAudit.mjs',
  'INICIAR_SIMULADOR.bat',
  'ABRIR_DEMO_BUILD.bat',
  'ABRIR_DEMO_SEGURA.bat',
  'EMPACOTAR_DEMO.bat',
  'VERIFICAR_SIMULADOR.bat',
  'FECHAR_SIMULADOR.bat',
  'README.md',
  'PLANO_MESTRE.md',
]) {
  addCheck(`arquivo essencial: ${relativePath}`, exists(relativePath));
}

if (pkg) {
  for (const scriptName of ['dev', 'build', 'preview', 'serve:dist', 'serve:secure-demo', 'package:demo', 'package:cloud-demo', 'test', 'doctor', 'smoke:local', 'checklist:final', 'health']) {
    addCheck(`script npm: ${scriptName}`, Boolean(pkg.scripts?.[scriptName]));
  }
}

for (const modulePath of [
  'node_modules/vite',
  'node_modules/vitest',
  'node_modules/react',
  'node_modules/react-dom',
]) {
  addCheck(`dependencia instalada: ${modulePath}`, exists(modulePath));
}

addCheck(
  'launcher principal confere Node/npm, instala dependencias e inicia Vite',
  hasText('INICIAR_SIMULADOR.bat', ['where node', 'where npm', 'npm install', 'npm run dev -- --open']),
);
addCheck(
  'launcher principal seleciona modelo Ollama com fallback',
  hasText('INICIAR_SIMULADOR.bat', ['MODEL_CANDIDATES', 'SELECTED_MODEL', 'fallback/offline']),
);
addCheck(
  'verificador diario roda doctor, testes, build, smoke e checklist',
  hasText('VERIFICAR_SIMULADOR.bat', ['npm run doctor', 'npm test', 'npm run build', 'npm run smoke:local', 'npm run checklist:final']),
);
addCheck(
  'demo build serve dist sem depender do Vite preview',
  hasText('ABRIR_DEMO_BUILD.bat', ['npm run build', 'node scripts\\serveDist.mjs', '--open'])
    && hasText('scripts/serveDist.mjs', ['http.createServer', 'dist/index.html', 'URLs possiveis na mesma rede']),
);
addCheck(
  'demo segura serve dist com senha e sessao temporaria',
  hasText('ABRIR_DEMO_SEGURA.bat', ['npm run build', 'node scripts\\secureDemoServer.mjs', '--open'])
    && hasText('scripts/secureDemoServer.mjs', ['renderLoginPage', 'simulador_demo_session', 'DEMO_PASSWORD', 'ttl-minutes']),
);
addCheck(
  'empacotador cria pasta e zip de demo local',
  hasText('EMPACOTAR_DEMO.bat', ['npm run build', 'npm run package:demo', 'Compress-Archive'])
    && hasText('scripts/packageDemo.mjs', ['release', 'simulador-comex-demo', 'ABRIR_DEMO_PORTATIL.bat', 'ABRIR_DEMO_SEGURA_PORTATIL.bat']),
);
addCheck(
  'empacotador cloud cria build estatico sem fonte',
  hasText('scripts/packageCloudDemo.mjs', ['simulador-comex-cloud-demo', 'Cloudflare Pages Direct Upload', 'nao contem src']),
);
addCheck(
  'fechamento rapido encerra Vite/Node e Ollama',
  hasText('FECHAR_SIMULADOR.bat', ['taskkill /f /im ollama.exe', 'taskkill /f /im node.exe']),
);
addCheck('PLANO_MESTRE.md permanece ASCII', isAscii('PLANO_MESTRE.md'));

const ollamaPath = process.env.LOCALAPPDATA
  ? path.join(process.env.LOCALAPPDATA, 'Programs', 'Ollama', 'ollama.exe')
  : null;
addCheck(
  'Ollama local instalado',
  Boolean(ollamaPath && fs.existsSync(ollamaPath)),
  'opcional: o app continua em fallback offline se nao existir',
  'warn',
);

console.log('');
console.log('============================================================');
console.log(' SIMULADOR COMEX - Doctor local diario');
console.log('============================================================');

for (const check of checks) {
  const tag = check.ok ? 'OK' : check.level === 'warn' ? 'AVISO' : 'ERRO';
  const detail = check.detail ? ` - ${check.detail}` : '';
  console.log(`[${tag}] ${check.label}${detail}`);
}

const errors = checks.filter(check => !check.ok && check.level !== 'warn');
const warnings = checks.filter(check => !check.ok && check.level === 'warn');

console.log('');
console.log(`Resumo: ${checks.length - errors.length - warnings.length}/${checks.length} checks obrigatorios OK, ${warnings.length} aviso(s).`);

if (errors.length > 0) {
  console.log('Resultado: DOCTOR FALHOU. Corrija os itens [ERRO] antes de uma sessao longa.');
  process.exit(1);
}

console.log('Resultado: DOCTOR OK. Ambiente local pronto para testes/build.');
