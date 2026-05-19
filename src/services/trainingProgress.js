import { getAulaZeroPracticeStatus } from './aulaZeroCourse';
import { readJsonStorage, STORAGE_EVENTS, STORAGE_KEYS, writeJsonStorage } from '../constants/storage';

export const AULA_ZERO_STEPS = [
  'O que é comércio exterior: importar, exportar e por que as empresas fazem isso.',
  'Quem participa: empresa brasileira, fornecedor/comprador, banco, transportador, despachante, Receita Federal e anuentes.',
  'Fluxo simples: produto, NCM, Incoterm, pagamento, documentos, transporte, aduana e entrega.',
  'Diferença entre estudar teoria e operar: cada aula precisa virar decisão, documento ou checklist.',
  'Como usar o app: trilha para aprender, cenários para simular, documentos para praticar e avaliação para receber feedback.',
];

export const AULA_ZERO_CHECKLIST = [
  {
    id: 'fluxo',
    label: 'Consigo explicar o fluxo básico de uma importação ou exportação.',
    detalhe: 'Produto -> negociação -> documentos -> transporte -> aduana -> câmbio/financeiro.',
  },
  {
    id: 'atores',
    label: 'Sei quem participa de uma operação COMEX.',
    detalhe: 'Empresa, contraparte, banco, transportador, despachante, Receita Federal e órgãos anuentes.',
  },
  {
    id: 'documentos',
    label: 'Entendi que documentos precisam conversar entre si.',
    detalhe: 'Proforma, PO, NF-e, LI/DUIMP/DU-E, Invoice, Packing List, BL/AWB e câmbio não podem se contradizer.',
  },
  {
    id: 'treino',
    label: 'Entendi como treinar no simulador.',
    detalhe: 'Aprender na trilha, gerar cenário, preencher documentos e submeter evidências para avaliação.',
  },
];

export const AULA_ZERO_QUIZ = [
  {
    id: 'ncm',
    pergunta: 'Para que serve a NCM no COMEX?',
    resposta: 'classificacao',
    opcoes: [
      { id: 'classificacao', texto: 'Classificar mercadorias e orientar tributos, controles e estatísticas.' },
      { id: 'pagamento', texto: 'Substituir contrato de câmbio e pagamento internacional.' },
      { id: 'transporte', texto: 'Escolher automaticamente o navio ou avião.' },
    ],
  },
  {
    id: 'incoterm',
    pergunta: 'O que o Incoterm define principalmente?',
    resposta: 'responsabilidades',
    opcoes: [
      { id: 'responsabilidades', texto: 'Responsabilidades, custos e riscos entre vendedor e comprador.' },
      { id: 'tributos', texto: 'A alíquota fixa de todos os tributos brasileiros.' },
      { id: 'moeda', texto: 'A moeda obrigatória da operação.' },
    ],
  },
  {
    id: 'duimp_due',
    pergunta: 'Qual par está correto?',
    resposta: 'declaracoes',
    opcoes: [
      { id: 'declaracoes', texto: 'DUIMP para importação e DU-E para exportação.' },
      { id: 'ambas_importacao', texto: 'DUIMP e DU-E são documentos exclusivos de importação.' },
      { id: 'ambas_exportacao', texto: 'DUIMP e DU-E são documentos exclusivos de exportação.' },
    ],
  },
  {
    id: 'treino',
    pergunta: 'Qual é a lógica de estudo do simulador?',
    resposta: 'evidencia',
    opcoes: [
      { id: 'evidencia', texto: 'Aprender, praticar em cenário, gerar evidência e receber feedback.' },
      { id: 'decorar', texto: 'Decorar siglas sem operação simulada.' },
      { id: 'pular', texto: 'Pular documentos e ir direto para certificado.' },
    ],
  },
];

export const AULA_ZERO_MIN_QUIZ_SCORE = 3;
export const AULA_ZERO_MIN_REFLEXAO_CHARS = 40;

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

export function normalizeProgress(parsed = {}) {
  const source = isPlainObject(parsed) ? parsed : {};

  return {
    completed: isPlainObject(source.completed) ? source.completed : {},
    profile: typeof source.profile === 'string' ? source.profile : '',
    gateMode: source.gateMode === 'sequencial' ? 'sequencial' : 'livre',
    aulaZeroDone: Boolean(source.aulaZeroDone),
    aulaZeroChecklist: isPlainObject(source.aulaZeroChecklist) ? source.aulaZeroChecklist : {},
    aulaZeroQuiz: isPlainObject(source.aulaZeroQuiz) ? source.aulaZeroQuiz : {},
    aulaZeroPraticas: isPlainObject(source.aulaZeroPraticas) ? source.aulaZeroPraticas : {},
    aulaZeroReflexao: typeof source.aulaZeroReflexao === 'string' ? source.aulaZeroReflexao : '',
    lessonPractices: isPlainObject(source.lessonPractices) ? source.lessonPractices : {},
  };
}

export function loadTrainingProgress() {
  return normalizeProgress(readJsonStorage(STORAGE_KEYS.TREINAMENTO_GUIADO, null));
}

export function saveTrainingProgress(progress) {
  const next = normalizeProgress(progress);
  writeJsonStorage(STORAGE_KEYS.TREINAMENTO_GUIADO, next, STORAGE_EVENTS.TRAINING_PROGRESS);
  return next;
}

export function getAulaZeroStatus(progressInput = {}) {
  const progress = normalizeProgress(progressInput);
  const checklistCount = AULA_ZERO_CHECKLIST.filter(item => progress.aulaZeroChecklist[item.id]).length;
  const quizScore = AULA_ZERO_QUIZ.filter(question => progress.aulaZeroQuiz[question.id] === question.resposta).length;
  const reflexaoTexto = progress.aulaZeroReflexao || '';
  const reflexaoLength = reflexaoTexto.trim().length;
  const checklistDone = checklistCount === AULA_ZERO_CHECKLIST.length;
  const quizDone = quizScore >= AULA_ZERO_MIN_QUIZ_SCORE;
  const reflexaoDone = reflexaoLength >= AULA_ZERO_MIN_REFLEXAO_CHARS;
  const praticas = getAulaZeroPracticeStatus(progress);

  return {
    done: progress.aulaZeroDone,
    required: !progress.profile || progress.profile === 'iniciante',
    checklistCount,
    checklistTotal: AULA_ZERO_CHECKLIST.length,
    checklistDone,
    quizScore,
    quizTotal: AULA_ZERO_QUIZ.length,
    quizDone,
    reflexaoTexto,
    reflexaoLength,
    reflexaoDone,
    praticas,
    praticaDone: praticas.done,
    canComplete: checklistDone && quizDone && reflexaoDone && praticas.done,
  };
}
