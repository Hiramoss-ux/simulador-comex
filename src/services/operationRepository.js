import { readJsonStorage, readStorage, STORAGE_KEYS } from '../constants/storage';

export function listOperacoes() {
  const parsed = readJsonStorage(STORAGE_KEYS.OPERACOES, []);
  return Array.isArray(parsed) ? parsed : [];
}

export function getOperacaoAtivaId() {
  return readStorage(STORAGE_KEYS.OPERACAO_ATIVA, '');
}

export function getOperacaoById(id, operacoes = listOperacoes()) {
  if (!id) return null;
  return operacoes.find(op => op?.id === id) || null;
}

export function getOperacaoAtiva(operacoes = listOperacoes()) {
  const id = getOperacaoAtivaId();
  return id ? getOperacaoById(id, operacoes) : null;
}

export function resolveOperacao({ operacao, operacaoId, operacoes, operacaoAtiva } = {}) {
  if (operacao) return operacao;
  const snapshot = Array.isArray(operacoes) ? operacoes : null;
  if (operacaoId) return getOperacaoById(operacaoId, snapshot || listOperacoes());
  if (operacaoAtiva) return operacaoAtiva;
  return getOperacaoAtiva(snapshot || listOperacoes());
}
