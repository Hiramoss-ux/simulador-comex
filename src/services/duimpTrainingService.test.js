import { describe, expect, it } from 'vitest';
import {
  DUIMP_DECISION_OPTIONS,
  DUIMP_ERROR_CASES,
  DUIMP_FISCAL_REQUIREMENT_CASE,
  DUIMP_IMPORT_MISSION,
  DUIMP_PHYSICAL_INSPECTION_CASE,
  DUIMP_TRAINING_FLOW,
  buildDuimpFiscalRequirementDocument,
  buildDuimpImportMissionReport,
  buildDuimpPhysicalInspectionReport,
  createDuimpImportMissionAttempt,
  createDuimpErrorCaseAttempt,
  createDuimpFiscalRequirementAttempt,
  createDuimpPhysicalInspectionAttempt,
  evaluateDuimpErrorCase,
  evaluateDuimpFiscalRequirement,
  evaluateDuimpImportMission,
  evaluateDuimpPhysicalInspection,
  evaluateDuimpTrainingAnswer,
  evaluateDuimpTrainingDecision,
  getDuimpTrainingReadiness,
  summarizeDuimpCaseAttempts,
  summarizeDuimpFiscalRequirementAttempts,
  summarizeDuimpImportMissionAttempts,
  summarizeDuimpPhysicalInspectionAttempts,
} from './duimpTrainingService';

