// ============================================================
// SIMULADOR COMEX — SERVIÇO DE AVALIAÇÃO PEDAGÓGICA (IA + RUBRICA)
// Avalia entregas do Modo Treinamento Guiado contra rubrica.
// Online: chama persona "avaliador" (Ollama) e exige JSON estrito.
// Offline: aplica heurística determinística de apoio quando a IA local não responde.
// ============================================================

import { chatWithAI, buildOperationContext } from './aiService';
import { resolveOperacao } from './operationRepository';
import { TRILHA_TREINAMENTO } from '../data/treinamentoGuiado';
import { readJsonStorage, removeStorage, STORAGE_EVENTS, STORAGE_KEYS, writeJsonStorage } from '../constants/storage';

export const AVALIACOES_STORAGE_KEY = STORAGE_KEYS.AVALIACOES;

export function findAula(aulaId) {
  for (const stage of TRILHA_TREINAMENTO) {
    const aula = stage.aulas.find(a => a.id === aulaId);
    if (aula) return { ...aula, stageId: stage.id, stageTitle: stage.titulo };
  }
  return null;
}

function safeParseJSON(raw) {
  try { return JSON.parse(raw); } catch { return null; }
}

function loadAvaliacoes() {
  const parsed = readJsonStorage(STORAGE_KEYS.AVALIACOES, {});
  return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
}

function saveAvaliacoes(state) {
  writeJsonStorage(STORAGE_KEYS.AVALIACOES, state, STORAGE_EVENTS.EVALUATIONS);
    // localStorage cheio ou indisponível — falha silenciosa por desenho
  }
export function listAvaliacoes() {
  return loadAvaliacoes();
}

export function getAvaliacaoAula(aulaId) {
  const all = loadAvaliacoes();
  return all[aulaId] || { tentativas: [], melhorNota: null, status: 'nao-iniciada' };
}

export function resetAvaliacoes() {
  removeStorage(STORAGE_KEYS.AVALIACOES);
}

function clamp(n, lo, hi) {
  const num = Number(n);
  if (!Number.isFinite(num)) return lo;
  return Math.max(lo, Math.min(hi, num));
}

function deriveStatus(prevStatus, nota, aprovado) {
  if (aprovado) return 'aprovada';
  if (typeof nota === 'number') return prevStatus === 'aprovada' ? 'aprovada' : 'avaliada';
  return prevStatus || 'em-pratica';
}

function persistAttempt(aulaId, attempt) {
  const all = loadAvaliacoes();
  const current = all[aulaId] || { tentativas: [], melhorNota: null, status: 'nao-iniciada' };
  const novaNota = attempt?.resultado?.notaGeral;
  const novaAprovacao = Boolean(attempt?.resultado?.aprovado);
  const melhor = typeof current.melhorNota === 'number' ? current.melhorNota : null;
  const melhorNota = typeof novaNota === 'number'
    ? (melhor === null ? novaNota : Math.max(melhor, novaNota))
    : melhor;
  const next = {
    tentativas: [attempt, ...(current.tentativas || [])].slice(0, 20),
    melhorNota,
    status: deriveStatus(current.status, novaNota, novaAprovacao),
  };
  all[aulaId] = next;
  saveAvaliacoes(all);
  return next;
}

function extractJSON(text) {
  if (!text || typeof text !== 'string') return null;
  // Tenta direto.
  const direto = safeParseJSON(text);
  if (direto && typeof direto === 'object') return direto;
  // Recorta primeiro objeto balanceado.
  const start = text.indexOf('{');
  if (start < 0) return null;
  let depth = 0;
  for (let i = start; i < text.length; i++) {
    const ch = text[i];
    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) {
        const slice = text.slice(start, i + 1);
        const parsed = safeParseJSON(slice);
        if (parsed && typeof parsed === 'object') return parsed;
        break;
      }
    }
  }
  return null;
}

