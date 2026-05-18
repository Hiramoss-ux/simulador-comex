import { describe, expect, it } from 'vitest';
import {
  AULA_ZERO_COERENCIA_OPTIONS,
  AULA_ZERO_COURSE,
  AULA_ZERO_LAB_TASKS,
  buildAulaZeroApostilaPdfDefinition,
  evaluateAulaZeroCoerencia,
  evaluateAulaZeroFluxoResposta,
  getAulaZeroPracticeStatus,
} from './aulaZeroCourse';

describe('aulaZeroCourse', () => {
  it('contains a real lesson structure with parts, text, material and practices', () => {
    expect(AULA_ZERO_COURSE.partes).toHaveLength(4);
    expect(AULA_ZERO_COURSE.secoes.length).toBeGreaterThanOrEqual(4);
    expect(AULA_ZERO_COURSE.praticas).toHaveLength(3);
    expect(AULA_ZERO_COURSE.secoes[0].paragrafos.join(' ').length).toBeGreaterThan(120);
  });

  it('approves a practical flow answer that connects the main operation elements', () => {
    const result = evaluateAulaZeroFluxoResposta(
      'A importação começa pelo produto e pela NCM, segue para Incoterm FOB, documentos como Proforma, Invoice e DUIMP, transporte internacional, despacho na aduana, câmbio, pagamento e conciliação das divergências.',
    );

    expect(result.approved).toBe(true);
    expect(result.score).toBeGreaterThanOrEqual(7);
    expect(result.foundKeywords).toContain('ncm');
    expect(result.foundKeywords).toContain('aduana');
  });

  it('keeps weak flow answers in review with actionable missing labels', () => {
    const result = evaluateAulaZeroFluxoResposta('Importar é comprar de fora.');

    expect(result.approved).toBe(false);
    expect(result.missingLabels.length).toBeGreaterThan(3);
    expect(result.feedback).toContain('Inclua');
  });

  it('evaluates the document coherence decision with immediate feedback', () => {
    const correct = AULA_ZERO_COERENCIA_OPTIONS.find(option => option.correct);
    const result = evaluateAulaZeroCoerencia(correct.id);

    expect(result.approved).toBe(true);
    expect(result.feedback).toContain('Correto');
  });

  it('combines all practical requirements into a single status', () => {
    const status = getAulaZeroPracticeStatus({
      fluxoOperacional:
        'A exportação parte do produto e da NCM, define Incoterm, gera documentos como Invoice, DU-E e Packing List, contrata transporte, passa pela aduana, câmbio, pagamento e conciliação.',
      coerenciaDocumental: 'valor-divergente',
      primeiroLaboratorio: Object.fromEntries(AULA_ZERO_LAB_TASKS.map(task => [task.id, true])),
    });

    expect(status.done).toBe(true);
    expect(status.labCount).toBe(AULA_ZERO_LAB_TASKS.length);
  });

  it('builds an apostila PDF definition consumable by the generic exporter', () => {
    const definition = buildAulaZeroApostilaPdfDefinition({
      generatedAt: new Date('2026-05-06T12:00:00-03:00'),
    });

    expect(definition.filename).toBe('aula-0-comex-do-zero.pdf');
    expect(definition.sections.length).toBeGreaterThanOrEqual(6);
    expect(definition.sections.some(section => section.title.includes('Checklist'))).toBe(true);
  });
});
