import { beforeEach, describe, expect, it, vi } from 'vitest';
import { STORAGE_KEYS } from '../constants/storage';

vi.mock('./aiService', () => ({
  buildOperationContext: vi.fn(() => 'OP_CONTEXT'),
  chatWithAI: vi.fn(),
}));

import { chatWithAI } from './aiService';
import { __testing, avaliarAula, getAvaliacaoAula, listAvaliacoes, resetAvaliacoes } from './evaluatorService';

function createMemoryStorage() {
  const store = new Map();

  return {
    getItem(key) {
      return store.has(key) ? store.get(key) : null;
    },
    setItem(key, value) {
      store.set(key, String(value));
    },
    removeItem(key) {
      store.delete(key);
    },
    clear() {
      store.clear();
    },
  };
}

const rubricaBase = {
  notaMinima: 7,
  criterios: [
    {
      id: 'conceito',
      nome: 'Conceito',
      peso: 0.4,
      descricao: 'Domina conceitos centrais.',
      evidenciaEsperada: 'conceitos corretos, termos tecnicos e sem contradicoes',
    },
    {
      id: 'operacao',
      nome: 'Operacao',
      peso: 0.6,
      descricao: 'Aplica em operacao real.',
      evidenciaEsperada: 'documento processo custo risco decisao operacional',
      fontesAutomaticas: ['operacaoAtiva.documentos.duimp'],
    },
  ],
};

function seedOperation(overrides = {}) {
  const operation = {
    id: 'OP-0001',
    nome: 'Importacao teste',
    tipo: 'IMPORTACAO',
    documentos: {},
    ...overrides,
  };

  localStorage.setItem(STORAGE_KEYS.OPERACOES, JSON.stringify([operation]));
  localStorage.setItem(STORAGE_KEYS.OPERACAO_ATIVA, operation.id);
  return operation;
}

beforeEach(() => {
  Object.defineProperty(globalThis, 'localStorage', {
    value: createMemoryStorage(),
    configurable: true,
  });
  vi.clearAllMocks();
});

describe('evaluatorService internals', () => {
  it('extractJSON parses a balanced JSON object inside noisy model output', () => {
    const parsed = __testing.extractJSON('texto antes {"notaGeral":8,"aprovado":true,"criterios":[]} texto depois');

    expect(parsed).toEqual({
      notaGeral: 8,
      aprovado: true,
      criterios: [],
    });
  });

  it('normalizeResultado computes weighted score from rubric criteria and enforces minimum score', () => {
    const result = __testing.normalizeResultado({
      aprovado: true,
      feedbackGeral: 'Bom, mas ainda incompleto.',
      criterios: [
        { id: 'conceito', nota: 10, comentario: 'ok', gaps: [''] },
        { id: 'operacao', nota: 4, comentario: 'faltou aplicar' },
      ],
      proximosPassos: ['Revisar operacao.'],
    }, rubricaBase);

    expect(result.notaGeral).toBe(6.4);
    expect(result.aprovado).toBe(false);
    expect(result.criterios).toHaveLength(2);
    expect(result.criterios[0]).toMatchObject({ id: 'conceito', nota: 10, peso: 0.4 });
    expect(result.criterios[1]).toMatchObject({ id: 'operacao', nota: 4, peso: 0.6 });
    expect(result.proximosPassos).toEqual(['Revisar operacao.']);
  });

  it('buildHeuristicaOffline does not penalize missing automatic documents', () => {
    const aula = { id: 'imp-01', rubrica: rubricaBase };
    const result = __testing.buildHeuristicaOffline(
      aula,
      'A resposta apresenta documento, processo, custo, risco e decisao operacional com termos tecnicos corretos.',
      { id: 'OP-0001', documentos: {} },
    );

    const criterioOperacao = result.criterios.find(criterio => criterio.id === 'operacao');

    expect(criterioOperacao.nota).toBeGreaterThanOrEqual(7);
    expect(criterioOperacao.gaps).toContain(
      'Documento duimp ausente na operacao ativa; sem penalidade automatica na avaliacao de apoio.',
    );
  });

  it('persistAttempt stores attempts, best score and derived status', () => {
    __testing.persistAttempt('imp-01', {
      ts: '2026-05-03T12:00:00.000Z',
      resultado: { notaGeral: 6.2, aprovado: false },
    });
    __testing.persistAttempt('imp-01', {
      ts: '2026-05-03T12:10:00.000Z',
      resultado: { notaGeral: 8.1, aprovado: true },
    });

    const stored = JSON.parse(localStorage.getItem(STORAGE_KEYS.AVALIACOES));

    expect(stored['imp-01'].melhorNota).toBe(8.1);
    expect(stored['imp-01'].status).toBe('aprovada');
    expect(stored['imp-01'].tentativas).toHaveLength(2);
    expect(getAvaliacaoAula('imp-01').melhorNota).toBe(8.1);
    expect(listAvaliacoes()).toEqual(stored);

    resetAvaliacoes();
    expect(localStorage.getItem(STORAGE_KEYS.AVALIACOES)).toBeNull();
  });
});