function normalizeResultado(raw, rubrica) {
  if (!raw || typeof raw !== 'object') return null;
  const criteriosResp = Array.isArray(raw.criterios) ? raw.criterios : [];
  const criteriosRubrica = Array.isArray(rubrica?.criterios) ? rubrica.criterios : [];
  const criterios = criteriosRubrica.map(crit => {
    const match = criteriosResp.find(c => c?.id === crit.id);
    const gaps = Array.isArray(match?.gaps)
      ? match.gaps.map(g => String(g || '').slice(0, 240)).filter(Boolean).slice(0, 6)
      : [];
    return {
      id: crit.id,
      nome: crit.nome,
      peso: Number(crit.peso) || 0,
      nota: clamp(match?.nota, 0, 10),
      comentario: String(match?.comentario || '').slice(0, 800),
      evidenciaCitada: String(match?.evidenciaCitada || '').slice(0, 800),
      gaps,
    };
  });
  const totalPeso = criterios.reduce((acc, c) => acc + c.peso, 0);
  let notaGeral = totalPeso > 0
    ? criterios.reduce((acc, c) => acc + c.nota * c.peso, 0) / totalPeso
    : clamp(raw.notaGeral, 0, 10);
  notaGeral = Math.round(notaGeral * 10) / 10;
  const notaMin = Number(rubrica?.notaMinima) || 7;
  const aprovado = typeof raw.aprovado === 'boolean' ? raw.aprovado && notaGeral >= notaMin : notaGeral >= notaMin;
  const proximosPassos = Array.isArray(raw.proximosPassos)
    ? raw.proximosPassos.map(p => String(p || '').slice(0, 240)).filter(Boolean).slice(0, 6)
    : [];
  return {
    notaGeral,
    aprovado,
    criterios,
    feedbackGeral: String(raw.feedbackGeral || '').slice(0, 1500),
    proximosPassos,
  };
}

function buildHeuristicaOffline(aula, evidenciaUsuario, operacao) {
  const rubrica = aula.rubrica;
  if (!rubrica) return null;
  const texto = String(evidenciaUsuario || '').toLowerCase();
  const documentos = (operacao && operacao.documentos) || {};

  const criterios = (rubrica.criterios || []).map(crit => {
    const fontes = Array.isArray(crit.fontesAutomaticas) ? crit.fontesAutomaticas : [];
    let nota = 5;
    const gaps = [];
    let evidenciaCitada = '';

    const tokens = String(crit.evidenciaEsperada || crit.descricao || '')
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter(t => t.length > 4);
    const hits = tokens.filter(t => texto.includes(t)).length;
    if (texto.length >= 80) nota += 1;
    if (hits >= 3) nota += 1;
    if (hits >= 6) nota += 1;
    if (texto.length < 30) {
      nota -= 2;
      gaps.push('Entrega muito curta para evidenciar o criterio.');
    }

    fontes.forEach(fonte => {
      const path = String(fonte).replace(/^operacaoAtiva\.documentos\./, '');
      const doc = documentos[path];
      const presente = Array.isArray(doc) ? doc.length > 0 : Boolean(doc);
      if (presente) {
        nota += 2;
        evidenciaCitada = `Documento ${path} presente na operacao ativa.`;
      } else {
        gaps.push(`Documento ${path} ausente na operacao ativa; sem penalidade automatica na avaliacao de apoio.`);
      }
    });

    return {
      id: crit.id,
      nome: crit.nome,
      peso: Number(crit.peso) || 0,
      nota: clamp(nota, 0, 10),
      comentario: 'Avaliacao de apoio do simulador. Ative a IA local para receber feedback completo.',
      evidenciaCitada: evidenciaCitada || (texto ? texto.slice(0, 200) : 'Sem evidência apresentada'),
      gaps,
    };
  });

  const totalPeso = criterios.reduce((acc, c) => acc + c.peso, 0);
  const notaGeral = totalPeso > 0
    ? Math.round(criterios.reduce((acc, c) => acc + c.nota * c.peso, 0) / totalPeso * 10) / 10
    : 5;

  return {
    notaGeral,
    aprovado: notaGeral >= (Number(rubrica.notaMinima) || 7),
    criterios,
    feedbackGeral: 'Avaliação de apoio gerada pelo simulador. Use como auto-checagem rápida e resubmeta com a IA local ativa para feedback completo.',
    proximosPassos: ['Ative a IA local e resubmeta para receber uma avaliação completa.'],
  };
}

