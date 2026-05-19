import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  AULA_ZERO_CHECKLIST,
  AULA_ZERO_MIN_REFLEXAO_CHARS,
  AULA_ZERO_QUIZ,
  getAulaZeroStatus,
  loadTrainingProgress,
  normalizeProgress,
  saveTrainingProgress,
} from './trainingProgress';
import { AULA_ZERO_LAB_TASKS } from './aulaZeroCourse';
import { STORAGE_EVENTS, STORAGE_KEYS } from '../constants/storage';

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

function fullChecklist() {
  return Object.fromEntries(AULA_ZERO_CHECKLIST.map(item => [item.id, true]));
}

function quizAnswers(correctCount = AULA_ZERO_QUIZ.length) {
  return Object.fromEntries(
    AULA_ZERO_QUIZ.map((question, index) => [
      question.id,
      index < correctCount ? question.resposta : 'resposta-incorreta',
    ]),
  );
}

function fullPractice() {
  return {
    fluxoOperacional:
      'A operação começa pelo produto e pela NCM, passa por Incoterm, documentos como Proforma, Invoice e DUIMP, transporte internacional, aduana, câmbio, pagamento e conciliação dos dados.',
    coerenciaDocumental: 'valor-divergente',
    primeiroLaboratorio: Object.fromEntries(AULA_ZERO_LAB_TASKS.map(task => [task.id, true])),
  };
}

beforeEach(() => {
  Object.defineProperty(globalThis, 'localStorage', {
    value: createMemoryStorage(),
    configurable: true,
  });
  Object.defineProperty(globalThis, 'window', {
    value: { dispatchEvent: vi.fn() },
    configurable: true,
  });
  Object.defineProperty(globalThis, 'CustomEvent', {
    value: class CustomEvent {
      constructor(type, options) {
        this.type = type;
        this.detail = options?.detail;
      }
    },
    configurable: true,
  });
});

describe('trainingProgress', () => {
  it('normalizes empty storage into a safe first-run progress object', () => {
    expect(normalizeProgress(null)).toEqual({
      completed: {},
      profile: '',
      gateMode: 'livre',
      aulaZeroDone: false,
      aulaZeroChecklist: {},
      aulaZeroQuiz: {},
      aulaZeroPraticas: {},
      aulaZeroReflexao: '',
      lessonPractices: {},
    });
  });

  it('normalizes missing and malformed progress while preserving legacy completion', () => {
    expect(normalizeProgress({
      completed: { 'imp-01': true },
      profile: 123,
      gateMode: 'bloqueado',
      aulaZeroChecklist: [],
      aulaZeroQuiz: null,
      aulaZeroReflexao: 50,
    })).toEqual({
      completed: { 'imp-01': true },
      profile: '',
      gateMode: 'livre',
      aulaZeroDone: false,
      aulaZeroChecklist: {},
      aulaZeroQuiz: {},
      aulaZeroPraticas: {},
      aulaZeroReflexao: '',
      lessonPractices: {},
    });
  });

  it('requires Aula 0 for beginners and blocks completion with partial evidence', () => {
    const status = getAulaZeroStatus({
      profile: 'iniciante',
      aulaZeroChecklist: { fluxo: true },
      aulaZeroQuiz: quizAnswers(2),
      aulaZeroReflexao: 'curta',
    });

    expect(status.required).toBe(true);
    expect(status.checklistDone).toBe(false);
    expect(status.quizDone).toBe(false);
    expect(status.reflexaoDone).toBe(false);
    expect(status.praticaDone).toBe(false);
    expect(status.canComplete).toBe(false);
  });

  it('allows completion with full checklist, minimum quiz score, practical evidence and minimum reflection', () => {
    const status = getAulaZeroStatus({
      profile: 'iniciante',
      aulaZeroChecklist: fullChecklist(),
      aulaZeroQuiz: quizAnswers(3),
      aulaZeroPraticas: fullPractice(),
      aulaZeroReflexao: 'x'.repeat(AULA_ZERO_MIN_REFLEXAO_CHARS),
    });

    expect(status.checklistCount).toBe(AULA_ZERO_CHECKLIST.length);
    expect(status.quizScore).toBe(3);
    expect(status.praticaDone).toBe(true);
    expect(status.reflexaoLength).toBe(AULA_ZERO_MIN_REFLEXAO_CHARS);
    expect(status.canComplete).toBe(true);
  });

  it('does not require Aula 0 for non-beginner profiles but keeps status measurable', () => {
    const status = getAulaZeroStatus({
      profile: 'operacional',
      aulaZeroChecklist: {},
      aulaZeroQuiz: {},
      aulaZeroReflexao: '',
    });

    expect(status.required).toBe(false);
    expect(status.done).toBe(false);
    expect(status.canComplete).toBe(false);
  });

  it('loads and saves normalized training progress through the shared storage key', () => {
    const saved = saveTrainingProgress({
      profile: 'iniciante',
      gateMode: 'sequencial',
      completed: { 'imp-01': true },
      aulaZeroQuiz: [],
    });

    expect(saved).toEqual(expect.objectContaining({
      profile: 'iniciante',
      gateMode: 'sequencial',
      completed: { 'imp-01': true },
      aulaZeroQuiz: {},
    }));
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.TREINAMENTO_GUIADO))).toEqual(saved);
    expect(loadTrainingProgress()).toEqual(saved);
    expect(window.dispatchEvent).toHaveBeenCalledWith(expect.objectContaining({
      type: STORAGE_EVENTS.TRAINING_PROGRESS,
      detail: saved,
    }));
  });
});
