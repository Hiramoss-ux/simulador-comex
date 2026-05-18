const DEFAULT_INDICATORS = {
  compliance: 50,
  custo: 50,
  prazo: 50,
  risco: 50,
  documentacao: 50,
  margem: 50,
};

const POSITIVE_KEYS = ['compliance', 'custo', 'prazo', 'documentacao', 'margem'];

function clampScore(value) {
  return Math.max(0, Math.min(100, Math.round(Number(value) || 0)));
}

export function calculateScenarioScorecard(scenario) {
  const indicadores = {
    ...DEFAULT_INDICATORS,
    ...(scenario?.indicadores || {}),
  };

  const positiveAverage = POSITIVE_KEYS.reduce((acc, key) => acc + clampScore(indicadores[key]), 0) / POSITIVE_KEYS.length;
  const riskPenalty = clampScore(indicadores.risco) * 0.35;
  const score = clampScore(positiveAverage - riskPenalty + 20);

  let nivel = 'Controlado';
  if (score < 45) nivel = 'Critico';
  else if (score < 65) nivel = 'Atencao';
  else if (score >= 82) nivel = 'Forte';

  return {
    score,
    nivel,
    indicadores: Object.fromEntries(
      Object.entries(indicadores).map(([key, value]) => [key, clampScore(value)])
    ),
  };
}
