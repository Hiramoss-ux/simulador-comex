function asArray(value) {
  return Array.isArray(value) ? value : [];
}

function onlyDigits(value) {
  return String(value || '').replace(/\D/g, '');
}

function money(value, currency = 'BRL') {
  const formatted = Number(value || 0).toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${currency} ${formatted}`;
}

function getFirstItem(operation) {
  const docs = operation?.documentos || {};
  const sources = [
    docs.duimp?.itens,
    docs.due?.itens,
    docs.purchaseOrder?.items,
    docs.proforma?.items,
    docs.invoice?.items,
    docs.notaFiscal?.itens,
  ];
  const source = sources.find(items => Array.isArray(items) && items.length > 0);
  return source?.[0] || {};
}

function getOperationValue(operation) {
  const docs = operation?.documentos || {};
  const financeiro = operation?.financeiro || {};
  const firstItem = getFirstItem(operation);

  return Number(
    financeiro.valorCIF
    || financeiro.valorFOB
    || docs.duimp?.valorCIF
    || docs.due?.valorFOB
    || docs.proforma?.valorTotal
    || docs.purchaseOrder?.valorTotal
    || firstItem.valorVMLE
    || firstItem.valorFOB
    || firstItem.valorTotal
    || firstItem.total
    || 0,
  );
}

function buildFinding({ severity = 'MEDIA', title, detail, requirement, module }) {
  return { severity, title, detail, requirement, module };
}

export function buildFiscalFindings(operation) {
  if (!operation) return [];

  const docs = operation.documentos || {};
  const findings = [];
  const firstItem = getFirstItem(operation);
  const ncm = onlyDigits(firstItem.ncm || docs.duimp?.ncm || docs.due?.ncm || docs.li?.ncm);
  const operationValue = getOperationValue(operation);
  const isImport = operation.tipo === 'IMPORTACAO';
  const regimes = asArray(docs.regimesCompliance);
  const latestRegime = regimes[0];

  if (!operation.empresaBR?.cnpj) {
    findings.push(buildFinding({
      severity: 'ALTA',
      title: 'Importador/exportador sem CNPJ validado',
      detail: 'A operação ativa não possui CNPJ brasileiro informado no contexto.',
      requirement: 'Intime-se o declarante a complementar a identificacao cadastral da empresa brasileira.',
      module: 'empresas',
    }));
  }

  if (!ncm) {
    findings.push(buildFinding({
      severity: 'ALTA',
      title: 'NCM principal ausente',
      detail: 'Não há NCM principal em DUIMP, DU-E, LI ou documentos comerciais.',
      requirement: 'Apresente classificação fiscal NCM da mercadoria, acompanhada de descrição técnica suficiente.',
      module: isImport ? 'duimp' : 'due',
    }));
  }

  if (isImport && docs.duimp?.canal && docs.duimp.canal !== 'VERDE') {
    const channelRequirement = {
      AMARELO: 'Apresente invoice, packing list, conhecimento de carga e documentos de suporte para conferência documental.',
      VERMELHO: 'Apresente documentos comerciais e disponibilize a mercadoria para conferência física no recinto.',
      CINZA: 'Apresente comprovantes de pagamento, contrato comercial, catálogos, lista de preços e documentos de suporte à valoração aduaneira.',
    };

    findings.push(buildFinding({
      severity: docs.duimp.canal === 'CINZA' ? 'CRITICA' : 'ALTA',
      title: `DUIMP parametrizada em canal ${docs.duimp.canal}`,
      detail: `A DUIMP ${docs.duimp.numero || ''} possui canal que exige conferencia adicional.`,
      requirement: channelRequirement[docs.duimp.canal] || 'Apresente documentos complementares para conferencia aduaneira.',
      module: 'duimp',
    }));
  }

  if (isImport && !docs.li && ncm) {
    findings.push(buildFinding({
      severity: 'MEDIA',
      title: 'Tratamento administrativo sem LI vinculada',
      detail: 'Há NCM informada em operação de importação, mas nenhuma LI salva na operação.',
      requirement: 'Informe se a mercadoria está sujeita a licenciamento e, se aplicável, apresente LI deferida.',
      module: 'li',
    }));
  }

  if (isImport && docs.li?.status && docs.li.status !== 'DEFERIDA') {
    findings.push(buildFinding({
      severity: docs.li.status === 'INDEFERIDA' ? 'CRITICA' : 'ALTA',
      title: `LI com status ${docs.li.status}`,
      detail: docs.li.exigencias || 'A licença de importação ainda não está deferida.',
      requirement: docs.li.exigencias || 'Regularize a LI antes do desembaraco ou justifique a dispensa do licenciamento.',
      module: 'li',
    }));
  }

  if (operationValue > 100000) {
    findings.push(buildFinding({
      severity: 'MEDIA',
      title: 'Valor relevante para conferencia de valoracao',
      detail: `Valor base estimado em ${money(operationValue, docs.duimp?.moeda || docs.due?.moeda || 'BRL')}.`,
      requirement: 'Apresente documentos que comprovem preço efetivamente pago ou a pagar, incluindo invoice, contrato e comprovante cambial quando disponível.',
      module: 'financeiro',
    }));
  }

  if (!docs.invoice || !docs.packingList) {
    findings.push(buildFinding({
      severity: 'MEDIA',
      title: 'Documentos logisticos/comerciais incompletos',
      detail: 'Invoice ou Packing List ainda não constam nos documentos salvos da operação.',
      requirement: 'Anexe invoice comercial e packing list com descrição, quantidade, peso e volumes coerentes.',
      module: 'logistica',
    }));
  }

  if (latestRegime && ['PENDENTE', 'NAO_RECOMENDADO'].includes(latestRegime.status)) {
    findings.push(buildFinding({
      severity: latestRegime.status === 'NAO_RECOMENDADO' ? 'ALTA' : 'MEDIA',
      title: `Regime ${latestRegime.regimeNome || latestRegime.regimeId} com pendência`,
      detail: `Score ${latestRegime.score ?? '-'} e status ${latestRegime.status}.`,
      requirement: 'Comprove controles, rastreabilidade e requisitos do regime antes de aproveitar benefícios fiscais ou facilidades.',
      module: 'regimesCompliance',
    }));
  }

  if (findings.length === 0) {
    findings.push(buildFinding({
      severity: 'BAIXA',
      title: 'Sem exigencia fiscal automatica relevante',
      detail: 'Os principais documentos e controles simulados não indicam pendência crítica.',
      requirement: 'Mantenha documentos comerciais, fiscais e logísticos arquivados para eventual conferência.',
      module: 'timeline',
    }));
  }

  return findings;
}

export function buildFiscalRequirementDraft(operation) {
  const findings = buildFiscalFindings(operation);
  const primary = findings[0] || buildFinding({
    severity: 'MEDIA',
    title: 'Operação ativa não selecionada',
    detail: 'Não há dados operacionais suficientes para conferência automática.',
    requirement: 'Selecione ou crie uma operação e apresente documentos comerciais, fiscais e logísticos para análise.',
    module: 'timeline',
  });
  const docs = operation?.documentos || {};
  const dueOrDuimp = docs.duimp?.numero || docs.due?.numero || operation?.id || 'operação atual';

  const lines = [
    '**INTIMAÇÃO / EXIGÊNCIA FISCAL SIMULADA**',
    '',
    `Senhor(a) Declarante, no curso da conferencia aduaneira da ${dueOrDuimp}, formula-se a seguinte exigencia:`,
    '',
    `1. ${primary.requirement}`,
  ];

  findings.slice(1, 4).forEach((finding, index) => {
    lines.push(`${index + 2}. ${finding.requirement}`);
  });

  lines.push(
    '',
    '**Fundamentos de risco identificados:**',
    ...findings.slice(0, 4).map(finding => `- [${finding.severity}] ${finding.title}: ${finding.detail}`),
    '',
    'Prazo de prática: 5 dias úteis para atendimento ou apresentação de justificativa.',
    'Observação: conteúdo gerado para prática operacional no Simulador COMEX.',
  );

  return {
    message: lines.join('\n'),
    findings,
  };
}
