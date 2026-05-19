import { beforeEach, describe, expect, it } from 'vitest';
import { duimpDraftStorageKey } from '../constants/storage';
import {
  loadDuimpDraft,
  normalizeDuimpDraft,
  removeDuimpDraft,
  saveDuimpDraft,
} from './duimpDraftService';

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

beforeEach(() => {
  Object.defineProperty(globalThis, 'localStorage', {
    value: createMemoryStorage(),
    configurable: true,
  });
});

describe('duimpDraftService', () => {
  it('normalizes empty and malformed drafts with the initial form', () => {
    const initialForm = { moeda: 'USD', itens: [] };

    expect(normalizeDuimpDraft(null, initialForm)).toEqual({
      formData: initialForm,
      step: 1,
    });
    expect(normalizeDuimpDraft({ formData: [], step: 9 }, initialForm)).toEqual({
      formData: initialForm,
      step: 1,
    });
  });

  it('preserves legacy form-only drafts', () => {
    expect(normalizeDuimpDraft({ moeda: 'EUR', cnpjImportador: '123' }, { moeda: 'USD', itens: [] })).toEqual({
      formData: { moeda: 'EUR', itens: [], cnpjImportador: '123' },
      step: 1,
    });
  });

  it('loads, saves and removes drafts by operation id', () => {
    const saved = saveDuimpDraft('OP-0001', { moeda: 'USD', itens: [{ ncm: '0101.21.00' }] }, 3);

    expect(saved).toEqual({
      formData: { moeda: 'USD', itens: [{ ncm: '0101.21.00' }] },
      step: 3,
    });
    expect(JSON.parse(localStorage.getItem(duimpDraftStorageKey('OP-0001')))).toEqual(saved);
    expect(loadDuimpDraft('OP-0001', { moeda: 'BRL', itens: [] })).toEqual(saved);
    expect(removeDuimpDraft('OP-0001')).toBe(true);
    expect(loadDuimpDraft('OP-0001', { moeda: 'BRL', itens: [] })).toEqual({
      formData: { moeda: 'BRL', itens: [] },
      step: 1,
    });
  });
});