describe('avaliarAula flow', () => {
  it('uses valid AI JSON, normalizes the result and persists the attempt', async () => {
    seedOperation({ documentos: { li: { numero: 'LI-TESTE' } } });
    chatWithAI.mockResolvedValue({
      success: true,
      model: 'gemma3:4b',
      message: `
        Comentario fora do JSON
        {
          "feedbackGeral": "Plano consistente.",
          "aprovado": true,
          "criterios": [
            { "id": "planejamento-importacao", "nota": 8, "comentario": "Bom planejamento.", "evidenciaCitada": "cronograma e fornecedor definidos", "gaps": [] },
            { "id": "ncm-custo-licenciamento", "nota": 8, "comentario": "NCM e LI considerados.", "evidenciaCitada": "LI-TESTE", "gaps": [] },
            { "id": "risco-compliance", "nota": 8, "comentario": "Riscos mapeados.", "evidenciaCitada": "controle antes do embarque", "gaps": [] }
          ],
          "proximosPassos": ["Aprofundar custo nacionalizado."]
        }
      `,
    });

    const result = await avaliarAula({
      aulaId: 'imp-01',
      evidenciaUsuario: 'Plano de importacao com fornecedor, NCM, LI, custo preliminar, riscos e cronograma.',
    });

    expect(chatWithAI).toHaveBeenCalledWith('avaliador', expect.any(Array));
    expect(result.attempt.offline).toBe(false);
    expect(result.attempt.modeloIA).toBe('gemma3:4b');
    expect(result.attempt.resultado).toMatchObject({ notaGeral: 8, aprovado: true });
    expect(result.estado).toMatchObject({ melhorNota: 8, status: 'aprovada' });
    expect(getAvaliacaoAula('imp-01').tentativas).toHaveLength(1);
  });

  it('uses a provided operation snapshot without requiring operation storage', async () => {
    chatWithAI.mockResolvedValue({
      success: false,
      message: 'Ollama indisponivel',
    });

    const result = await avaliarAula({
      aulaId: 'imp-01',
      evidenciaUsuario: 'Planejamento de importacao com fornecedor, NCM, licenciamento, risco, custo e cronograma operacional.',
      operacaoId: 'OP-DIRECT',
      operacao: {
        id: 'OP-DIRECT',
        nome: 'Operacao injetada pelo contexto',
        tipo: 'IMPORTACAO',
        documentos: { li: { numero: 'LI-DIRECT' } },
      },
    });

    expect(localStorage.getItem(STORAGE_KEYS.OPERACOES)).toBeNull();
    expect(result.attempt.operacaoId).toBe('OP-DIRECT');
    expect(result.attempt.operacaoNome).toBe('Operacao injetada pelo contexto');
    expect(result.attempt.resultado.criterios.some(criterio => (
      criterio.evidenciaCitada === 'Documento li presente na operacao ativa.'
    ))).toBe(true);
  });

  it('falls back to offline heuristic and persists avisos when AI is unavailable', async () => {
    seedOperation({ documentos: {} });
    chatWithAI.mockResolvedValue({
      success: false,
      message: 'Ollama indisponivel',
    });

    const result = await avaliarAula({
      aulaId: 'imp-01',
      evidenciaUsuario: 'Planejamento de importacao com fornecedor, RADAR, NCM, custo, licenciamento, risco, compliance, cronograma e controle antes do embarque.',
    });

    const criterioLicenciamento = result.attempt.resultado.criterios.find(criterio => criterio.id === 'ncm-custo-licenciamento');

    expect(result.attempt.offline).toBe(true);
    expect(result.attempt.avisos).toContain('Ollama indisponivel');
    expect(criterioLicenciamento.gaps).toContain(
      'Documento li ausente na operacao ativa; sem penalidade automatica na avaliacao de apoio.',
    );
    expect(getAvaliacaoAula('imp-01').tentativas).toHaveLength(1);
  });
});
