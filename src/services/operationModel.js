export const OPERATION_LABELS = {
  EXPORTACAO: 'Exportação',
  IMPORTACAO: 'Importação',
};

const ARRAY_DOCUMENT_KEYS = [
  'financiamentoCambio',
  'hedgeCambio',
  'fechamentoCambio',
  'lpco',
  'regimesCompliance',
  'exigenciasFiscais',
  'dossiesOperacionais',
  'vistoriasFisicas',
  'missoesImportacao',
  'ceMercante',
];

const SINGLE_DOCUMENT_KEYS = [
  'proforma',
  'purchaseOrder',
  'cartaCredito',
  'notaFiscal',
  'li',
  'di',
  'duimp',
  'due',
  'bl',
  'awb',
  'crt',
  'cte',
  'certificadoTecnico',
  'invoice',
  'packingList',
  'contratoCambio',
  'simulacaoCenario',
  'certificadoOrigem',
  'planoInternacionalizacao',
  'planoNegociacao',
  'matrizJuridica',
];

function toNumber(value) {
  const parsed = Number(value || 0);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function getDefaultDocuments(raw = {}) {
  const documents = {};

  SINGLE_DOCUMENT_KEYS.forEach((key) => {
    documents[key] = raw[key] ?? null;
  });

  ARRAY_DOCUMENT_KEYS.forEach((key) => {
    documents[key] = Array.isArray(raw[key]) ? raw[key] : [];
  });

  return documents;
}

export function getDefaultFinanceiro(raw = {}) {
  return {
    valorFOB: toNumber(raw.valorFOB),
    valorCIF: toNumber(raw.valorCIF),
    frete: toNumber(raw.frete),
    seguro: toNumber(raw.seguro),
    tributos: toNumber(raw.tributos),
    custoTotal: toNumber(raw.custoTotal),
  };
}

export function buildOperationId(sequence) {
  return `OP-${String(sequence).padStart(4, '0')}`;
}

export function getOperationSequence(id) {
  const match = /^OP-(\d+)$/.exec(id || '');
  return match ? Number(match[1]) : 0;
}

export function buildOperationName(tipo, sequence) {
  return `${OPERATION_LABELS[tipo] || 'Operação'} ${String(sequence).padStart(4, '0')}`;
}

export function createSystemEvent(tipo, descricao, data = new Date().toISOString()) {
  return { data, tipo, descricao };
}

export function createOperation(tipo = 'EXPORTACAO', sequence = 1, overrides = {}) {
  const now = new Date().toISOString();

  return {
    id: overrides.id ?? buildOperationId(sequence),
    nome: overrides.nome ?? buildOperationName(tipo, sequence),
    tipo,
    status: overrides.status ?? 'RASCUNHO',
    createdAt: overrides.createdAt ?? now,
    updatedAt: overrides.updatedAt ?? now,
    empresaBR: overrides.empresaBR ?? null,
    empresaExterior: overrides.empresaExterior ?? null,
    documentos: getDefaultDocuments(overrides.documentos),
    eventos: Array.isArray(overrides.eventos) ? overrides.eventos : [],
    financeiro: getDefaultFinanceiro(overrides.financeiro),
  };
}

export function normalizeOperation(raw, fallbackSequence = 1) {
  const sequence = getOperationSequence(raw?.id) || fallbackSequence;
  return createOperation(raw?.tipo || 'EXPORTACAO', sequence, raw || {});
}
