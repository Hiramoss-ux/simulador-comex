import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { readJsonStorage, readStorage, STORAGE_KEYS, writeJsonStorage, writeStorage } from '../constants/storage';
import {
  OPERATION_LABELS,
  createOperation,
  createSystemEvent,
  getDefaultDocuments,
  getDefaultFinanceiro,
  getOperationSequence,
  normalizeOperation,
} from '../services/operationModel';

const OperationContext = createContext(null);

function loadStoredOperations() {
  if (typeof window === 'undefined') {
    return [createOperation('EXPORTACAO', 1)];
  }

  const parsed = readJsonStorage(STORAGE_KEYS.OPERACOES, []);
  if (!Array.isArray(parsed) || parsed.length === 0) {
    return [createOperation('EXPORTACAO', 1)];
  }

  return parsed.map((operation, index) => normalizeOperation(operation, index + 1));
}

function getInitialCounter(operations) {
  if (typeof window === 'undefined') {
    return operations.length + 1;
  }

  const storedCounter = Number(readStorage(STORAGE_KEYS.OPERACOES_COUNTER, '0') || 0);
  const maxSequence = operations.reduce((max, operation) => {
    return Math.max(max, getOperationSequence(operation.id));
  }, 0);

  return Math.max(storedCounter, maxSequence + 1, 1);
}

// Compute all initial values from a single localStorage parse to avoid
// redundant JSON deserialization on every app boot.
function computeInitialState() {
  const operations = loadStoredOperations();

  const storedId = typeof window !== 'undefined'
    ? readStorage(STORAGE_KEYS.OPERACAO_ATIVA, '')
    : null;

  const activeOperationId =
    (storedId && operations.some(op => op.id === storedId))
      ? storedId
      : operations[0]?.id ?? null;

  const counter = getInitialCounter(operations);

  return { operations, activeOperationId, counter };
}

