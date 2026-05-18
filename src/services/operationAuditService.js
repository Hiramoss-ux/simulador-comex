const IMPORT_DOCUMENTS = [
  { id: 'proforma', label: 'Proforma ou invoice inicial', module: 'proforma', severity: 'alta' },
  { id: 'purchaseOrder', label: 'Purchase Order ou confirmação de compra', module: 'purchaseOrder', severity: 'media' },
  { id: 'duimp', label: 'DUIMP preparada', module: 'duimp', severity: 'alta' },
  { id: 'logistica', label: 'Documento logístico BL/AWB/CRT', module: 'logistica', severity: 'media', anyOf: ['bl', 'awb', 'crt'] },
  { id: 'cambio', label: 'Câmbio, FINIMP ou fechamento registrado', module: 'cambio', severity: 'media', anyOf: ['contratoCambio', 'financiamentoCambio', 'fechamentoCambio'] },
];

const EXPORT_DOCUMENTS = [
  { id: 'proforma', label: 'Proforma emitida', module: 'proforma', severity: 'alta' },
  { id: 'purchaseOrder', label: 'Purchase Order ou aceite do comprador', module: 'purchaseOrder', severity: 'media' },
  { id: 'notaFiscal', label: 'NF-e de exportação', module: 'notaFiscal', severity: 'alta' },
  { id: 'due', label: 'DU-E preparada', module: 'due', severity: 'alta' },
  { id: 'logistica', label: 'Documento logístico BL/AWB/CRT', module: 'logistica', severity: 'media', anyOf: ['bl', 'awb', 'crt'] },
  { id: 'cambio', label: 'Câmbio ou fechamento registrado', module: 'cambio', severity: 'media', anyOf: ['contratoCambio', 'fechamentoCambio'] },
];

const SETUP_ITEMS = [
  { id: 'empresaBR', label: 'Empresa brasileira definida', module: 'empresas', severity: 'alta' },
  { id: 'empresaExterior', label: 'Contraparte exterior definida', module: 'empresas', severity: 'alta' },
  { id: 'simulacaoCenario', label: 'Cenário operacional salvo', module: 'cenarios', severity: 'media' },
];

function isFilled(value) {
  if (Array.isArray(value)) return value.length > 0;
  if (!value) return false;
  if (typeof value === 'object') return Object.keys(value).length > 0;
  return true;
}

export function hasOperationDocument(operation, key) {
  return isFilled(operation?.documentos?.[key]);
}

function includesAny(text, terms) {
  const normalized = String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

  return terms.some(term => normalized.includes(term));
}

function scenarioText(operation) {
  const scenario = operation?.documentos?.simulacaoCenario;
  return [
    scenario?.titulo,
    scenario?.tipo,
    scenario?.dificuldade,
    ...(scenario?.eventosBase || []),
    ...(scenario?.problemasPossiveis || []),
  ].filter(Boolean).join(' ');
}

function checkItem(operation, item) {
  if (item.id === 'empresaBR') return isFilled(operation?.empresaBR);
  if (item.id === 'empresaExterior') return isFilled(operation?.empresaExterior);
  if (item.anyOf) return item.anyOf.some(key => hasOperationDocument(operation, key));
  return hasOperationDocument(operation, item.id);
}

function buildRiskItems(operation) {
  const text = scenarioText(operation);
  const items = [];

  if (includesAny(text, ['antidumping', 'defesa comercial'])) {
    items.push({
      id: 'regimesCompliance',
      label: 'Análise de defesa comercial/compliance registrada',
      module: 'regimesCompliance',
      severity: 'alta',
    });
  }

  if (includesAny(text, ['exigencia', 'exigência', 'fiscal', 'canal vermelho'])) {
    items.push({
      id: 'exigenciasFiscais',
      label: 'Plano de resposta a exigência fiscal',
      module: 'exigenciasFiscais',
      severity: 'alta',
    });
  }

  if (includesAny(text, ['contrato', 'arbitragem', 'disputa', 'multa', 'qualidade'])) {
    items.push({
      id: 'matrizJuridica',
      label: 'Matriz jurídica/contratual registrada',
      module: 'direitoInternacional',
      severity: 'media',
    });
  }

  if (includesAny(text, ['certificado de origem', 'preferencia tarifaria', 'preferência tarifária'])) {
    items.push({
      id: 'certificadoOrigem',
      label: 'Certificado de origem preparado',
      module: 'certificadoOrigem',
      severity: 'media',
    });
  }

  return items;
}

function statusFromScore(score) {
  if (score >= 85) return 'pronta';
  if (score >= 60) return 'em-andamento';
  if (score >= 30) return 'inicial';
  return 'critica';
}

export function auditOperation(operation) {
  if (!operation) {
    return {
      score: 0,
      status: 'sem-operacao',
      completed: 0,
      total: 0,
      checklist: [],
      nextAction: {
        module: 'cenarios',
        label: 'Criar ou carregar um cenário para iniciar a simulação.',
      },
    };
  }

  const typeItems = operation.tipo === 'IMPORTACAO' ? IMPORT_DOCUMENTS : EXPORT_DOCUMENTS;
  const rawItems = [...SETUP_ITEMS, ...typeItems, ...buildRiskItems(operation)];
  const checklist = rawItems.map(item => ({
    ...item,
    completed: checkItem(operation, item),
  }));

  const completed = checklist.filter(item => item.completed).length;
  const total = checklist.length;
  const score = total === 0 ? 0 : Math.round((completed / total) * 100);
  const nextActionItem = checklist.find(item => !item.completed && item.severity === 'alta')
    || checklist.find(item => !item.completed)
    || null;

  return {
    score,
    status: statusFromScore(score),
    completed,
    total,
    checklist,
    nextAction: nextActionItem
      ? {
        module: nextActionItem.module,
        label: `Resolver: ${nextActionItem.label}.`,
      }
      : {
        module: 'treinamentoGuiado',
        label: 'Operação bem documentada. Avance para evidências e avaliação guiada.',
      },
  };
}
