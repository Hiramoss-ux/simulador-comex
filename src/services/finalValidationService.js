export const FINAL_VALIDATION_CHECKS = [
  {
    id: 'dashboard-orientacao',
    title: 'Dashboard orienta o aluno',
    module: 'dashboard',
    scope: 'UX',
    goal: 'Confirmar que o aluno entende onde está, qual operação está ativa e qual é o próximo passo.',
    acceptance: [
      'Dashboard abre limpo, sem mensagens internas de validação ou bastidor.',
      'Próximo passo e operação ativa ficam claros para um aluno novo.',
      'Não há erros no console ao recarregar o Dashboard.',
    ],
  },
  {
    id: 'trilha-aula-zero',
    title: 'Aula 0 e trilha guiada',
    module: 'treinamentoGuiado',
    scope: 'Currículo',
    goal: 'Abrir Aula 0, conferir progresso, rubrica, fontes e navegação da trilha 9 x 4.',
    acceptance: [
      'Aula 0 abre e orienta antes das aulas avançadas.',
      'Progresso, rubrica e fontes aparecem na trilha.',
      'Navegação entre aulas não perde estado salvo.',
    ],
  },
  {
    id: 'cenarios-offline',
    title: 'Cenários offline',
    module: 'cenarios',
    scope: 'Simulação',
    goal: 'Carregar um caso básico, intermediário e avançado sem IA e salvar na operação ativa.',
    acceptance: [
      'Biblioteca e campanhas offline aparecem sem depender de IA.',
      'Um cenário carrega com ações, eventos e scorecard.',
      'Resultado salvo fica vinculado à operação ativa.',
    ],
  },
  {
    id: 'duimp-bancada',
    title: 'DUIMP completa',
    module: 'duimp',
    scope: 'Importação',
    goal: 'Percorrer missão completa, prática guiada, erro, exigência fiscal e canal vermelho.',
    acceptance: [
      'As cinco abas da bancada abrem com conteúdo.',
      'Prática guiada e casos com erro dão feedback.',
      'Exigência fiscal/canal vermelho geram evidência ou relatório.',
    ],
  },
  {
    id: 'documentos-pdfs',
    title: 'Documentos e PDFs',
    module: 'proforma',
    scope: 'Documentos',
    goal: 'Gerar Proforma, PO, NF-e/DU-E ou LI/DUIMP e conferir pelo menos um PDF baixado.',
    acceptance: [
      'Pelo menos um documento principal salva na operação.',
      'Pelo menos um PDF baixa e abre no leitor local.',
      'Alertas de qualidade documental não mostram bloqueio crítico inesperado.',
    ],
  },
  {
    id: 'logistica-cambio',
    title: 'Logística, câmbio e financeiro',
    module: 'logistica',
    scope: 'Operação',
    goal: 'Conferir BL/AWB/CRT, contrato/fechamento de câmbio e impacto financeiro da operação.',
    acceptance: [
      'Logística mostra BL/AWB/CRT ou documento equivalente.',
      'Câmbio registra contrato, hedge ou fechamento.',
      'Financeiro reflete custos/valores da operação ativa.',
    ],
  },
  {
    id: 'responsivo-teclado',
    title: 'Responsivo e teclado',
    module: 'dashboard',
    scope: 'Acessibilidade',
    goal: 'Testar telas principais em viewport menor, foco de teclado, botões e textos sem sobreposição.',
    acceptance: [
      'Link de pular conteúdo recebe foco pelo teclado.',
      'Menu e botões principais são navegáveis com Tab.',
      'Dashboard e DUIMP não sobrepõem textos em viewport menor.',
    ],
  },
  {
    id: 'launchers-health',
    title: 'Launchers e saúde local',
    module: 'dashboard',
    scope: 'Uso diário',
    goal: 'Rodar VERIFICAR_SIMULADOR.bat, abrir com INICIAR_SIMULADOR.bat e encerrar com FECHAR_SIMULADOR.bat.',
    acceptance: [
      '`VERIFICAR_SIMULADOR.bat` termina com saúde OK.',
      '`INICIAR_SIMULADOR.bat` abre o app sem depender de IA.',
      '`FECHAR_SIMULADOR.bat` libera processos locais quando necessário.',
    ],
  },
];

export function calculateFinalValidationProgress(completedIds = [], checks = FINAL_VALIDATION_CHECKS) {
  const safeChecks = Array.isArray(checks) ? checks : [];
  const completed = new Set(Array.isArray(completedIds) ? completedIds : []);
  const items = safeChecks.map(check => ({
    ...check,
    done: completed.has(check.id),
  }));
  const doneCount = items.filter(item => item.done).length;
  const total = items.length;
  const percent = total > 0 ? Math.round((doneCount / total) * 100) : 0;

  return {
    total,
    doneCount,
    percent,
    pendingCount: total - doneCount,
    items,
    nextPending: items.find(item => !item.done) || null,
  };
}