function buildEvaluationMessages(aula, evidenciaUsuario, operacao) {
  const opContext = operacao
    ? buildOperationContext(operacao, 'Modo Treinamento Guiado')
    : 'Sem operação ativa selecionada.';
  const rubricaTexto = JSON.stringify(aula.rubrica, null, 2);
  const conteudo = [
    'Avalie a entrega do aluno para a aula a seguir e responda APENAS com JSON válido.',
    '',
    'AULA:',
    `- id: ${aula.id}`,
    `- titulo: ${aula.titulo}`,
    `- objetivos: ${JSON.stringify(aula.objetivos || [])}`,
    `- evidenciaEsperada: ${aula.evidencia || ''}`,
    '',
    'RUBRICA (use os ids dos critérios na sua resposta):',
    rubricaTexto,
    '',
    'OPERAÇÃO ATIVA (snapshot — use como evidência automatizada):',
    opContext,
    '',
    'ENTREGA / JUSTIFICATIVA DO ALUNO:',
    '"""',
    String(evidenciaUsuario || '(o aluno não escreveu nada)'),
    '"""',
    '',
    'LEMBRE: responda APENAS com o JSON definido na sua persona, com um item em "criterios" para cada id da rubrica. Cite trecho real da entrega ou campo da operação no campo evidenciaCitada. Se algo não foi evidenciado, registre em "gaps". Não invente dados.',
  ].join('\n');
  return [{ role: 'user', content: conteudo }];
}

export async function avaliarAula({ aulaId, evidenciaUsuario, operacaoId, operacao, operacoes, operacaoAtiva }) {
  const aula = findAula(aulaId);
  if (!aula) throw new Error('Aula não encontrada: ' + aulaId);
  if (!aula.rubrica) throw new Error('Aula sem rubrica configurada: ' + aulaId);

  const operacaoResolvida = resolveOperacao({ operacao, operacaoId, operacoes, operacaoAtiva });

  const messages = buildEvaluationMessages(aula, evidenciaUsuario, operacaoResolvida);
  let response;
  try {
    response = await chatWithAI('avaliador', messages);
  } catch (err) {
    response = { success: false, message: 'Falha ao consultar a IA: ' + (err?.message || 'erro desconhecido') };
  }

  let resultado = null;
  let offline = false;
  let modeloIA = null;
  const avisos = [];

  if (response && response.success) {
    const parsed = extractJSON(response.message || '');
    resultado = normalizeResultado(parsed, aula.rubrica);
    modeloIA = response.model || null;
    if (!resultado || !resultado.criterios?.length) {
      avisos.push('A IA respondeu mas o JSON não pôde ser interpretado. Resultado heurístico aplicado.');
      resultado = buildHeuristicaOffline(aula, evidenciaUsuario, operacaoResolvida);
      offline = true;
    }
  } else {
    avisos.push((response && response.message) || 'Falha ao consultar a IA.');
    resultado = buildHeuristicaOffline(aula, evidenciaUsuario, operacaoResolvida);
    offline = true;
  }

  const attempt = {
    ts: new Date().toISOString(),
    operacaoId: operacaoResolvida?.id || null,
    operacaoNome: operacaoResolvida?.nome || null,
    evidenciaUsuario: String(evidenciaUsuario || '').slice(0, 4000),
    resultado,
    offline,
    modeloIA,
    avisos,
  };

  const estado = persistAttempt(aulaId, attempt);
  return { attempt, estado };
}

export const __testing = {
  buildHeuristicaOffline,
  deriveStatus,
  extractJSON,
  normalizeResultado,
  persistAttempt,
};
