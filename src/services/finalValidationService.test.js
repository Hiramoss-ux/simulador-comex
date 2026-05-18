import { describe, expect, it } from 'vitest';
import { FINAL_VALIDATION_CHECKS, calculateFinalValidationProgress } from './finalValidationService';
import { MODULE_DEFINITIONS, flattenMenuItems } from '../navigation/appNavigation';

describe('finalValidationService', () => {
  it('keeps the final smoke checklist broad enough for release confidence', () => {
    expect(FINAL_VALIDATION_CHECKS).toHaveLength(8);

    FINAL_VALIDATION_CHECKS.forEach((check) => {
      expect(check.id).toBeTruthy();
      expect(check.title).toBeTruthy();
      expect(check.module).toBeTruthy();
      expect(check.scope).toBeTruthy();
      expect(check.goal.length).toBeGreaterThan(20);
      expect(check.acceptance).toHaveLength(3);
      check.acceptance.forEach(item => {
        expect(item.length).toBeGreaterThan(20);
      });
    });
  });

  it('calculates persisted manual validation progress', () => {
    const progress = calculateFinalValidationProgress(['dashboard-orientacao', 'duimp-bancada']);

    expect(progress.total).toBe(8);
    expect(progress.doneCount).toBe(2);
    expect(progress.percent).toBe(25);
    expect(progress.pendingCount).toBe(6);
    expect(progress.items.find(item => item.id === 'duimp-bancada')?.done).toBe(true);
  });

  it('returns the next pending validation item', () => {
    const [first, second] = FINAL_VALIDATION_CHECKS;
    const progress = calculateFinalValidationProgress([first.id]);

    expect(progress.nextPending.id).toBe(second.id);
  });

  it('keeps every final validation module reachable from the app navigation', () => {
    const menuTargets = new Set(flattenMenuItems());

    FINAL_VALIDATION_CHECKS.forEach((check) => {
      expect(MODULE_DEFINITIONS[check.module]).toBeTruthy();
      expect(menuTargets.has(check.module)).toBe(true);
    });
  });
});
