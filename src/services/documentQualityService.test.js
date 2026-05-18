import { describe, expect, it } from 'vitest';
import { auditDocumentQuality, validateDocumentQuality } from './documentQualityService';

describe('documentQualityService', () => {
  it('marks missing documents as absent', () => {
    const result = validateDocumentQuality('proforma', null);

    expect(result.status).toBe('ausente');
    expect(result.issues[0].severity).toBe('alta');
  });

  it('validates a complete proforma', () => {
    const result = validateDocumentQuality('proforma', {
      numero: 'PF-1',
      exportadorNome: 'Exportador',
      importadorNome: 'Importador',
      incoterm: 'FOB Santos',
      moeda: 'USD',
      formaPagamento: '30/70',
      valorTotal: 1000,
      items: [
        { descricao: 'Café torrado', quantidade: 100, precoUnitario: 10 },
      ],
    });

    expect(result.status).toBe('ok');
    expect(result.issues).toEqual([]);
  });

  it('detects item and total problems in purchase orders', () => {
    const result = validateDocumentQuality('purchaseOrder', {
      numero: 'PO-1',
      compradorNome: 'Comprador',
      fornecedorNome: 'Fornecedor',
      incoterm: 'CIP Itajaí',
      moeda: 'EUR',
      formaPagamento: 'FINIMP',
      valorTotal: 0,
      items: [
        { descricao: '', quantidade: '', precoUnitario: '' },
      ],
    });

    expect(result.status).toBe('revisar');
    expect(result.issues.map(issue => issue.field)).toEqual(expect.arrayContaining([
      'item-1-descricao',
      'item-1-quantidade',
      'item-1-valor',
      'valorTotal',
    ]));
  });

  it('requires NF-e key with 44 digits', () => {
    const result = validateDocumentQuality('notaFiscal', {
      numero: '10',
      serie: '1',
      emitenteCnpj: '12.345.678/0001-90',
      chave: '123',
      itens: [
        { descricao: 'Produto', quantidade: 1, valorUnitario: 100 },
      ],
    });

    expect(result.status).toBe('revisar');
    expect(result.issues.map(issue => issue.field)).toContain('chave');
  });

  it('validates import license NCM and value', () => {
    const result = validateDocumentQuality('li', {
      numero: 'LI-26-123456',
      importador: 'Importador',
      importadorCnpj: '12.345.678/0001-90',
      fornecedor: 'Fornecedor',
      fabricante: 'Fabricante',
      paisOrigem: 'CN',
      ncm: '8457100',
      descricaoMercadoria: 'Centro CNC',
      anuente: 'INMETRO',
      status: 'SOLICITADA',
      valor: 0,
      moeda: 'USD',
    });

    expect(result.status).toBe('revisar');
    expect(result.issues.map(issue => issue.field)).toEqual(expect.arrayContaining(['ncm', 'valor']));
  });

  it('validates letter of credit required documents and discrepancy narrative', () => {
    const result = validateDocumentQuality('cartaCredito', {
      numero: 'LC-2026-123456',
      aplicante: 'Comprador',
      beneficiario: 'Fornecedor',
      bancoEmissor: 'Banco emissor',
      bancoAvisador: 'Banco avisador',
      moeda: 'USD',
      valor: 1000,
      validade: '2026-07-01',
      documentosExigidos: [],
      tolerancia: 25,
      status: 'DISCREPANCIA',
      discrepancias: '',
    });

    expect(result.status).toBe('revisar');
    expect(result.issues.map(issue => issue.field)).toEqual(expect.arrayContaining([
      'documentosExigidos',
      'tolerancia',
      'discrepancias',
    ]));
  });

  it('validates certificate of origin and transport documents', () => {
    const co = validateDocumentQuality('certificadoOrigem', {
      acordo: 'aladi',
      paisDestino: 'CL',
      mercadoria: 'Cosméticos',
      ncm: '3304999',
      quantidade: 0,
      valorFOB: 0,
      entidade: 'FIESP',
      status: 'EMITIDO',
      numero: '',
    });
    const bl = validateDocumentQuality('bl', {
      number: 'BL-1',
      shipper: 'Exportador',
      consignee: 'Importador',
      portOfLoading: 'Santos',
      portOfDischarge: '',
      descGoods: 'Autopeças',
      grossWeight: '1200',
      freightTerms: 'PREPAID',
      containerNo: '',
      sealNo: '',
    });
    const awb = validateDocumentQuality('awb', {
      number: 'AWB-1',
      shipper: 'Exportador',
      consignee: 'Importador',
      airportOrigin: 'GRU',
      airportDest: 'SCL',
      natureGoods: 'Cosméticos',
      numPieces: 0,
      grossWeight: 0,
      chargeableWeight: 0,
    });

    expect(co.issues.map(issue => issue.field)).toEqual(expect.arrayContaining(['ncm', 'quantidade', 'valorFOB', 'numero']));
    expect(bl.issues.map(issue => issue.field)).toEqual(expect.arrayContaining(['portOfDischarge', 'containerNo', 'sealNo']));
    expect(awb.issues.map(issue => issue.field)).toEqual(expect.arrayContaining(['numPieces', 'grossWeight', 'chargeableWeight']));
  });

  it('validates Packing List volume details', () => {
    const result = validateDocumentQuality('packingList', {
      number: 'PL-1',
      exporter: 'Exportador',
      consignee: 'Importador',
      date: '2026-05-16',
      volumes: [
        {
          desc: 'Máquina CNC',
          quantity: 0,
          packageType: '',
          grossWeight: 0,
        },
      ],
    });

    expect(result.status).toBe('revisar');
    expect(result.issues.map(issue => issue.field)).toEqual(expect.arrayContaining([
      'volume-1-quantidade',
      'volume-1-embalagem',
      'volume-1-peso-bruto',
    ]));
  });

  it('validates CRT road transport documents', () => {
    const result = validateDocumentQuality('crt', {
      number: 'CRT-BR-260001',
      carrierName: 'Transportadora Mercosul',
      shipper: 'Exportador',
      consignee: 'Importador',
      placeOfLoading: 'São Paulo - BR',
      placeOfDelivery: '',
      description: 'Autopeças',
      packages: 0,
      grossWeight: 0,
      vehiclePlate: '',
    });

    expect(result.status).toBe('revisar');
    expect(result.issues.map(issue => issue.field)).toEqual(expect.arrayContaining([
      'placeOfDelivery',
      'packages',
      'grossWeight',
      'vehiclePlate',
    ]));
  });

  it('validates CT-e fiscal transport documents', () => {
    const result = validateDocumentQuality('cte', {
      number: '000026001',
      chave: '123',
      emitente: 'Transportadora Nacional',
      tomador: 'Importador',
      remetente: 'Terminal',
      destinatario: '',
      municipioOrigem: 'Santos - SP',
      municipioDestino: '',
      modal: 'RODOVIARIO',
      cfop: '5353',
      valorPrestacao: 0,
      volumes: 0,
      pesoBruto: 0,
    });

    expect(result.status).toBe('revisar');
    expect(result.issues.map(issue => issue.field)).toEqual(expect.arrayContaining([
      'chave',
      'destinatario',
      'municipioDestino',
      'valorPrestacao',
      'volumes',
      'pesoBruto',
    ]));
  });

  it('validates sanitary, phytosanitary and technical certificates', () => {
    const result = validateDocumentQuality('certificadoTecnico', {
      number: 'INMETRO-123456',
      tipo: 'INMETRO',
      orgao: 'INMETRO',
      entidade: 'Entidade certificadora',
      produto: 'Equipamento elétrico',
      ncm: '8501101',
      requisito: 'Conformidade compulsória',
      status: 'EMITIDO',
      validade: '',
      laudoNumero: '',
    });

    expect(result.status).toBe('revisar');
    expect(result.issues.map(issue => issue.field)).toEqual(expect.arrayContaining([
      'ncm',
      'validade',
      'laudoNumero',
    ]));
  });

  it('audits saved documents according to operation type', () => {
    const audit = auditDocumentQuality({
      tipo: 'IMPORTACAO',
      documentos: {
        proforma: {
          numero: 'PF-1',
          exportadorNome: 'Fornecedor',
          importadorNome: 'Importador',
          incoterm: 'FCA',
          moeda: 'USD',
          formaPagamento: 'Antecipado',
          valorTotal: 500,
          items: [{ descricao: 'Embalagem', quantidade: 10, precoUnitario: 50 }],
        },
        duimp: {
          numero: '25BR0001',
          importador: 'Importador',
          cnpj: '12.345.678/0001-90',
          paisOrigem: 'Paraguai',
          ncm: '3923299',
          situacao: 'REGISTRADA',
          valorCIF: 0,
          itens: [{ descricao: 'Embalagem', quantidade: 10, valorVMLE: 50 }],
        },
        li: {
          numero: 'LI-26-123456',
          importador: 'Importador',
          importadorCnpj: '12.345.678/0001-90',
          fornecedor: 'Fornecedor',
          fabricante: 'Fabricante',
          paisOrigem: 'PY',
          ncm: '39232990',
          descricaoMercadoria: 'Embalagem',
          anuente: 'DECEX/SECEX',
          status: 'DEFERIDA',
          valor: 500,
          moeda: 'USD',
        },
        bl: {
          number: 'BL-1',
          shipper: 'Fornecedor',
          consignee: 'Importador',
          portOfLoading: 'Ciudad del Este',
          portOfDischarge: 'Foz do Iguaçu',
          descGoods: 'Embalagem',
          grossWeight: 100,
          freightTerms: 'PREPAID',
          containerNo: 'CONT1234567',
          sealNo: 'SEAL123',
        },
      },
    });

    expect(audit.okCount).toBe(3);
    expect(audit.reviewCount).toBe(1);
    expect(audit.issues.map(issue => issue.field)).toEqual(expect.arrayContaining(['ncm', 'valorCIF']));
  });
});
