import { describe, expect, it } from 'vitest';
import { buildChecklist, buildRecommendation, countApprovedLessons, hasDocument } from './nextStepCoachService';

const trainingDone = { aulaZeroDone: true };

function operation(tipo = 'IMPORTACAO', documentos = {}, overrides = {}) {
  return {
    id: tipo === 'IMPORTACAO' ? 'IMP-001' : 'EXP-001',
    tipo,
    empresaBR: { razaoSocial: 'Empresa BR' },
    empresaExterior: { nome: 'Contraparte' },
    documentos: {
      simulacaoCenario: { id: 'cenario' },
      proforma: { numero: 'PF-1' },
      purchaseOrder: { numero: 'PO-1' },
      ...documentos,
    },
    ...overrides,
  };
}

describe('nextStepCoachService', () => {
  it('treats arrays, objects and booleans as document evidence', () => {
    expect(hasDocument([])).toBe(false);
    expect(hasDocument([1])).toBe(true);
    expect(hasDocument({})).toBe(false);
    expect(hasDocument({ numero: 'DOC' })).toBe(true);
    expect(hasDocument('ok')).toBe(true);
  });

  it('prioritizes Aula 0 before any operation work', () => {
    const recommendation = buildRecommendation({
      activeModule: 'dashboard',
      activeOperation: operation(),
      trainingState: { aulaZeroDone: false },
      approvedLessons: 0,
    });

    expect(recommendation.action).toBe('treinamentoGuiado');
    expect(recommendation.title).toContain('Aula 0');
  });

  it('guides beginners from no active operation to scenario creation', () => {
    const recommendation = buildRecommendation({
      activeModule: 'dashboard',
      activeOperation: null,
      trainingState: trainingDone,
      approvedLessons: 0,
    });

    expect(recommendation.action).toBe('cenarios');
    expect(recommendation.title).toContain('operação simulada');
  });

  it('orders import operations through LI before DUIMP', () => {
    expect(buildRecommendation({
      activeModule: 'treinamentoGuiado',
      activeOperation: operation('IMPORTACAO'),
      trainingState: trainingDone,
      approvedLessons: 0,
    }).action).toBe('li');

    expect(buildRecommendation({
      activeModule: 'treinamentoGuiado',
      activeOperation: operation('IMPORTACAO', { li: { numero: 'LI-1' } }),
      trainingState: trainingDone,
      approvedLessons: 0,
    }).action).toBe('duimp');
  });

  it('orders export operations through NF-e, CO and DU-E', () => {
    expect(buildRecommendation({
      activeModule: 'treinamentoGuiado',
      activeOperation: operation('EXPORTACAO'),
      trainingState: trainingDone,
      approvedLessons: 0,
    }).action).toBe('notaFiscal');

    expect(buildRecommendation({
      activeModule: 'treinamentoGuiado',
      activeOperation: operation('EXPORTACAO', { notaFiscal: { numero: 'NF-1' } }),
      trainingState: trainingDone,
      approvedLessons: 0,
    }).action).toBe('certificadoOrigem');

    expect(buildRecommendation({
      activeModule: 'treinamentoGuiado',
      activeOperation: operation('EXPORTACAO', {
        notaFiscal: { numero: 'NF-1' },
        certificadoOrigem: { numero: 'CO-1' },
      }),
      trainingState: trainingDone,
      approvedLessons: 0,
    }).action).toBe('due');
  });

  it('counts approved lessons and builds checklist labels by operation type', () => {
    const approvedLessons = countApprovedLessons({
      a: { status: 'aprovada' },
      b: { status: 'aprovada-legado' },
      c: { status: 'avaliada' },
    });

    const checklist = buildChecklist({
      activeOperation: operation('IMPORTACAO', { duimp: { numero: 'DUIMP-1' } }),
      trainingState: trainingDone,
      approvedLessons,
    });

    expect(approvedLessons).toBe(2);
    expect(checklist.map(item => item.label)).toEqual(['Aula 0', 'Cenário', 'Empresas', 'DUIMP', 'Avaliação']);
    expect(checklist.every(item => item.done)).toBe(true);
  });
});
