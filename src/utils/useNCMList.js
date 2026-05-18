import { useState, useMemo, useCallback } from 'react';
import { ncmList as ncmListBase } from '../data/mockData';
import tipiData from '../data/tipiNCM.json';
import { readJsonStorage, readStorage, STORAGE_KEYS } from '../constants/storage';

// Build a Map of enriched NCMs from mockData (these have tec, pis, cofins, lpco, unit)
const enrichedMap = new Map();
ncmListBase.forEach(n => enrichedMap.set(n.code, n));

/**
 * Constrói a lista completa: TIPI oficial (11 mil+) + enriched mockData + customizadas.
 * NCMs da mockData sobrescrevem o TIPI (pois têm dados fiscais detalhados).
 * NCMs customizadas sobrescrevem ambos.
 */
function buildFullList(customNCMs = []) {
  const map = new Map();

  // 1. Base TIPI — todas as 11 mil+ NCMs com defaults
  tipiData.forEach(t => {
    map.set(t.code, {
      code: t.code,
      desc: t.desc,
      unit: 'KG',
      tec: 0,
      ipi: t.ipi === 'NT' ? 0 : (typeof t.ipi === 'number' ? t.ipi : 0),
      ipiOriginal: t.ipi, // preserve 'NT' flag
      pis: 2.10,
      cofins: 9.65,
      lpco: false,
    });
  });

  // 2. Enriched mockData — sobrescreve com dados fiscais detalhados
  ncmListBase.forEach(n => {
    map.set(n.code, { ...n });
  });

  // 3. Custom NCMs do localStorage — sobrescreve tudo
  customNCMs.forEach(c => {
    map.set(c.code, { ...c, _custom: true });
  });

  // Sort by code
  return Array.from(map.values()).sort((a, b) => a.code.localeCompare(b.code));
}

/**
 * Hook para gerenciar a lista de NCMs incluindo as personalizadas.
 * Carrega NCMs customizadas do localStorage e mescla com TIPI + base.
 */
export function useNCMList() {
  const [customNCMs, setCustomNCMs] = useState(() => {
    return readJsonStorage(STORAGE_KEYS.CUSTOM_NCMS, []);
  });

  const fullList = useMemo(() => buildFullList(customNCMs), [customNCMs]);

  const refresh = useCallback(() => {
    setCustomNCMs(readJsonStorage(STORAGE_KEYS.CUSTOM_NCMS, []));
  }, []);

  return { ncmList: fullList, customNCMs, refresh };
}

// Cache for the sync version
let _cachedList = null;
let _cachedCustomHash = null;

/**
 * Retorna a lista completa de NCMs (TIPI + base + customizadas) de forma síncrona.
 * Útil fora de componentes React (ex: gerarAleatorio, calcTributos).
 */
export function getFullNCMList() {
  let customs = [];
  let hash = '';
  try {
    const raw = readStorage(STORAGE_KEYS.CUSTOM_NCMS, '');
    hash = raw || '';
    customs = raw ? JSON.parse(raw) : [];
  } catch { /* ignore */ }

  // Return cached if custom NCMs haven't changed
  if (_cachedList && _cachedCustomHash === hash) {
    return _cachedList;
  }

  _cachedList = buildFullList(customs);
  _cachedCustomHash = hash;
  return _cachedList;
}
