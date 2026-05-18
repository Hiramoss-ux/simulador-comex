import { describe, expect, it } from 'vitest';
import {
  GUIDED_LESSON_LAB_TASKS,
  buildGuidedLessonApostilaPdfDefinition,
  evaluateGuidedLessonChoicePractice,
  evaluateGuidedLessonTextPractice,
  getGuidedLessonCourse,
  getGuidedLessonPracticeStatus,
} from './guidedLessonCourse';

describe('guidedLessonCourse', () => {
  it('exposes imp-01 as a full operational lesson', () => {
    const course = getGuidedLessonCourse('imp-01');

    expect(course.titulo).toContain('Planejamento');
    expect(course.partes).toHaveLength(4);
    expect(course.secoes.length).toBeGreaterThanOrEqual(5);
    expect(course.praticas).toHaveLength(3);
  });

  it('approves an import planning answer with professional planning elements', () => {
    const result = evaluateGuidedLessonTextPractice(
      'imp-01',
      'planoImportacao',
      'Eu começaria pela necessidade do produto, avaliaria fornecedor e Proforma, confirmaria RADAR/Siscomex, classificaria NCM, validaria Incoterm FOB, forma de pagamento e câmbio, estimaria custo nacionalizado com II, IPI, PIS, Cofins, ICMS e Taxa Siscomex, verificaria LI/LPCO e anuente, montaria cronograma de embarque/desembaraço e registraria riscos como antidumping e divergência documental.',
    );

    expect(result.approved).toBe(true);
    expect(result.score).toBeGreaterThanOrEqual(7);
    expect(result.foundKeywords).toContain('radar');
    expect(result.foundKeywords).toContain('licenciamento');
  });

  it('keeps an incomplete import plan in review with missing labels', () => {
    const result = evaluateGuidedLessonTextPractice('imp-01', 'planoImportacao', 'Eu compraria do fornecedor mais barato.');

    expect(result.approved).toBe(false);
    expect(result.missingLabels.length).toBeGreaterThan(5);
    expect(result.feedback).toContain('Acrescente');
  });

  it('evaluates the viability decision with deterministic feedback', () => {
    const result = evaluateGuidedLessonChoicePractice('imp-01', 'decisaoViabilidade', 'congelar-e-validar');

    expect(result.approved).toBe(true);
    expect(result.feedback).toContain('Correto');
  });

  it('combines imp-01 practice requirements into a completion status', () => {
    const status = getGuidedLessonPracticeStatus('imp-01', {
      planoImportacao:
        'A importação precisa começar pelo produto, fornecedor, Proforma, RADAR/Siscomex, NCM, Incoterm FOB, pagamento/câmbio, custo nacionalizado com tributos, licenciamento LI/LPCO, cronograma de lead time e riscos de antidumping, exigência e divergência documental.',
      decisaoViabilidade: 'congelar-e-validar',
      laboratorioImportacao: Object.fromEntries(GUIDED_LESSON_LAB_TASKS['imp-01'].map(task => [task.id, true])),
    });

    expect(status.done).toBe(true);
    expect(status.checklistCount).toBe(GUIDED_LESSON_LAB_TASKS['imp-01'].length);
  });

  it('builds a PDF definition for the imp-01 apostila', () => {
    const definition = buildGuidedLessonApostilaPdfDefinition('imp-01', {
      generatedAt: new Date('2026-05-06T12:00:00-03:00'),
    });

    expect(definition.filename).toBe('imp-01-apostila.pdf');
    expect(definition.sections.some(section => section.title === 'Entregavel profissional')).toBe(true);
  });

  it('exposes imp-02 as a documentation-focused operational lesson', () => {
    const course = getGuidedLessonCourse('imp-02');

    expect(course.titulo).toContain('Documentação');
    expect(course.partes).toHaveLength(4);
    expect(course.praticas.map(practice => practice.id)).toContain('dossieImportacao');
  });

  it('approves an imp-02 documentation dossier answer with coherent documents and finance', () => {
    const result = evaluateGuidedLessonTextPractice(
      'imp-02',
      'dossieImportacao',
      'Eu começaria pela Purchase Order com Incoterm FOB, conferiria Commercial Invoice, Packing List, BL ou AWB, seguro quando aplicável, forma de pagamento com câmbio ou carta de crédito, landed cost com armazenagem, AFRMM e numerário, cronograma de embarque e chegada, e faria conferência documental para validar divergência antes do despacho.',
    );

    expect(result.approved).toBe(true);
    expect(result.foundKeywords).toContain('po');
    expect(result.foundKeywords).toContain('conferencia');
  });

  it('combines imp-02 practice requirements into a completion status', () => {
    const status = getGuidedLessonPracticeStatus('imp-02', {
      dossieImportacao:
        'O dossiê parte da Purchase Order, confirma Incoterm CIF, Commercial Invoice, Packing List, BL/AWB, seguro, pagamento por carta de crédito, câmbio, landed cost com armazenagem e numerário, cronograma e conferência de divergências antes do despacho.',
      decisaoDivergencia: 'corrigir-origem',
      laboratorioDocumental: Object.fromEntries(GUIDED_LESSON_LAB_TASKS['imp-02'].map(task => [task.id, true])),
    });

    expect(status.done).toBe(true);
    expect(status.checklistCount).toBe(GUIDED_LESSON_LAB_TASKS['imp-02'].length);
  });

  it('exposes imp-03 as a customs-clearance operational lesson', () => {
    const course = getGuidedLessonCourse('imp-03');

    expect(course.titulo).toContain('Despacho');
    expect(course.partes).toHaveLength(4);
    expect(course.praticas.map(practice => practice.id)).toContain('fluxoDespacho');
  });

  it('approves an imp-03 clearance flow answer with declaration, channels and post-clearance', () => {
    const result = evaluateGuidedLessonTextPractice(
      'imp-03',
      'fluxoDespacho',
      'Eu acompanharia a chegada e presença de carga no terminal, conferiria LI/LPCO e tratamento administrativo, registraria DUIMP ou DI com NCM, valor e tributos como II, IPI, PIS, Cofins, ICMS e DARF, acompanharia parametrização em canal amarelo ou vermelho, faria conferência documental/física, responderia exigência com retificação se preciso, buscaria desembaraço, comprovante de importação, NF-e de entrada, retirada e controle de riscos.',
    );

    expect(result.approved).toBe(true);
    expect(result.foundKeywords).toContain('duimp');
    expect(result.foundKeywords).toContain('parametrizacao');
    expect(result.foundKeywords).toContain('nfe');
  });

  it('combines imp-03 practice requirements into a completion status', () => {
    const status = getGuidedLessonPracticeStatus('imp-03', {
      fluxoDespacho:
        'O despacho começa com chegada e presença de carga, valida LI/LPCO, registra DUIMP/DI, calcula tributos com DARF/GRU, acompanha parametrização de canal, conferência documental e física, exigência ou retificação, desembaraço, comprovante de importação, NF-e de entrada e controle de riscos.',
      decisaoExigencia: 'montar-dossie',
      laboratorioDespacho: Object.fromEntries(GUIDED_LESSON_LAB_TASKS['imp-03'].map(task => [task.id, true])),
    });

    expect(status.done).toBe(true);
    expect(status.checklistCount).toBe(GUIDED_LESSON_LAB_TASKS['imp-03'].length);
  });

  it('exposes imp-04 as an advanced import strategy lesson', () => {
    const course = getGuidedLessonCourse('imp-04');

    expect(course.titulo).toContain('Estratégias');
    expect(course.partes).toHaveLength(4);
    expect(course.praticas.map(practice => practice.id)).toContain('parecerEstrategia');
  });

  it('approves an imp-04 strategy answer with regime, compliance and executive decision', () => {
    const result = evaluateGuidedLessonTextPractice(
      'imp-04',
      'parecerEstrategia',
      'Eu avaliaria regime especial com Drawback para insumos exportáveis, RECOF-SPED se houver controle robusto, admissão temporária ou entreposto quando a finalidade permitir, compararia importação direta, conta e ordem, encomenda e trading, faria compliance OEA, controles internos, due diligence anticorrupção do fornecedor, cálculo de ganho tributário e fluxo de caixa, matriz de risco e parecer com recomendação executiva.',
    );

    expect(result.approved).toBe(true);
    expect(result.foundKeywords).toContain('drawback');
    expect(result.foundKeywords).toContain('compliance');
    expect(result.foundKeywords).toContain('matriz');
  });

  it('combines imp-04 practice requirements into a completion status', () => {
    const status = getGuidedLessonPracticeStatus('imp-04', {
      parecerEstrategia:
        'A estratégia compara regime especial, drawback, RECOF, admissão temporária, entreposto, importação direta, conta e ordem, encomenda e trading, com compliance OEA, due diligence de fornecedor, ganho financeiro, custo tributário, matriz de risco e recomendação final.',
      decisaoRegime: 'parecer-completo',
      laboratorioEstrategia: Object.fromEntries(GUIDED_LESSON_LAB_TASKS['imp-04'].map(task => [task.id, true])),
    });

    expect(status.done).toBe(true);
    expect(status.checklistCount).toBe(GUIDED_LESSON_LAB_TASKS['imp-04'].length);
  });
});
