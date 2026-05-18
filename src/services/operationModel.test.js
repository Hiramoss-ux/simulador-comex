import { describe, expect, it } from 'vitest';
import {
  buildOperationId,
  buildOperationName,
  createOperation,
  createSystemEvent,
  getDefaultDocuments,
  getDefaultFinanceiro,
  getOperationSequence,
  normalizeOperation,
} from './operationModel';

describe('operationModel', () => {
  it('builds stable operation identifiers, names and system events', () => {
    expect(buildOperationId(7)).toBe('OP-0007');
    expect(getOperationSequence('OP-0042')).toBe(42);
    expect(getOperationSequence('rascunho')).toBe(0);
    expect(buildOperationName('IMPORTACAO', 3)).toBe('Importação 0003');
    expect(buildOperationName('OUTRO', 3)).toBe('Operação 0003');
    expect(createSystemEvent('CRIACAO', 'Operação criada.', '2026-05-04T12:00:00.000Z')).toEqual({
      data: '2026-05-04T12:00:00.000Z',
      tipo: 'CRIACAO',
      descricao: 'Operação criada.',
    });
  });

  it('normalizes document buckets without losing saved evidence', () => {
    const documents = getDefaultDocuments({
      proforma: { numero: 'PF-1' },
      financiamentoCambio: [{ tipo: 'ACC' }],
      hedgeCambio: 'valor invalido',
      lpco: [{ id: 'LPCO-1' }],
      matrizJuridica: { contrato: 'CISG' },
      vistoriasFisicas: [{ numero: 'VST-1' }],
      missoesImportacao: [{ numero: 'MIS-1' }],
    });

    expect(documents.proforma).toEqual({ numero: 'PF-1' });
    expect(documents.financiamentoCambio).toEqual([{ tipo: 'ACC' }]);
    expect(documents.hedgeCambio).toEqual([]);
    expect(documents.lpco).toEqual([{ id: 'LPCO-1' }]);
    expect(documents.vistoriasFisicas).toEqual([{ numero: 'VST-1' }]);
    expect(documents.missoesImportacao).toEqual([{ numero: 'MIS-1' }]);
    expect(documents.duimp).toBeNull();
    expect(documents.matrizJuridica).toEqual({ contrato: 'CISG' });
  });

  it('normalizes financial values and blocks NaN from entering operations', () => {
    expect(getDefaultFinanceiro({
      valorFOB: '1000.50',
      frete: 300,
      seguro: '',
      tributos: 'abc',
    })).toEqual({
      valorFOB: 1000.5,
      valorCIF: 0,
      frete: 300,
      seguro: 0,
      tributos: 0,
      custoTotal: 0,
    });
  });

  it('creates operations with safe defaults and provided overrides', () => {
    const operation = createOperation('IMPORTACAO', 5, {
      createdAt: '2026-05-04T10:00:00.000Z',
      updatedAt: '2026-05-04T11:00:00.000Z',
      empresaExterior: { nome: 'Fornecedor teste' },
      documentos: { li: { status: 'DEFERIDA' } },
      financeiro: { valorCIF: '2500' },
    });

    expect(operation).toMatchObject({
      id: 'OP-0005',
      nome: 'Importação 0005',
      tipo: 'IMPORTACAO',
      status: 'RASCUNHO',
      createdAt: '2026-05-04T10:00:00.000Z',
      updatedAt: '2026-05-04T11:00:00.000Z',
      empresaBR: null,
      empresaExterior: { nome: 'Fornecedor teste' },
      documentos: {
        li: { status: 'DEFERIDA' },
      },
      financeiro: {
        valorCIF: 2500,
      },
    });
    expect(operation.documentos.lpco).toEqual([]);
    expect(operation.eventos).toEqual([]);
  });

  it('normalizes legacy or partial operations using the fallback sequence', () => {
    const normalized = normalizeOperation({
      tipo: 'EXPORTACAO',
      nome: 'Operação antiga',
      documentos: { due: { numero: 'DUE-1' } },
      eventos: 'invalido',
    }, 9);

    expect(normalized.id).toBe('OP-0009');
    expect(normalized.nome).toBe('Operação antiga');
    expect(normalized.documentos.due).toEqual({ numero: 'DUE-1' });
    expect(normalized.documentos.exigenciasFiscais).toEqual([]);
    expect(normalized.documentos.vistoriasFisicas).toEqual([]);
    expect(normalized.documentos.missoesImportacao).toEqual([]);
    expect(normalized.eventos).toEqual([]);
  });
});