export function OperationProvider({ children }) {
  const [initial] = useState(computeInitialState);
  const [operations, setOperations] = useState(initial.operations);
  const [activeOperationId, setActiveOperationId] = useState(initial.activeOperationId);
  const [operationCounter, setOperationCounter] = useState(initial.counter);

  useEffect(() => {
    writeJsonStorage(STORAGE_KEYS.OPERACOES, operations);
  }, [operations]);

  useEffect(() => {
    if (activeOperationId) {
      writeStorage(STORAGE_KEYS.OPERACAO_ATIVA, activeOperationId);
    }
  }, [activeOperationId]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.OPERACOES_COUNTER, operationCounter);
  }, [operationCounter]);

  useEffect(() => {
    if (!operations.some(operation => operation.id === activeOperationId)) {
      setActiveOperationId(operations[0]?.id ?? null);
    }
  }, [activeOperationId, operations]);

  const updateOperationById = useCallback((operationId, updater) => {
    if (!operationId) return;

    setOperations(prevOperations => prevOperations.map(operation => {
      if (operation.id !== operationId) {
        return operation;
      }

      const nextOperation = typeof updater === 'function'
        ? updater(operation)
        : { ...operation, ...updater };

      return normalizeOperation(
        {
          ...operation,
          ...nextOperation,
          updatedAt: new Date().toISOString(),
        },
        getOperationSequence(operation.id),
      );
    }));
  }, []);

  const addOperationEvent = useCallback((event, operationId = activeOperationId) => {
    if (!operationId || !event?.descricao) return;

    const nextEvent = {
      data: event.data || new Date().toISOString(),
      tipo: event.tipo || 'SISTEMA',
      descricao: event.descricao,
    };

    updateOperationById(operationId, operation => ({
      ...operation,
      status: operation.status === 'RASCUNHO' ? 'EM_ANDAMENTO' : operation.status,
      eventos: [nextEvent, ...operation.eventos].slice(0, 30),
    }));
  }, [activeOperationId, updateOperationById]);

  const createNewOperation = useCallback((tipo = 'EXPORTACAO', overrides = {}) => {
    const sequence = operationCounter;
    const operation = createOperation(tipo, sequence, overrides);

    if (operation.eventos.length === 0) {
      operation.eventos = [
        createSystemEvent(
          'CRIACAO',
          `${OPERATION_LABELS[tipo] || 'Operação'} criada no simulador.`,
          operation.createdAt,
        ),
      ];
    }

    setOperations(prevOperations => [operation, ...prevOperations]);
    setActiveOperationId(operation.id);
    setOperationCounter(prevCounter => prevCounter + 1);

    return operation;
  }, [operationCounter]);

  const activeOperation = useMemo(() => {
    return operations.find(operation => operation.id === activeOperationId) || null;
  }, [activeOperationId, operations]);

  const ensureOperationType = useCallback((tipo) => {
    if (!tipo) {
      return activeOperation;
    }

    if (activeOperation?.tipo === tipo) {
      return activeOperation;
    }

    const existingOperation = operations.find(operation => operation.tipo === tipo && operation.status !== 'FECHADA');
    if (existingOperation) {
      setActiveOperationId(existingOperation.id);
      return existingOperation;
    }

    return createNewOperation(tipo, {
      empresaBR: activeOperation?.empresaBR ?? null,
      empresaExterior: activeOperation?.empresaExterior ?? null,
      status: 'RASCUNHO',
    });
  }, [activeOperation, createNewOperation, operations]);

  const setActiveEmpresa = useCallback((empresa) => {
    if (!activeOperationId) {
      createNewOperation('EXPORTACAO', { empresaBR: empresa || null });
      return;
    }

    updateOperationById(activeOperationId, operation => ({
      ...operation,
      empresaBR: empresa || null,
    }));
  }, [activeOperationId, createNewOperation, updateOperationById]);

  const setActiveEmpresaExterior = useCallback((empresa) => {
    if (!activeOperationId) {
      createNewOperation('IMPORTACAO', { empresaExterior: empresa || null });
      return;
    }

    updateOperationById(activeOperationId, operation => ({
      ...operation,
      empresaExterior: empresa || null,
    }));
  }, [activeOperationId, createNewOperation, updateOperationById]);

  const saveDocument = useCallback((documentKey, payload, options = {}) => {
    const operationId = options.operationId || activeOperationId;
    if (!operationId || !documentKey || !payload) return;

    updateOperationById(operationId, operation => {
      const documentos = getDefaultDocuments(operation.documentos);
      const shouldAppend = options.append && Array.isArray(documentos[documentKey]);

      return {
        ...operation,
        status: operation.status === 'RASCUNHO' ? 'EM_ANDAMENTO' : operation.status,
        documentos: {
          ...documentos,
          [documentKey]: shouldAppend
            ? [...documentos[documentKey], payload]
            : payload,
        },
      };
    });
  }, [activeOperationId, updateOperationById]);

  const updateFinanceiro = useCallback((partialFinanceiro, operationId = activeOperationId) => {
    if (!operationId || !partialFinanceiro) return;

    updateOperationById(operationId, operation => ({
      ...operation,
      status: operation.status === 'RASCUNHO' ? 'EM_ANDAMENTO' : operation.status,
      financeiro: {
        ...getDefaultFinanceiro(operation.financeiro),
        ...partialFinanceiro,
      },
    }));
  }, [activeOperationId, updateOperationById]);

  const setOperationStatus = useCallback((status, operationId = activeOperationId) => {
    if (!operationId || !status) return;
    updateOperationById(operationId, { status });
  }, [activeOperationId, updateOperationById]);

  const value = useMemo(() => ({
    operations,
    activeOperation,
    activeOperationId,
    activeEmpresa: activeOperation?.empresaBR || null,
    activeEmpresaExterior: activeOperation?.empresaExterior || null,
    createOperation: createNewOperation,
    setActiveOperationId,
    setActiveEmpresa,
    setActiveEmpresaExterior,
    saveDocument,
    addOperationEvent,
    updateFinanceiro,
    updateOperationById,
    ensureOperationType,
    setOperationStatus,
  }), [
    activeOperation,
    activeOperationId,
    addOperationEvent,
    createNewOperation,
    ensureOperationType,
    operations,
    saveDocument,
    setActiveEmpresa,
    setActiveEmpresaExterior,
    setOperationStatus,
    updateFinanceiro,
    updateOperationById,
  ]);

  return (
    <OperationContext.Provider value={value}>
      {children}
    </OperationContext.Provider>
  );
}

export function useOperation() {
  const context = useContext(OperationContext);
  if (!context) {
    throw new Error('useOperation must be used within OperationProvider');
  }
  return context;
}
