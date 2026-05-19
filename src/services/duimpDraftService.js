import { duimpDraftStorageKey, readJsonStorage, removeStorage, writeJsonStorage } from '../constants/storage';

function normalizeStep(step) {
  const value = Number(step);
  return Number.isInteger(value) && value >= 1 && value <= 4 ? value : 1;
}

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

export function normalizeDuimpDraft(rawDraft, initialForm = {}) {
  if (isPlainObject(rawDraft?.formData)) {
    return {
      formData: { ...initialForm, ...rawDraft.formData },
      step: normalizeStep(rawDraft.step),
    };
  }

  if (isPlainObject(rawDraft) && !Object.hasOwn(rawDraft, 'formData') && Object.keys(rawDraft).length > 0) {
    return {
      formData: { ...initialForm, ...rawDraft },
      step: 1,
    };
  }

  return {
    formData: initialForm,
    step: 1,
  };
}

export function loadDuimpDraft(operationId, initialForm = {}) {
  const rawDraft = readJsonStorage(duimpDraftStorageKey(operationId), null);
  return normalizeDuimpDraft(rawDraft, initialForm);
}

export function saveDuimpDraft(operationId, formData, step) {
  const draft = normalizeDuimpDraft({ formData, step });
  writeJsonStorage(duimpDraftStorageKey(operationId), draft);
  return draft;
}

export function removeDuimpDraft(operationId) {
  return removeStorage(duimpDraftStorageKey(operationId));
}
