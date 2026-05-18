export const STORAGE_KEYS = Object.freeze({
  OPERACOES: 'comex.operacoes',
  OPERACAO_ATIVA: 'comex.operacaoAtiva',
  OPERACOES_COUNTER: 'comex.operacoes.counter',
  TREINAMENTO_GUIADO: 'simuladorComex.treinamentoGuiado.v1',
  AVALIACOES: 'simuladorComex.avaliacoes.v1',
  DUIMP_TRAINING: 'simuladorComex.duimpTraining.v1',
  DUIMP_FISCAL_REQUIREMENT_TRAINING: 'simuladorComex.duimpFiscalRequirementTraining.v1',
  DUIMP_PHYSICAL_INSPECTION_TRAINING: 'simuladorComex.duimpPhysicalInspectionTraining.v1',
  DUIMP_IMPORT_MISSION_TRAINING: 'simuladorComex.duimpImportMissionTraining.v1',
  FINAL_VALIDATION: 'simuladorComex.finalValidation.v1',
  SCENARIO_CAMPAIGNS: 'simuladorComex.scenarioCampaigns.v1',
  CUSTOM_NCMS: 'simulador_comex_custom_ncms',
});

export const STORAGE_EVENTS = Object.freeze({
  TRAINING_PROGRESS: 'simuladorComex:training-progress',
  EVALUATIONS: 'simuladorComex:evaluations',
});

function normalizeOperationId(operationId) {
  return operationId || 'global';
}

export function dueDraftStorageKey(operationId) {
  return `comex.due.rascunho.${normalizeOperationId(operationId)}`;
}

export function duimpDraftStorageKey(operationId) {
  return `comex.duimp.rascunho.${normalizeOperationId(operationId)}`;
}

function getStorage() {
  try {
    return globalThis.localStorage || null;
  } catch {
    return null;
  }
}

export function readStorage(key, fallback = '') {
  const storage = getStorage();
  if (!storage) return fallback;

  try {
    return storage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}

export function writeStorage(key, value) {
  const storage = getStorage();
  if (!storage) return false;

  try {
    storage.setItem(key, String(value));
    return true;
  } catch {
    return false;
  }
}

export function removeStorage(key) {
  const storage = getStorage();
  if (!storage) return false;

  try {
    storage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

export function readJsonStorage(key, fallback) {
  const raw = readStorage(key, '');
  if (!raw) return fallback;

  try {
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

export function writeJsonStorage(key, value, eventName = '') {
  const ok = writeStorage(key, JSON.stringify(value));
  if (ok && eventName && typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(eventName, { detail: value }));
  }
  return ok;
}
