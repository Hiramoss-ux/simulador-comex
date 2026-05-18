import fs from 'node:fs';
import path from 'node:path';
import { FINAL_VALIDATION_CHECKS } from '../src/services/finalValidationService.js';
import { MODULE_DEFINITIONS, flattenMenuItems } from '../src/navigation/appNavigation.js';

const root = process.cwd();

const EVIDENCE_BY_CHECK = {
  'dashboard-orientacao': [
    {
      file: 'src/components/Dashboard.jsx',
      patterns: ['dashboard-hero', 'dashboard-metrics', 'operationAudit.nextAction'],
    },
    {
      file: 'src/services/appReadinessService.js',
      patterns: ['APP_READINESS_AREAS', 'calculateAppReadiness'],
    },
    {
      file: 'src/services/finalValidationService.js',
      patterns: ['FINAL_VALIDATION_CHECKS', 'calculateFinalValidationProgress'],
    },
  ],
  'trilha-aula-zero': [
    {
      file: 'src/services/aulaZeroCourse.js',
      patterns: ['AULA_ZERO_COURSE', 'buildAulaZeroApostilaPdfDefinition', 'getAulaZeroPracticeStatus'],
    },
    {
      file: 'src/services/guidedLessonCourse.js',
      patterns: ['getGuidedLessonCourse', 'buildGuidedLessonApostilaPdfDefinition', 'getGuidedLessonPracticeStatus'],
    },
  ],
  'cenarios-offline': [
    {
      file: 'src/components/CenariosModule.jsx',
      patterns: ['getScenarioCampaigns', 'markCampaignScenarioCompleted', 'calculateScenarioScorecard'],
    },
    {
      file: 'src/simulation/campaigns/scenarioCampaigns.js',
      patterns: ['getCampaignProgressSummary', 'buildCampaignLaunch'],
    },
    {
      file: 'src/simulation/playbooks/scenarioPlaybooks.js',
      patterns: ['playbook'],
    },
  ],
  'duimp-bancada': [
    {
      file: 'src/components/DUIMPModule.jsx',
      patterns: ['missao', 'exigencia', 'vistoria', 'exportSimplePdf'],
    },
    {
      file: 'src/services/duimpTrainingService.js',
      patterns: ['evaluateDuimpImportMission', 'evaluateDuimpFiscalRequirement', 'evaluateDuimpPhysicalInspection'],
    },
  ],
  'documentos-pdfs': [
    {
      file: 'src/components/ProformaModule.jsx',
      patterns: ['exportSimplePdf', 'saveDocument'],
    },
    {
      file: 'src/components/PurchaseOrderModule.jsx',
      patterns: ['exportSimplePdf', 'saveDocument'],
    },
    {
      file: 'src/components/NotaFiscalModule.jsx',
      patterns: ['exportSimplePdf', 'downloadTextFile'],
    },
    {
      file: 'src/services/documentQualityService.js',
      patterns: ['auditDocumentQuality'],
    },
  ],
  'logistica-cambio': [
    {
      file: 'src/components/LogisticaModule.jsx',
      patterns: ['generateBL', 'generateAWB', 'saveDocument'],
    },
    {
      file: 'src/components/CambioModule.jsx',
      patterns: ['hedge', 'fechamento', 'saveDocument'],
    },
    {
      file: 'src/components/FinanceiroModule.jsx',
      patterns: ['fechamentoCambio', 'hedgeCambio', 'buildOperationTransactions'],
    },
  ],
  'responsivo-teclado': [
    {
      file: 'src/App.jsx',
      patterns: ['skip-link', 'conteudo-principal', 'aria-live'],
    },
    {
      file: 'src/index.css',
      patterns: ['focus-visible', 'overflow-wrap', '@media (max-width: 768px)'],
    },
    {
      file: 'src/components/Dashboard.jsx',
      patterns: ['role="progressbar"', 'aria-valuenow'],
    },
  ],
  'launchers-health': [
    {
      file: 'package.json',
      patterns: ['smoke:local', 'health'],
    },
    {
      file: 'VERIFICAR_SIMULADOR.bat',
      patterns: ['npm run doctor', 'npm run smoke:local', 'SAUDE OK'],
    },
    {
      file: 'INICIAR_SIMULADOR.bat',
      patterns: ['npm run dev -- --open', 'MODEL_CANDIDATES'],
    },
    {
      file: 'FECHAR_SIMULADOR.bat',
      patterns: ['taskkill /f /im ollama.exe', 'taskkill /f /im node.exe'],
    },
  ],
};

function normalizeText(value) {
  return String(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function readText(relativePath) {
  return fs.readFileSync(path.join(root, relativePath), 'utf8');
}

function checkEvidenceFile(spec) {
  const fullPath = path.join(root, spec.file);
  if (!fs.existsSync(fullPath)) {
    return [`arquivo nao encontrado: ${spec.file}`];
  }

  const normalizedContent = normalizeText(readText(spec.file));
  return spec.patterns
    .filter(pattern => !normalizedContent.includes(normalizeText(pattern)))
    .map(pattern => `${spec.file} sem evidencia: ${pattern}`);
}

function main() {
  const errors = [];
  const menuItems = new Set(flattenMenuItems());
  const ids = new Set();

  if (FINAL_VALIDATION_CHECKS.length !== 8) {
    errors.push(`checklist deveria ter 8 itens, mas tem ${FINAL_VALIDATION_CHECKS.length}`);
  }

  for (const check of FINAL_VALIDATION_CHECKS) {
    if (ids.has(check.id)) errors.push(`id duplicado: ${check.id}`);
    ids.add(check.id);

    if (!MODULE_DEFINITIONS[check.module]) {
      errors.push(`${check.id}: modulo nao definido: ${check.module}`);
    }

    if (!menuItems.has(check.module)) {
      errors.push(`${check.id}: modulo fora do menu principal: ${check.module}`);
    }

    if (!Array.isArray(check.acceptance) || check.acceptance.length !== 3) {
      errors.push(`${check.id}: precisa de 3 criterios de aceite`);
    }

    if (!check.goal || check.goal.length < 20) {
      errors.push(`${check.id}: objetivo muito curto`);
    }

    const evidence = EVIDENCE_BY_CHECK[check.id];
    if (!evidence) {
      errors.push(`${check.id}: sem mapa de evidencia automatizada`);
      continue;
    }

    for (const spec of evidence) {
      errors.push(...checkEvidenceFile(spec));
    }
  }

  console.log('');
  console.log('============================================================');
  console.log(' SIMULADOR COMEX - Auditoria da checklist final');
  console.log('============================================================');

  for (const check of FINAL_VALIDATION_CHECKS) {
    const evidenceCount = EVIDENCE_BY_CHECK[check.id]?.length || 0;
    console.log(`[OK] ${check.id} -> ${check.module} (${evidenceCount} evidencia(s))`);
  }

  if (errors.length > 0) {
    console.log('');
    errors.forEach(error => console.log(`[ERRO] ${error}`));
    console.log('Resultado: CHECKLIST FINAL FALHOU.');
    process.exit(1);
  }

  console.log('');
  console.log(`Resultado: CHECKLIST FINAL OK. ${FINAL_VALIDATION_CHECKS.length}/8 itens cobertos por contrato e evidencias.`);
}

main();
