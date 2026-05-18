export function createScenarioEvent({ action, beforeScore, afterScore }) {
  const delta = Number(afterScore || 0) - Number(beforeScore || 0);
  const signal = delta > 0 ? '+' : '';

  return {
    id: `${action.id}-${Date.now()}`,
    actionId: action.id,
    tipo: action.tipo || 'boa-pratica',
    titulo: action.label,
    descricao: action.resultado,
    impacto: action.impacto,
    scoreAntes: beforeScore,
    scoreDepois: afterScore,
    deltaScore: delta,
    resumo: `${action.label}: score ${beforeScore} -> ${afterScore} (${signal}${delta}).`,
    createdAt: new Date().toISOString(),
  };
}