describe('duimpTrainingService', () => {
  it('defines an urgent DUIMP training flow', () => {
    expect(DUIMP_TRAINING_FLOW).toHaveLength(5);
    expect(DUIMP_TRAINING_FLOW.map(step => step.id)).toEqual(['base', 'documentos', 'declaracao', 'tributos', 'pos']);
  });

  it('defines a complete import mission for first DUIMP training', () => {
    expect(DUIMP_IMPORT_MISSION.id).toBe('primeira-importacao-duimp-zero');
    expect(DUIMP_IMPORT_MISSION.aulaRapida).toHaveLength(4);
    expect(DUIMP_IMPORT_MISSION.errosCriticos.length).toBeGreaterThanOrEqual(5);
    expect(DUIMP_IMPORT_MISSION.exemplosPraticos.length).toBeGreaterThanOrEqual(8);
    expect(DUIMP_IMPORT_MISSION.passos.filter(step => step.required)).toHaveLength(9);
    expect(DUIMP_IMPORT_MISSION.decisoes.some(decision => decision.correct)).toBe(true);
  });

  it('approves a complete first import mission plan', () => {
    const completedStepIds = DUIMP_IMPORT_MISSION.passos.map(step => step.id);
    const decisionId = DUIMP_IMPORT_MISSION.decisoes.find(decision => decision.correct).id;
    const result = evaluateDuimpImportMission({
      completedStepIds,
      decisionId,
      responseText: 'Para a primeira importação com DUIMP, começo definindo importador, fornecedor, produto, Incoterm, moeda e pagamento. Depois valido NCM com descrição técnica, função e classificação, verifico tratamento administrativo, LI/LPCO e anuente. Confiro Proforma, PO, Invoice, Packing List e BL/AWB. Simulo custo com VMLE, frete, seguro, II, IPI, PIS, COFINS, ICMS e Siscomex. Só então preencho e registro a DUIMP. Se cair em canal amarelo ou vermelho, respondo exigência/vistoria com documentos. Após desembaraço, faço NF-e de entrada, retirada, nacionalização e arquivo do dossiê.',
    });

    expect(result.approved).toBe(true);
    expect(result.score).toBeGreaterThanOrEqual(8);
    expect(result.missingSteps).toEqual([]);
    expect(result.decisionCorrect).toBe(true);
  });

  it('penalizes incomplete first import mission plan', () => {
    const result = evaluateDuimpImportMission({
      completedStepIds: ['definirOperacao', 'preencherDuimp'],
      decisionId: 'registrar-sem-conferencia',
      responseText: 'Vou preencher a DUIMP e registrar logo.',
    });

    expect(result.approved).toBe(false);
    expect(result.missingSteps.length).toBeGreaterThan(5);
    expect(result.decisionCorrect).toBe(false);
  });

  it('approves a complete DUIMP explanation', () => {
    const result = evaluateDuimpTrainingAnswer(
      'Antes de registrar a DUIMP eu valido importador e fornecedor, NCM e descrição, documentos como Invoice, PO, Packing List e BL/AWB, LI/LPCO e anuente, valor aduaneiro CIF com VMLE, frete e seguro, tributos II, IPI, PIS, Cofins, ICMS e Taxa Siscomex, canal de parametrização, exigência, desembaraço, NF-e de entrada e retirada.',
    );

    expect(result.approved).toBe(true);
    expect(result.foundKeywords).toContain('valorAduaneiro');
    expect(result.foundKeywords).toContain('desembaraco');
  });

  it('keeps a weak DUIMP answer in review', () => {
    const result = evaluateDuimpTrainingAnswer('Eu preencheria a DUIMP e registraria.');

    expect(result.approved).toBe(false);
    expect(result.missingLabels.length).toBeGreaterThan(4);
  });

  it('evaluates the safest DUIMP registration decision', () => {
    const correct = DUIMP_DECISION_OPTIONS.find(option => option.correct);
    const result = evaluateDuimpTrainingDecision(correct.id);

    expect(result.approved).toBe(true);
    expect(result.feedback).toContain('Correto');
  });

  it('calculates readiness from the active import operation', () => {
    const readiness = getDuimpTrainingReadiness({
      tipo: 'IMPORTACAO',
      empresaBR: { razaoSocial: 'Importadora' },
      empresaExterior: { nome: 'Fornecedor' },
      documentos: {
        invoice: {
          items: [{ descricao: 'Máquina CNC', ncm: '84571000', quantidade: 1, valorVMLE: 10000 }],
        },
        bl: { number: 'BL-1' },
        li: { numero: 'LI-1' },
        duimp: { numero: '26BR0001' },
      },
    });

    expect(readiness.score).toBe(100);
    expect(readiness.status).toBe('pronta');
  });

  it('defines DUIMP error cases for field-by-field correction', () => {
    expect(DUIMP_ERROR_CASES).toHaveLength(3);
    expect(DUIMP_ERROR_CASES.map(item => item.id)).toEqual([
      'ncm-descricao-li',
      'invoice-packing-bl',
      'valor-aduaneiro',
    ]);
  });

  it('approves a complete correction of a DUIMP error case', () => {
    const trainingCase = DUIMP_ERROR_CASES.find(item => item.id === 'invoice-packing-bl');
    const result = evaluateDuimpErrorCase(trainingCase.id, trainingCase.expectedIssues);

    expect(result.approved).toBe(true);
    expect(result.score).toBe(10);
    expect(result.missing).toEqual([]);
  });

  it('penalizes missing and false-positive corrections in a DUIMP error case', () => {
    const result = evaluateDuimpErrorCase('valor-aduaneiro', ['freteForaBase', 'icmsNaoExiste']);

    expect(result.approved).toBe(false);
    expect(result.falsePositives).toEqual(['icmsNaoExiste']);
    expect(result.missing).toEqual(expect.arrayContaining(['seguroNaoAvaliado', 'tributosSubcalculados']));
  });

  it('creates persisted attempts with score metadata', () => {
    const attempt = createDuimpErrorCaseAttempt({
      caseId: 'ncm-descricao-li',
      selectedIssueIds: ['descricaoGenerica', 'ncmSemJustificativa', 'tratamentoPendente'],
      createdAt: '2026-05-06T12:00:00.000Z',
    });

    expect(attempt.approved).toBe(true);
    expect(attempt.score).toBe(10);
    expect(attempt.id).toContain('ncm-descricao-li');
  });

  it('summarizes DUIMP case attempts by case and approvals', () => {
    const attempts = [
      createDuimpErrorCaseAttempt({
        caseId: 'ncm-descricao-li',
        selectedIssueIds: ['descricaoGenerica', 'ncmSemJustificativa', 'tratamentoPendente'],
        createdAt: '2026-05-06T12:00:00.000Z',
      }),
      createDuimpErrorCaseAttempt({
        caseId: 'valor-aduaneiro',
        selectedIssueIds: ['freteForaBase'],
        createdAt: '2026-05-06T12:05:00.000Z',
      }),
    ];

    const summary = summarizeDuimpCaseAttempts(attempts);

    expect(summary.totalAttempts).toBe(2);
    expect(summary.approvedCount).toBe(1);
    expect(summary.byCase['ncm-descricao-li'].bestScore).toBe(10);
    expect(summary.byCase['valor-aduaneiro'].approved).toBe(false);
  });

  it('defines a guided fiscal requirement case for DUIMP channel training', () => {
    expect(DUIMP_FISCAL_REQUIREMENT_CASE.id).toBe('canal-amarelo-resposta-fiscal');
    expect(DUIMP_FISCAL_REQUIREMENT_CASE.documentos.filter(documento => documento.required).length).toBeGreaterThan(4);
    expect(DUIMP_FISCAL_REQUIREMENT_CASE.respostaEsperada.length).toBeGreaterThan(4);
  });

  it('approves a complete fiscal requirement response', () => {
    const selectedDocumentIds = DUIMP_FISCAL_REQUIREMENT_CASE.documentos
      .filter(documento => documento.required)
      .map(documento => documento.id);
    const result = evaluateDuimpFiscalRequirement({
      selectedDocumentIds,
      responseText: 'Em resposta à exigência da DUIMP 26BR000987654-1 parametrizada em canal amarelo, anexamos Invoice corrigida, Packing List revisado, BL confirmado, ficha técnica, catálogo e memória de classificação. A NCM e a descrição foram justificadas pelo material e uso do produto. Também apresentamos memória do valor aduaneiro CIF com VMLE, frete, seguro e tributos. A divergência de volumes foi saneada pelo agente de carga. Diante disso, solicitamos baixa da exigência e prosseguimento do despacho para desembaraço.',
    });

    expect(result.approved).toBe(true);
    expect(result.score).toBeGreaterThanOrEqual(8);
    expect(result.missingDocuments).toEqual([]);
  });

  it('penalizes weak fiscal requirement response and false documents', () => {
    const result = evaluateDuimpFiscalRequirement({
      selectedDocumentIds: ['invoiceCorrigida', 'contratoCambio'],
      responseText: 'Segue resposta para liberar a carga.',
    });

    expect(result.approved).toBe(false);
    expect(result.unnecessaryDocuments).toEqual(['contratoCambio']);
    expect(result.missingDocuments.length).toBeGreaterThan(3);
    expect(result.missingExpectations.length).toBeGreaterThan(3);
  });

  it('summarizes fiscal requirement attempts', () => {
    const attempt = createDuimpFiscalRequirementAttempt({
      selectedDocumentIds: DUIMP_FISCAL_REQUIREMENT_CASE.documentos
        .filter(documento => documento.required)
        .map(documento => documento.id),
      responseText: 'DUIMP em canal amarelo com exigência. Anexamos Invoice, Packing List, BL, ficha técnica, catálogo, memória de classificação, valor aduaneiro CIF com VMLE, frete, seguro e tributos. Tratamos divergência de volumes e solicitamos baixa para prosseguimento do despacho e desembaraço.',
      createdAt: '2026-05-07T12:00:00.000Z',
    });
    const summary = summarizeDuimpFiscalRequirementAttempts([attempt]);

    expect(summary.totalAttempts).toBe(1);
    expect(summary.bestScore).toBe(attempt.score);
    expect(summary.lastAttempt.id).toContain('canal-amarelo-resposta-fiscal');
  });

  it('builds an operational fiscal requirement document from the DUIMP training case', () => {
    const selectedDocumentIds = DUIMP_FISCAL_REQUIREMENT_CASE.documentos
      .filter(documento => documento.required)
      .map(documento => documento.id);
    const requirement = buildDuimpFiscalRequirementDocument({
      operation: {
        id: 'OP-9',
        documentos: {
          duimp: { numero: '26BR000111222-3' },
        },
      },
      selectedDocumentIds,
      responseText: 'Em resposta à exigência da DUIMP em canal amarelo, anexamos Invoice, Packing List, BL, ficha técnica, catálogo, memória de classificação, valor aduaneiro CIF com VMLE, frete, seguro e tributos. Tratamos a divergência de volumes e solicitamos baixa para prosseguimento do despacho e desembaraço.',
      createdAt: '2026-05-07T12:00:00.000Z',
    });

    expect(requirement.documentoReferencia).toBe('26BR000111222-3');
    expect(requirement.status).toBe('BAIXADA');
    expect(requirement.itens.length).toBe(3);
    expect(requirement.documentosApresentados).toContain('Invoice');
    expect(requirement.operationId).toBe('OP-9');
  });

  it('defines a guided red channel physical inspection case', () => {
    expect(DUIMP_PHYSICAL_INSPECTION_CASE.id).toBe('canal-vermelho-vistoria-fisica');
    expect(DUIMP_PHYSICAL_INSPECTION_CASE.acoes.filter(action => action.required).length).toBeGreaterThan(5);
    expect(DUIMP_PHYSICAL_INSPECTION_CASE.acoes.some(action => action.risky)).toBe(true);
  });

  it('approves a complete red channel inspection plan', () => {
    const selectedActionIds = DUIMP_PHYSICAL_INSPECTION_CASE.acoes
      .filter(action => action.required)
      .map(action => action.id);
    const result = evaluateDuimpPhysicalInspection({
      selectedActionIds,
      responseText: 'A DUIMP caiu em canal vermelho, portanto haverá conferência documental e conferência física/vistoria. Vou coordenar agendamento com recinto e terminal, disponibilizar a carga, reunir Invoice, Packing List, BL, DUIMP, LI/LPCO e documentos de valor. O despachante/representante acompanhará a abertura. Antes da vistoria, conferimos volumes, lacres, peso, embalagem e integridade, registrando ocorrência, fotos e evidências de avaria ou divergência. Qualquer retificação só será feita depois de apurar a causa e montar justificativa com base documental.',
    });

    expect(result.approved).toBe(true);
    expect(result.score).toBeGreaterThanOrEqual(8);
    expect(result.missingActions).toEqual([]);
  });

  it('penalizes risky actions in red channel inspection', () => {
    const result = evaluateDuimpPhysicalInspection({
      selectedActionIds: ['agendarVistoria', 'romperLacreAntes'],
      responseText: 'Vamos abrir a carga antes para ganhar tempo.',
    });

    expect(result.approved).toBe(false);
    expect(result.selectedRiskyActions).toEqual(['romperLacreAntes']);
    expect(result.missingActions.length).toBeGreaterThan(3);
  });

  it('summarizes red channel inspection attempts', () => {
    const attempt = createDuimpPhysicalInspectionAttempt({
      selectedActionIds: DUIMP_PHYSICAL_INSPECTION_CASE.acoes
        .filter(action => action.required)
        .map(action => action.id),
      responseText: 'Canal vermelho com conferência física. Agendamento no recinto, documentos Invoice, Packing, BL, DUIMP e LI, representante/despachante presente, volumes, lacres, peso e embalagem conferidos, ocorrências registradas em relatório/foto e retificação apenas com justificativa e base documental.',
      createdAt: '2026-05-09T12:00:00.000Z',
    });
    const summary = summarizeDuimpPhysicalInspectionAttempts([attempt]);

    expect(summary.totalAttempts).toBe(1);
    expect(summary.bestScore).toBe(attempt.score);
    expect(summary.lastAttempt.id).toContain('canal-vermelho-vistoria-fisica');
  });

  it('builds an operational physical inspection report from the red channel case', () => {
    const selectedActionIds = DUIMP_PHYSICAL_INSPECTION_CASE.acoes
      .filter(action => action.required)
      .map(action => action.id);
    const report = buildDuimpPhysicalInspectionReport({
      operation: {
        id: 'OP-10',
        documentos: {
          duimp: { numero: '26BR000654321-0' },
        },
      },
      selectedActionIds,
      responseText: 'A DUIMP caiu em canal vermelho. Coordenamos agendamento com o recinto e fiscalizacao, reunimos Invoice, Packing List, BL, DUIMP, LI/LPCO e documentos de valor. O despachante acompanhara a conferencia fisica, volumes, lacres, peso, embalagem e avaria, com registro fotografico/relatorio. Retificacao so sera proposta depois de apurar a causa e montar justificativa com base documental.',
      createdAt: '2026-05-09T12:30:00.000Z',
    });

    expect(report.numero).toContain('VST-DUIMP-2026');
    expect(report.documentoReferencia).toBe('26BR000654321-0');
    expect(report.status).toBe('CONCLUIDO');
    expect(report.acoesExecutadas.length).toBeGreaterThanOrEqual(6);
    expect(report.acoesObrigatoriasFaltantes).toEqual([]);
    expect(report.acoesRiscoSelecionadas).toEqual([]);
    expect(report.operationId).toBe('OP-10');
  });

  it('builds and summarizes first import mission reports', () => {
    const completedStepIds = DUIMP_IMPORT_MISSION.passos.map(step => step.id);
    const decisionId = DUIMP_IMPORT_MISSION.decisoes.find(decision => decision.correct).id;
    const responseText = 'Plano de importação: validar importador, fornecedor, produto, Incoterm, moeda e pagamento; classificar NCM com descrição técnica; verificar tratamento administrativo, LI/LPCO e anuente; conferir Proforma, PO, Invoice, Packing List e BL/AWB; simular custo com VMLE, frete, seguro, tributos e Siscomex; preencher DUIMP e registrar só após saneamento; tratar canal, exigência ou vistoria; concluir desembaraço, NF-e, retirada, nacionalização e dossiê.';
    const attempt = createDuimpImportMissionAttempt({
      completedStepIds,
      decisionId,
      responseText,
      createdAt: '2026-05-09T13:00:00.000Z',
    });
    const report = buildDuimpImportMissionReport({
      operation: {
        id: 'OP-11',
        documentos: {
          duimp: { numero: '26BR000777888-9' },
        },
      },
      completedStepIds,
      decisionId,
      responseText,
      createdAt: '2026-05-09T13:00:00.000Z',
    });
    const summary = summarizeDuimpImportMissionAttempts([attempt]);

    expect(attempt.approved).toBe(true);
    expect(report.numero).toContain('MIS-IMP-DUIMP-2026');
    expect(report.documentoReferencia).toBe('26BR000777888-9');
    expect(report.status).toBe('APROVADA');
    expect(report.passosFaltantes).toEqual([]);
    expect(report.operationId).toBe('OP-11');
    expect(summary.totalAttempts).toBe(1);
    expect(summary.approved).toBe(true);
  });
});
