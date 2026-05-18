const DOCUMENT_LABELS = {
  proforma: 'Proforma',
  purchaseOrder: 'Purchase Order',
  notaFiscal: 'NF-e',
  duimp: 'DUIMP',
  due: 'DU-E',
  li: 'Licença de Importação',
  cartaCredito: 'Carta de Crédito',
  certificadoOrigem: 'Certificado de Origem',
  bl: 'Bill of Lading',
  awb: 'Air Waybill',
  crt: 'CRT Rodoviário',
  cte: 'CT-e',
  certificadoTecnico: 'Certificado técnico',
  packingList: 'Packing List',
};

function hasValue(value) {
  if (Array.isArray(value)) return value.length > 0;
  if (value === null || value === undefined) return false;
  return String(value).trim() !== '';
}

function toNumber(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function onlyDigits(value) {
  return String(value || '').replace(/\D/g, '');
}

function getItems(document) {
  if (Array.isArray(document?.items)) return document.items;
  if (Array.isArray(document?.itens)) return document.itens;
  return [];
}

function addMissing(issues, field, message, severity = 'media') {
  issues.push({ field, message, severity });
}

function validateItems(document, issues) {
  const items = getItems(document);
  if (items.length === 0) {
    addMissing(issues, 'itens', 'Documento sem itens de mercadoria.', 'alta');
    return;
  }

  items.forEach((item, index) => {
    if (!hasValue(item.descricao)) {
      addMissing(issues, `item-${index + 1}-descricao`, `Item ${index + 1} sem descrição.`, 'alta');
    }

    const quantity = toNumber(item.quantidade);
    const unitValue = toNumber(item.precoUnitario ?? item.valorUnitario ?? item.valorFOB ?? item.valorVMLE);
    const total = toNumber(item.total ?? item.valorTotal ?? item.valorFOB ?? item.valorVMLE);

    if (quantity <= 0) {
      addMissing(issues, `item-${index + 1}-quantidade`, `Item ${index + 1} sem quantidade válida.`, 'alta');
    }

    if (unitValue <= 0 && total <= 0) {
      addMissing(issues, `item-${index + 1}-valor`, `Item ${index + 1} sem valor válido.`, 'alta');
    }
  });
}

function validateNcm(document, issues, field = 'ncm') {
  const ncm = onlyDigits(document?.[field]);
  if (ncm && ncm.length !== 8) {
    addMissing(issues, field, 'NCM deve ter 8 dígitos.', 'alta');
  }
}

const VALIDATORS = {
  proforma(document) {
    const issues = [];
    ['numero', 'exportadorNome', 'importadorNome', 'incoterm', 'moeda', 'formaPagamento'].forEach((field) => {
      if (!hasValue(document?.[field])) addMissing(issues, field, `Campo obrigatório ausente: ${field}.`);
    });
    validateItems(document, issues);
    if (toNumber(document?.valorTotal) <= 0) addMissing(issues, 'valorTotal', 'Valor total precisa ser maior que zero.', 'alta');
    return issues;
  },

  purchaseOrder(document) {
    const issues = [];
    ['numero', 'compradorNome', 'fornecedorNome', 'incoterm', 'moeda', 'formaPagamento'].forEach((field) => {
      if (!hasValue(document?.[field])) addMissing(issues, field, `Campo obrigatório ausente: ${field}.`);
    });
    validateItems(document, issues);
    if (toNumber(document?.valorTotal) <= 0) addMissing(issues, 'valorTotal', 'Valor total precisa ser maior que zero.', 'alta');
    return issues;
  },

  notaFiscal(document) {
    const issues = [];
    ['numero', 'serie', 'emitenteCnpj'].forEach((field) => {
      if (!hasValue(document?.[field])) addMissing(issues, field, `Campo obrigatório ausente: ${field}.`);
    });
    if (onlyDigits(document?.chave).length !== 44) {
      addMissing(issues, 'chave', 'Chave NF-e deve ter 44 dígitos.', 'alta');
    }
    validateItems(document, issues);
    return issues;
  },

  duimp(document) {
    const issues = [];
    ['numero', 'importador', 'cnpj', 'paisOrigem', 'ncm', 'situacao'].forEach((field) => {
      if (!hasValue(document?.[field])) addMissing(issues, field, `Campo obrigatório ausente: ${field}.`);
    });
    validateNcm(document, issues);
    validateItems(document, issues);
    if (toNumber(document?.valorCIF) <= 0) addMissing(issues, 'valorCIF', 'Valor CIF precisa ser maior que zero.', 'alta');
    return issues;
  },

  due(document) {
    const issues = [];
    ['numero', 'exportador', 'cnpj', 'paisDestino', 'ncm', 'situacao'].forEach((field) => {
      if (!hasValue(document?.[field])) addMissing(issues, field, `Campo obrigatório ausente: ${field}.`);
    });
    validateNcm(document, issues);
    validateItems(document, issues);
    if (toNumber(document?.valorFOB) <= 0) addMissing(issues, 'valorFOB', 'Valor FOB precisa ser maior que zero.', 'alta');
    return issues;
  },

  li(document) {
    const issues = [];
    ['numero', 'importador', 'importadorCnpj', 'fornecedor', 'fabricante', 'paisOrigem', 'ncm', 'descricaoMercadoria', 'anuente', 'status'].forEach((field) => {
      if (!hasValue(document?.[field])) addMissing(issues, field, `Campo obrigatório ausente: ${field}.`);
    });
    validateNcm(document, issues);
    if (toNumber(document?.valor) <= 0) addMissing(issues, 'valor', 'Valor da LI precisa ser maior que zero.', 'alta');
    if (!hasValue(document?.moeda)) addMissing(issues, 'moeda', 'Moeda da LI precisa ser informada.');
    return issues;
  },

  cartaCredito(document) {
    const issues = [];
    ['numero', 'aplicante', 'beneficiario', 'bancoEmissor', 'bancoAvisador', 'moeda', 'validade'].forEach((field) => {
      if (!hasValue(document?.[field])) addMissing(issues, field, `Campo obrigatório ausente: ${field}.`);
    });
    if (toNumber(document?.valor) <= 0) addMissing(issues, 'valor', 'Valor da carta de crédito precisa ser maior que zero.', 'alta');
    if (!Array.isArray(document?.documentosExigidos) || document.documentosExigidos.length === 0) {
      addMissing(issues, 'documentosExigidos', 'Carta de crédito sem lista de documentos exigidos.', 'alta');
    }
    if (toNumber(document?.tolerancia) > 20) {
      addMissing(issues, 'tolerancia', 'Tolerância acima de 20% deve ser justificada.', 'media');
    }
    if (document?.status === 'DISCREPANCIA' && !hasValue(document?.discrepancias)) {
      addMissing(issues, 'discrepancias', 'Status indica discrepância, mas não há descrição da divergência.', 'alta');
    }
    return issues;
  },

  certificadoOrigem(document) {
    const issues = [];
    ['acordo', 'paisDestino', 'mercadoria', 'ncm', 'quantidade', 'valorFOB', 'entidade', 'status'].forEach((field) => {
      if (!hasValue(document?.[field])) addMissing(issues, field, `Campo obrigatório ausente: ${field}.`);
    });
    validateNcm(document, issues);
    if (toNumber(document?.quantidade) <= 0) addMissing(issues, 'quantidade', 'Quantidade precisa ser maior que zero.', 'alta');
    if (toNumber(document?.valorFOB) <= 0) addMissing(issues, 'valorFOB', 'Valor FOB precisa ser maior que zero.', 'alta');
    if (['EMITIDO', 'USADO'].includes(document?.status) && !hasValue(document?.numero)) {
      addMissing(issues, 'numero', 'Certificado emitido/usado precisa ter número.', 'alta');
    }
    return issues;
  },

  bl(document) {
    const issues = [];
    ['number', 'shipper', 'consignee', 'portOfLoading', 'portOfDischarge', 'descGoods', 'grossWeight', 'freightTerms'].forEach((field) => {
      if (!hasValue(document?.[field])) addMissing(issues, field, `Campo obrigatório ausente: ${field}.`);
    });
    if (!hasValue(document?.containerNo)) addMissing(issues, 'containerNo', 'BL sem número de contêiner.');
    if (!hasValue(document?.sealNo)) addMissing(issues, 'sealNo', 'BL sem número de lacre.');
    return issues;
  },

  awb(document) {
    const issues = [];
    ['number', 'shipper', 'consignee', 'airportOrigin', 'airportDest', 'natureGoods'].forEach((field) => {
      if (!hasValue(document?.[field])) addMissing(issues, field, `Campo obrigatório ausente: ${field}.`);
    });
    if (toNumber(document?.numPieces) <= 0) addMissing(issues, 'numPieces', 'AWB precisa informar quantidade de volumes.', 'alta');
    if (toNumber(document?.grossWeight) <= 0) addMissing(issues, 'grossWeight', 'AWB precisa informar peso bruto.', 'alta');
    if (toNumber(document?.chargeableWeight) <= 0) addMissing(issues, 'chargeableWeight', 'AWB precisa informar peso tarifável.', 'alta');
    return issues;
  },

  crt(document) {
    const issues = [];
    ['number', 'carrierName', 'shipper', 'consignee', 'placeOfLoading', 'placeOfDelivery', 'description'].forEach((field) => {
      if (!hasValue(document?.[field])) addMissing(issues, field, `Campo obrigatório ausente: ${field}.`);
    });
    if (toNumber(document?.packages) <= 0) addMissing(issues, 'packages', 'CRT precisa informar quantidade de volumes.', 'alta');
    if (toNumber(document?.grossWeight) <= 0) addMissing(issues, 'grossWeight', 'CRT precisa informar peso bruto.', 'alta');
    if (!hasValue(document?.vehiclePlate)) addMissing(issues, 'vehiclePlate', 'CRT sem placa do veículo.');
    return issues;
  },

  cte(document) {
    const issues = [];
    ['number', 'chave', 'emitente', 'tomador', 'remetente', 'destinatario', 'municipioOrigem', 'municipioDestino', 'modal', 'cfop'].forEach((field) => {
      if (!hasValue(document?.[field])) addMissing(issues, field, `Campo obrigatório ausente: ${field}.`);
    });
    if (onlyDigits(document?.chave).length !== 44) addMissing(issues, 'chave', 'Chave do CT-e deve ter 44 dígitos.', 'alta');
    if (toNumber(document?.valorPrestacao) <= 0) addMissing(issues, 'valorPrestacao', 'CT-e precisa informar valor da prestação.', 'alta');
    if (toNumber(document?.volumes) <= 0) addMissing(issues, 'volumes', 'CT-e precisa informar quantidade de volumes.', 'alta');
    if (toNumber(document?.pesoBruto) <= 0) addMissing(issues, 'pesoBruto', 'CT-e precisa informar peso bruto.', 'alta');
    return issues;
  },

  certificadoTecnico(document) {
    const issues = [];
    ['number', 'tipo', 'orgao', 'entidade', 'produto', 'requisito', 'status'].forEach((field) => {
      if (!hasValue(document?.[field])) addMissing(issues, field, `Campo obrigatório ausente: ${field}.`);
    });
    validateNcm(document, issues);
    if (!hasValue(document?.validade)) addMissing(issues, 'validade', 'Certificado precisa informar validade.', 'alta');
    if (['INMETRO', 'LAUDO_TECNICO'].includes(document?.tipo) && !hasValue(document?.laudoNumero)) {
      addMissing(issues, 'laudoNumero', 'Certificado técnico/INMETRO precisa informar número de laudo ou referência.', 'alta');
    }
    return issues;
  },

  packingList(document) {
    const issues = [];
    ['number', 'exporter', 'consignee', 'date'].forEach((field) => {
      if (!hasValue(document?.[field])) addMissing(issues, field, `Campo obrigatório ausente: ${field}.`);
    });

    const volumes = Array.isArray(document?.volumes) ? document.volumes : [];
    if (volumes.length === 0) {
      addMissing(issues, 'volumes', 'Packing List precisa detalhar ao menos um volume.', 'alta');
      return issues;
    }

    volumes.forEach((volume, index) => {
      const prefix = `volume-${index + 1}`;
      if (!hasValue(volume.desc)) addMissing(issues, `${prefix}-descricao`, `Volume ${index + 1} sem descrição.`, 'alta');
      if (toNumber(volume.quantity) <= 0) addMissing(issues, `${prefix}-quantidade`, `Volume ${index + 1} sem quantidade válida.`, 'alta');
      if (!hasValue(volume.packageType)) addMissing(issues, `${prefix}-embalagem`, `Volume ${index + 1} sem tipo de embalagem.`);
      if (toNumber(volume.grossWeight) <= 0) addMissing(issues, `${prefix}-peso-bruto`, `Volume ${index + 1} sem peso bruto.`, 'alta');
    });

    return issues;
  },
};

export function validateDocumentQuality(documentKey, document) {
  if (!document) {
    return {
      documentKey,
      label: DOCUMENT_LABELS[documentKey] || documentKey,
      status: 'ausente',
      issues: [{ field: 'documento', message: 'Documento ainda não foi salvo.', severity: 'alta' }],
    };
  }

  const validator = VALIDATORS[documentKey];
  if (!validator) {
    return {
      documentKey,
      label: DOCUMENT_LABELS[documentKey] || documentKey,
      status: 'nao-avaliado',
      issues: [],
    };
  }

  const issues = validator(document);
  return {
    documentKey,
    label: DOCUMENT_LABELS[documentKey] || documentKey,
    status: issues.length === 0 ? 'ok' : 'revisar',
    issues,
  };
}

export function auditDocumentQuality(operation) {
  const documents = operation?.documentos || {};
  const keys = operation?.tipo === 'IMPORTACAO'
    ? ['proforma', 'purchaseOrder', 'li', 'duimp', 'cartaCredito', 'certificadoOrigem', 'certificadoTecnico', 'bl', 'awb', 'crt', 'cte', 'packingList']
    : ['proforma', 'purchaseOrder', 'notaFiscal', 'due', 'cartaCredito', 'certificadoOrigem', 'certificadoTecnico', 'bl', 'awb', 'crt', 'cte', 'packingList'];

  const results = keys
    .filter(key => documents[key])
    .map(key => validateDocumentQuality(key, documents[key]));

  const issues = results.flatMap(result => result.issues.map(issue => ({
    ...issue,
    documentKey: result.documentKey,
    documentLabel: result.label,
  })));

  return {
    results,
    issues,
    okCount: results.filter(result => result.status === 'ok').length,
    reviewCount: results.filter(result => result.status === 'revisar').length,
  };
}
