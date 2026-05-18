export const MODULE_DEFINITIONS = {
  dashboard: { label: 'Visão Geral' },
  empresas: { label: 'Simulador de Empresas' },
  cenarios: { label: 'Gerador de Cenários' },
  timeline: { label: 'Timeline da Operação' },
  proforma: { label: 'Proforma Invoice' },
  purchaseOrder: { label: 'Purchase Order' },
  cartaCredito: { label: 'Carta de Crédito (L/C)' },
  notaFiscal: { label: 'Nota Fiscal NF-e' },
  certificadoOrigem: { label: 'Certificado de Origem' },
  due: { label: 'DU-E — Exportação', parent: 'exportacao' },
  duimp: { label: 'DUIMP — Importação', parent: 'importacao' },
  di: { label: 'DI Legacy', parent: 'importacao' },
  li: { label: 'Licença de Importação (LI)', parent: 'importacao' },
  lpco: { label: 'Tratamento Admin. (LPCO)' },
  regimesCompliance: { label: 'Regimes e Compliance' },
  exigenciasFiscais: { label: 'Exigências Fiscais' },
  logistica: { label: 'Logística Internacional' },
  cambio: { label: 'Câmbio e Contratos' },
  financeiro: { label: 'Financeiro / Pagamentos' },
  catalogo: { label: 'Catálogo de Produtos' },
  ncm: { label: 'Classificação Fiscal (NCM)' },
  custos: { label: 'Simulador de Custos' },
  incoterms: { label: 'Incoterms 2020' },
  estudosCaso: { label: 'Estudos de Caso' },
  linhaTempoLegislativa: { label: 'Linha do Tempo Legislativa' },
  omcRegulacao: { label: 'OMC e Regulação' },
  marketingInternacional: { label: 'Marketing Internacional' },
  negociacaoInternacional: { label: 'Negociação Internacional' },
  direitoInternacional: { label: 'Direito e Contratos' },
  dossiesOperacionais: { label: 'Dossiês Operacionais' },
  treinamentoGuiado: { label: 'Modo Treinamento Guiado' },
  glossario: { label: 'Glossário COMEX' },
  quiz: { label: 'Quiz por Tema' },
};

export const MENU_STRUCTURE = [
  { key: 'dashboard', type: 'item' },
  {
    key: 'aprender',
    type: 'group',
    label: 'Aprender',
    icon: 'BookOpen',
    children: [
      { key: 'treinamentoGuiado' },
      { key: 'glossario' },
      { key: 'estudosCaso' },
      { key: 'quiz' },
      { key: 'linhaTempoLegislativa' },
    ],
  },
  {
    key: 'simular',
    type: 'group',
    label: 'Simular Operação',
    icon: 'Dices',
    children: [
      { key: 'cenarios' },
      { key: 'timeline' },
      { key: 'empresas' },
    ],
  },
  {
    key: 'documentos',
    type: 'group',
    label: 'Praticar Documentos',
    icon: 'FileText',
    children: [
      { key: 'proforma' },
      { key: 'purchaseOrder' },
      { key: 'cartaCredito' },
      { key: 'notaFiscal' },
      { key: 'certificadoOrigem' },
      { key: 'due' },
      { key: 'duimp' },
      { key: 'li' },
      { key: 'di' },
      { key: 'lpco' },
    ],
  },
  {
    key: 'bancada',
    type: 'group',
    label: 'Bancada Operacional',
    icon: 'Calculator',
    children: [
      { key: 'ncm' },
      { key: 'custos' },
      { key: 'logistica' },
      { key: 'cambio' },
      { key: 'financeiro' },
      { key: 'catalogo' },
    ],
  },
  {
    key: 'avancado',
    type: 'group',
    label: 'Avançado',
    icon: 'ShieldAlert',
    children: [
      { key: 'regimesCompliance' },
      { key: 'exigenciasFiscais' },
      { key: 'incoterms' },
      { key: 'omcRegulacao' },
      { key: 'marketingInternacional' },
      { key: 'negociacaoInternacional' },
      { key: 'direitoInternacional' },
      { key: 'dossiesOperacionais' },
    ],
  },
];

export function flattenMenuItems(menu = MENU_STRUCTURE) {
  return menu.flatMap(item => (item.type === 'group' ? item.children.map(child => child.key) : [item.key]));
}

export function getMissingMenuTargets(menu = MENU_STRUCTURE, modules = MODULE_DEFINITIONS) {
  return flattenMenuItems(menu).filter(key => !modules[key]);
}
