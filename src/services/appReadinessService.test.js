import { describe, expect, it } from 'vitest';
import { APP_READINESS_AREAS, calculateAppReadiness } from './appReadinessService';

describe('appReadinessService', () => {
  it('calculates the weighted readiness for the current app roadmap', () => {
    const readiness = calculateAppReadiness();

    expect(readiness.score).toBe(92);
    expect(readiness.status).toBe('quase-pronto');
    expect(readiness.totalAreas).toBe(APP_READINESS_AREAS.length);
    expect(readiness.strongCount).toBe(8);
    expect(readiness.pendingCount).toBe(0);
  });

  it('prioritizes lower scoring pending areas first', () => {
    const readiness = calculateAppReadiness([
      { id: 'a', score: 95, weight: 1 },
      { id: 'b', score: 70, weight: 1 },
      { id: 'c', score: 80, weight: 10 },
    ]);

    expect(readiness.score).toBe(80);
    expect(readiness.topPending.map(area => area.id)).toEqual(['b', 'c']);
  });

  it('handles empty or invalid inputs safely', () => {
    expect(calculateAppReadiness([]).score).toBe(0);
    expect(calculateAppReadiness(null).areas).toEqual([]);
  });
});
