import { describe, expect, it } from 'vitest';
import { auditOperation, hasOperationDocument } from './operationAuditService';

const baseImportOperation = {
  id: 'OP-0001',
  tipo: 'IMPORTACAO',
  empresaBR: { razaoSocial: 'Importadora BR' },
  empresaExterior: { nome: 'Fornecedor EX' },
  documentos: {
    simulacaoCenario: {
      titulo: 'Importação de pneus com risco antidumping',
      problemasPossiveis: ['NCM pode estar sujeita a direito antidumping.', 'Há risco de exigência fiscal.'],
      eventosBase: ['Carta de crédito exige documentos consistentes.'],
    },
    proforma: { numero: 'PF-1' },
    purchaseOrder: { numero: 'PO-1' },
    li: null,
    duimp: null,
    bl: null,
    awb: null,
    contratoCambio: null,
    financiamentoCambio: [],
    fechamentoCambio: [],
  },
};

describe('operationAuditService', () => {
  it('returns a start action when there is no active operation', () => {
    const audit = auditOperation(null);

    expect(audit.status).toBe('sem-operacao');
    expect(audit.nextAction.module).toBe('cenarios');
  });

  it('detects documents saved as objects or non-empty arrays', () => {
    const operation = {
      documentos: {
        duimp: { numero: 'D-1' },
        fechamentoCambio: [{ contrato: 'CAM-1' }],
        hedgeCambio: [],
      },
    };

    expect(hasOperationDocument(operation, 'duimp')).toBe(true);
    expect(hasOperationDocument(operation, 'fechamentoCambio')).toBe(true);
    expect(hasOperationDocument(operation, 'hedgeCambio')).toBe(false);
    expect(hasOperationDocument(operation, 'missing')).toBe(false);
  });

  it('audits import operations and recommends the first high-severity gap', () => {
    const audit = auditOperation(baseImportOperation);

    expect(audit.total).toBeGreaterThan(8);
    expect(audit.completed).toBe(5);
    expect(audit.status).toBe('inicial');
    expect(audit.nextAction).toEqual({
      module: 'duimp',
      label: 'Resolver: DUIMP preparada.',
    });

    const riskLabels = audit.checklist.map(item => item.label);
    expect(riskLabels).toContain('Análise de defesa comercial/compliance registrada');
    expect(riskLabels).toContain('Plano de resposta a exigência fiscal');
  });

  it('audits export operations with origin certificate and legal risk', () => {
    const audit = auditOperation({
      id: 'OP-0002',
      tipo: 'EXPORTACAO',
      empresaBR: { razaoSocial: 'Exportadora BR' },
      empresaExterior: { nome: 'Comprador EX' },
      documentos: {
        simulacaoCenario: {
          titulo: 'Exportação com certificado de origem e disputa contratual',
          problemasPossiveis: ['Comprador questiona contrato e multa.', 'Cliente pediu certificado de origem.'],
        },
        proforma: { numero: 'PF-2' },
        purchaseOrder: { numero: 'PO-2' },
        notaFiscal: { numero: 'NF-1' },
        due: { numero: 'DUE-1' },
        awb: { numero: 'AWB-1' },
        fechamentoCambio: [{ numero: 'CAM-1' }],
        certificadoOrigem: null,
        matrizJuridica: null,
      },
    });

    expect(audit.status).toBe('em-andamento');
    expect(audit.nextAction.module).toBe('direitoInternacional');
    expect(audit.checklist.map(item => item.id)).toContain('certificadoOrigem');
  });

  it('points completed operations back to guided evidence and evaluation', () => {
    const audit = auditOperation({
      id: 'OP-0003',
      tipo: 'EXPORTACAO',
      empresaBR: { razaoSocial: 'Exportadora BR' },
      empresaExterior: { nome: 'Comprador EX' },
      documentos: {
        simulacaoCenario: { titulo: 'Exportação simples' },
        proforma: { numero: 'PF-3' },
        purchaseOrder: { numero: 'PO-3' },
        notaFiscal: { numero: 'NF-3' },
        due: { numero: 'DUE-3' },
        bl: { numero: 'BL-3' },
        fechamentoCambio: [{ numero: 'CAM-3' }],
      },
    });

    expect(audit.score).toBe(100);
    expect(audit.status).toBe('pronta');
    expect(audit.nextAction.module).toBe('treinamentoGuiado');
  });
});
