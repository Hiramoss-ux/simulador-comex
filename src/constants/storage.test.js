import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  readJsonStorage,
  readStorage,
  removeStorage,
  STORAGE_EVENTS,
  STORAGE_KEYS,
  writeJsonStorage,
  writeStorage,
} from './storage';

function createMemoryStorage({ failWrites = false } = {}) {
  const store = new Map();

  return {
    getItem(key) {
      return store.has(key) ? store.get(key) : null;
    },
    setItem(key, value) {
      if (failWrites) throw new Error('quota');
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

describe('storage helpers', () => {
  it('reads and writes plain values safely', () => {
    expect(readStorage(STORAGE_KEYS.OPERACAO_ATIVA, '')).toBe('');
    expect(writeStorage(STORAGE_KEYS.OPERACAO_ATIVA, 'OP-0001')).toBe(true);
    expect(readStorage(STORAGE_KEYS.OPERACAO_ATIVA, '')).toBe('OP-0001');
    expect(removeStorage(STORAGE_KEYS.OPERACAO_ATIVA)).toBe(true);
    expect(readStorage(STORAGE_KEYS.OPERACAO_ATIVA, '')).toBe('');
  });

  it('reads and writes json values with fallback for malformed data', () => {
    const payload = [{ code: '9999.99.99', desc: 'Produto personalizado' }];

    expect(writeJsonStorage(STORAGE_KEYS.CUSTOM_NCMS, payload)).toBe(true);
    expect(readJsonStorage(STORAGE_KEYS.CUSTOM_NCMS, [])).toEqual(payload);

    localStorage.setItem(STORAGE_KEYS.CUSTOM_NCMS, '{quebrado');

    expect(readJsonStorage(STORAGE_KEYS.CUSTOM_NCMS, [])).toEqual([]);
  });

  it('dispatches an optional domain event after json writes in the browser', () => {
    const dispatch = vi.fn();
    Object.defineProperty(globalThis, 'window', {
      value: { dispatchEvent: dispatch },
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

    const state = { aulaZeroDone: true };

    expect(writeJsonStorage(STORAGE_KEYS.TREINAMENTO_GUIADO, state, STORAGE_EVENTS.TRAINING_PROGRESS)).toBe(true);
    expect(dispatch).toHaveBeenCalledWith(expect.objectContaining({
      type: STORAGE_EVENTS.TRAINING_PROGRESS,
      detail: state,
    }));
  });

  it('returns false instead of throwing when storage write fails', () => {
    Object.defineProperty(globalThis, 'localStorage', {
      value: createMemoryStorage({ failWrites: true }),
      configurable: true,
    });

    expect(writeStorage(STORAGE_KEYS.OPERACAO_ATIVA, 'OP-0001')).toBe(false);
    expect(writeJsonStorage(STORAGE_KEYS.CUSTOM_NCMS, [])).toBe(false);
  });
});
