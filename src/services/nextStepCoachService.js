export const TOTAL_GUIDED_LESSONS = 36;

export { readJsonStorage } from '../constants/storage';

export function hasDocument(value) {
  if (Array.isArray(value)) return value.length > 0;
  if (value && typeof value === 'object') return Object.keys(value).length > 0;
  return Boolean(value);
}

export function countApprovedLessons(avaliacoes) {
  return Object.values(avaliacoes || {}).filter(item => {
    return item?.status === 'aprovada' || item?.status === 'aprovada-legado';
  }).length;
}

export function buildChecklist({ activeOperation, trainingState, approvedLessons }) {
  const docs = activeOperation?.documentos || {};
  const isImport = activeOperation?.tipo === 'IMPORTACAO';
  const declarationDone = isImport ? hasDocument(docs.duimp) : hasDocument(docs.due);

  return [
    { label: 'Aula 0', done: Boolean(trainingState?.aulaZeroDone) },
    { label: 'Cenário', done: hasDocument(docs.simulacaoCenario) },
    { label: 'Empresas', done: Boolean(activeOperation?.empresaBR && activeOperation?.empresaExterior) },
    { label: isImport ? 'DUIMP' : 'DU-E', done: declarationDone },
    { label: 'Avaliação', done: approvedLessons > 0 },
  ];
}

