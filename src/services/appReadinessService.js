export const APP_READINESS_AREAS = [
  {
    id: 'curriculo',
    label: 'Trilha curricular',
    score: 95,
    weight: 18,
    status: 'forte',
    summary: 'Grade 9 x 4, Aula 0, progresso, certificado e auditoria de tentativas.',
    next: 'Fazer smoke visual final da jornada do aluno novo.',
  },
  {
    id: 'modulos',
    label: 'Módulos operacionais',
    score: 90,
    weight: 16,
    status: 'forte',
    summary: 'Importação, exportação, logística, câmbio, empresas, custos, NCM, compliance e dossiês.',
    next: 'Revisar cliques e responsividade dos fluxos mais usados.',
  },
  {
    id: 'duimp',
    label: 'DUIMP e importação',
    score: 92,
    weight: 14,
    status: 'forte',
    summary: 'Bancada intensiva, missão completa, exigência fiscal, canal vermelho e PDFs.',
    next: 'Finalizar teste manual ponta a ponta em viewport desktop e menor.',
  },
  {
    id: 'documentos',
    label: 'Documentos e PDFs',
    score: 90,
    weight: 14,
    status: 'forte',
    summary: 'Principais documentos, internacionalização, negociação e matriz jurídica exportam PDFs e persistem evidências.',
    next: 'Conferir downloads no navegador e padronizar acabamento visual dos PDFs menores.',
  },
  {
    id: 'offline',
    label: 'Robustez sem IA',
    score: 90,
    weight: 12,
    status: 'forte',
    summary: '12 cenários, campanhas com progresso persistente, playbooks, scorecard, eventos e auditoria sem IA.',
    next: 'Adicionar mais consequências encadeadas por decisão e cenários de crise por setor.',
  },
  {
    id: 'qualidade',
    label: 'Qualidade técnica',
    score: 92,
    weight: 10,
    status: 'forte',
    summary: 'Health verde, doctor local, smoke HTTP, auditoria final, 118 testes e contratos cobrindo serviços críticos.',
    next: 'Adicionar smoke automatizado de tela quando o browser estiver estável.',
  },
  {
    id: 'ux',
    label: 'UX e acessibilidade',
    score: 90,
    weight: 8,
    status: 'forte',
    summary: 'Menu, orientação, Dashboard, checklist auditável, link de pular conteúdo, foco, regiões ARIA, progressbars e responsividade global.',
    next: 'Executar smoke visual final em desktop/mobile e ajustar casos pontuais encontrados.',
  },
  {
    id: 'local',
    label: 'Uso local diário',
    score: 92,
    weight: 8,
    status: 'forte',
    summary: 'Launchers, doctor local, smoke HTTP, auditoria da checklist, fallback offline e seleção de modelo Ollama.',
    next: 'Validar o BAT de abertura em sessão limpa do Windows e registrar smoke visual final.',
  },
];

export function calculateAppReadiness(areas = APP_READINESS_AREAS) {
  const safeAreas = Array.isArray(areas) ? areas : [];
  const totalWeight = safeAreas.reduce((sum, area) => sum + (Number(area.weight) || 0), 0);
  const weightedScore = safeAreas.reduce((sum, area) => {
    return sum + ((Number(area.score) || 0) * (Number(area.weight) || 0));
  }, 0);
  const score = totalWeight > 0 ? Math.round(weightedScore / totalWeight) : 0;
  const pending = safeAreas
    .filter(area => (Number(area.score) || 0) < 90)
    .sort((a, b) => (a.score - b.score) || b.weight - a.weight);
  const strong = safeAreas.filter(area => (Number(area.score) || 0) >= 90);

  return {
    score,
    status: score >= 90 ? 'quase-pronto' : score >= 80 ? 'muito-avancado' : 'em-construcao',
    totalAreas: safeAreas.length,
    strongCount: strong.length,
    pendingCount: pending.length,
    areas: safeAreas,
    topPending: pending.slice(0, 4),
  };
}
