import { beforeEach, describe, expect, it } from 'vitest';
import { STORAGE_KEYS } from '../constants/storage';
import { getOperacaoAtiva, getOperacaoAtivaId, getOperacaoById, listOperacoes, resolveOperacao } from './operationRepository';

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

const operacaoImportacao = {
  id: 'OP-0001',
  nome: 'Importacao teste',
  tipo: 'IMPORTACAO',
  documentos: {},
};

const operacaoExportacao = {
  id: 'OP-0002',
  nome: 'Exportacao teste',
  tipo: 'EXPORTACAO',
  documentos: {},
};

beforeEach(() => {
  Object.defineProperty(globalThis, 'localStorage', {
    value: createMemoryStorage(),
    configurable: true,
  });
});

describe('operationRepository', () => {
  it('returns an empty operation list when storage is empty or malformed', () => {
    expect(listOperacoes()).toEqual([]);

    localStorage.setItem(STORAGE_KEYS.OPERACOES, '{quebrado');

    expect(listOperacoes()).toEqual([]);
  });

  it('loads the active operation id and operation from storage', () => {
    localStorage.setItem(STORAGE_KEYS.OPERACOES, JSON.stringify([operacaoImportacao, operacaoExportacao]));
    localStorage.setItem(STORAGE_KEYS.OPERACAO_ATIVA, 'OP-0002');

    expect(getOperacaoAtivaId()).toBe('OP-0002');
    expect(getOperacaoAtiva()).toEqual(operacaoExportacao);
  });

  it('finds an operation by id from a provided snapshot before reading storage', () => {
    localStorage.setItem(STORAGE_KEYS.OPERACOES, JSON.stringify([operacaoImportacao]));

    expect(getOperacaoById('OP-0002', [operacaoExportacao])).toEqual(operacaoExportacao);
  });

  it('resolves operation priority from explicit snapshot, id, active snapshot, then storage', () => {
    localStorage.setItem(STORAGE_KEYS.OPERACOES, JSON.stringify([operacaoImportacao]));
    localStorage.setItem(STORAGE_KEYS.OPERACAO_ATIVA, 'OP-0001');

    expect(resolveOperacao({ operacao: operacaoExportacao })).toEqual(operacaoExportacao);
    expect(resolveOperacao({ operacaoId: 'OP-0002', operacoes: [operacaoExportacao] })).toEqual(operacaoExportacao);
    expect(resolveOperacao({ operacaoAtiva: operacaoExportacao })).toEqual(operacaoExportacao);
    expect(resolveOperacao()).toEqual(operacaoImportacao);
  });
});
