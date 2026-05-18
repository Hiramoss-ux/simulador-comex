import { describe, expect, it } from 'vitest';
import {
  MENU_STRUCTURE,
  MODULE_DEFINITIONS,
  flattenMenuItems,
  getMissingMenuTargets,
} from './appNavigation';

describe('appNavigation', () => {
  it('keeps every menu entry pointing to an existing module', () => {
    expect(getMissingMenuTargets()).toEqual([]);
  });

  it('does not duplicate menu targets', () => {
    const keys = flattenMenuItems();
    expect(new Set(keys).size).toBe(keys.length);
  });

  it('keeps essential journeys visible in the main menu', () => {
    const keys = flattenMenuItems();

    expect(keys).toContain('treinamentoGuiado');
    expect(keys).toContain('cenarios');
    expect(keys).toContain('duimp');
    expect(keys).toContain('due');
    expect(keys).toContain('dossiesOperacionais');
  });

  it('keeps import and export modules tagged for breadcrumb context', () => {
    expect(MODULE_DEFINITIONS.duimp.parent).toBe('importacao');
    expect(MODULE_DEFINITIONS.li.parent).toBe('importacao');
    expect(MODULE_DEFINITIONS.due.parent).toBe('exportacao');
  });

  it('keeps the menu grouped by learning workflow', () => {
    expect(MENU_STRUCTURE.map(item => item.key)).toEqual([
      'dashboard',
      'aprender',
      'simular',
      'documentos',
      'bancada',
      'avancado',
    ]);
  });
});