export function buildRecommendation({ activeModule, activeOperation, trainingState, approvedLessons }) {
  const docs = activeOperation?.documentos || {};
  const isImport = activeOperation?.tipo === 'IMPORTACAO';

  if (!trainingState?.aulaZeroDone) {
    return {
      tag: 'Base do aluno',
      title: 'Concluir a Aula 0 antes de avançar',
      body: 'Ela apresenta a operação completa: participantes, fluxo, documentos, aduana, logística, câmbio e avaliação.',
      action: 'treinamentoGuiado',
      actionLabel: 'Abrir Aula 0',
      why: 'Cria base antes dos módulos técnicos e torna a trilha mais fácil de seguir.',
    };
  }

  if (!activeOperation) {
    return {
      tag: 'Laboratório',
      title: 'Criar uma operação simulada',
      body: 'O aprendizado fica muito mais concreto quando cada aula gera uma evidência dentro de uma operação de importação ou exportação.',
      action: 'cenarios',
      actionLabel: 'Gerar cenário',
      why: 'A operação ativa vira o fio condutor do curso.',
    };
  }

  if (!hasDocument(docs.simulacaoCenario)) {
    return {
      tag: 'Laboratório',
      title: 'Gerar um cenário para a operação ativa',
      body: 'Escolha um caso pronto e deixe o app criar contexto, risco e missão operacional para os próximos documentos.',
      action: 'cenarios',
      actionLabel: 'Gerar cenário',
      why: `Operação atual: ${activeOperation.id}.`,
    };
  }

  if (!activeOperation.empresaBR || !activeOperation.empresaExterior) {
    return {
      tag: 'Contexto comercial',
      title: 'Definir empresa brasileira e contraparte exterior',
      body: 'Sem as partes da operação, Proforma, PO, documentos aduaneiros e contratos ficam abstratos demais para treinar bem.',
      action: 'empresas',
      actionLabel: 'Configurar empresas',
      why: 'Isso reduz retrabalho nos documentos seguintes.',
    };
  }

  if (!hasDocument(docs.proforma)) {
    return {
      tag: 'Documento comercial',
      title: 'Emitir a Proforma Invoice',
      body: 'Comece pela proposta comercial: produto, quantidade, preço, Incoterm, moeda, pagamento e validade.',
      action: 'proforma',
      actionLabel: 'Abrir Proforma',
      why: 'A Proforma alimenta a negociação e dá base para os documentos seguintes.',
    };
  }

  if (!hasDocument(docs.purchaseOrder)) {
    return {
      tag: 'Confirmação da compra',
      title: 'Transformar a proposta em Purchase Order',
      body: 'A PO registra a aceitação comercial e ajuda a comparar pedido, embarque, fatura e declaração aduaneira.',
      action: 'purchaseOrder',
      actionLabel: 'Emitir PO',
      why: 'É uma ótima ponte entre venda e execução operacional.',
    };
  }

  if (isImport && !hasDocument(docs.li)) {
    return {
      tag: 'Tratamento administrativo',
      title: 'Verificar LI antes da importação',
      body: 'Treine NCM, anuente, país de origem, fabricante, valor e risco de exigência antes de registrar a DUIMP.',
      action: 'li',
      actionLabel: 'Abrir LI',
      why: 'Importação boa começa antes do embarque.',
    };
  }

  if (isImport && !hasDocument(docs.duimp)) {
    return {
      tag: 'Declaração de importação',
      title: 'Preencher a DUIMP da operação',
      body: 'Use o cenário, NCM, documentos e custos para montar uma declaração coerente e auditável.',
      action: 'duimp',
      actionLabel: 'Abrir DUIMP',
      why: 'Este é o núcleo operacional da importação no simulador.',
    };
  }

  if (!isImport && !hasDocument(docs.notaFiscal)) {
    return {
      tag: 'Documento fiscal',
      title: 'Emitir a NF-e de exportação',
      body: 'A nota fiscal conecta venda, produto, CFOP, valores e base para a DU-E.',
      action: 'notaFiscal',
      actionLabel: 'Abrir NF-e',
      why: 'Sem NF-e, a exportação fica sem lastro fiscal.',
    };
  }

  if (!isImport && !hasDocument(docs.certificadoOrigem)) {
    return {
      tag: 'Origem',
      title: 'Gerar o Certificado de Origem',
      body: 'Treine regra de origem, acordo aplicável e coerência entre produto, NCM e destino.',
      action: 'certificadoOrigem',
      actionLabel: 'Abrir CO',
      why: 'Origem pode mudar custo, preferência tarifária e risco documental.',
    };
  }

  if (!isImport && !hasDocument(docs.due)) {
    return {
      tag: 'Declaração de exportação',
      title: 'Registrar a DU-E da operação',
      body: 'Conecte NF-e, documentos comerciais, logística e enquadramento de exportação em uma declaração única.',
      action: 'due',
      actionLabel: 'Abrir DU-E',
      why: 'Este é o núcleo operacional da exportação no simulador.',
    };
  }

  if (!hasDocument(docs.invoice) || !hasDocument(docs.packingList) || (!hasDocument(docs.bl) && !hasDocument(docs.awb) && !hasDocument(docs.crt))) {
    return {
      tag: 'Logística',
      title: 'Completar documentos logísticos',
      body: 'Monte Invoice, Packing List e conhecimento de transporte para fechar a ponte entre comercial, aduana e entrega.',
      action: 'logistica',
      actionLabel: 'Abrir logística',
      why: 'Documento bom precisa conversar com embarque real.',
    };
  }

  if (!hasDocument(docs.contratoCambio)) {
    return {
      tag: 'Câmbio',
      title: 'Fechar o câmbio da operação',
      body: 'Treine taxa, banco, contrato, liquidação e risco cambial para entender o impacto financeiro da operação.',
      action: 'cambio',
      actionLabel: 'Abrir câmbio',
      why: 'COMEX profissional não termina na aduana; termina no dinheiro conciliado.',
    };
  }

  if (approvedLessons < TOTAL_GUIDED_LESSONS && activeModule !== 'treinamentoGuiado') {
    return {
      tag: 'Formação',
      title: 'Voltar para a trilha e registrar evidência',
      body: `Você já tem base operacional. Agora use a operação para responder aulas, receber feedback e avançar no certificado (${approvedLessons}/${TOTAL_GUIDED_LESSONS}).`,
      action: 'treinamentoGuiado',
      actionLabel: 'Abrir trilha',
      why: 'O certificado mede evidência avaliada, não só navegação.',
    };
  }

  return {
    tag: 'Consolidação',
    title: 'Revisar histórico, dossiê e auditoria da formação',
    body: 'A operação já tem os principais marcos. Agora vale fechar lacunas, exportar relatório e preparar uma entrega profissional.',
    action: 'dossiesOperacionais',
    actionLabel: 'Abrir dossiês',
    why: 'É aqui que a prática começa a virar portfólio.',
  };
}
