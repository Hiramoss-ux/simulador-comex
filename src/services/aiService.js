// ============================================================
// SIMULADOR COMEX — SERVIÇO DE IA (OLLAMA)
// Comunicação com modelo local via API REST
// ============================================================

import { OLLAMA_URL, AI_MODEL, AI_MODEL_FALLBACKS, PERSONAS } from '../data/aiPrompts';
import { buildFiscalFindings } from '../utils/fiscalAnalysis';

let cachedModel = null;
let proxyAvailable = null;

const LOCAL_OLLAMA_TAGS_URL = 'http://localhost:11434/api/tags';
const PROXY_OLLAMA_TAGS_URL = '/api/ollama/tags';
const PROXY_OLLAMA_CHAT_URL = '/api/ollama/chat';

function isLocalBrowser() {
  if (typeof window === 'undefined') return true;
  return ['localhost', '127.0.0.1', '::1'].includes(window.location.hostname);
}

async function fetchOllama(url, options = {}) {
  if (!isLocalBrowser() && proxyAvailable !== false) {
    try {
      const proxyUrl = url === OLLAMA_URL ? PROXY_OLLAMA_CHAT_URL : PROXY_OLLAMA_TAGS_URL;
      const response = await fetch(proxyUrl, options);
      if (response.ok || response.status !== 404) {
        proxyAvailable = true;
        return response;
      }
    } catch {
      proxyAvailable = false;
    }
  }

  return fetch(url, options);
}

// Verificar se o Ollama está rodando
export async function checkOllamaStatus() {
  try {
    const res = await fetchOllama(LOCAL_OLLAMA_TAGS_URL, { signal: AbortSignal.timeout(10000) });
    if (!res.ok) return { online: false, models: [] };
    const data = await res.json();
    return {
      online: true,
      models: (data.models || []).map(m => m.name),
    };
  } catch {
    return { online: false, models: [] };
  }
}

async function resolveOllamaModel() {
  if (cachedModel) return cachedModel;

  const status = await checkOllamaStatus();
  if (!status.online || !status.models.length) {
    return AI_MODEL;
  }

  const installed = new Set(status.models);
  const candidates = [AI_MODEL, ...(AI_MODEL_FALLBACKS || [])];
  const selected = candidates.find(model => installed.has(model)) || status.models[0] || AI_MODEL;
  cachedModel = selected;
  return selected;
}

// Enviar mensagem para o Ollama
export async function chatWithAI(personaKey, messages, operationContext = '') {
  const persona = PERSONAS[personaKey];
  if (!persona) throw new Error('Persona não encontrada: ' + personaKey);

  let systemContent = persona.prompt;
  if (operationContext) {
    systemContent += '\n\n--- CONTEXTO DA OPERAÇÃO ATUAL ---\n' + operationContext;
  }
  systemContent += '\n\n--- ACOES DISPONIVEIS NO SIMULADOR ---\n' +
    '- Se o usuario pedir para elaborar, emitir, preencher ou gerar NF/NF-e/Nota Fiscal, oriente a usar a acao clicavel "Abrir modulo NF-e".\n' +
    '- O modulo interno correspondente e notaFiscal e usa os dados da operacao ativa para pre-preenchimento.\n';

  if (personaKey === 'fiscal') {
    systemContent += '\n--- ORIENTACAO PARA EXIGENCIA FISCAL ---\n' +
      '- Ao gerar exigencia fiscal, use o contexto da operacao atual e os achados fiscais listados.\n' +
      '- Estruture como INTIMACAO / EXIGENCIA, com itens numerados, documentos solicitados, prazo simulado e risco apurado.\n' +
      '- Nao invente artigo legal especifico; quando necessario, cite apenas "legislacao aduaneira vigente" ou "Regulamento Aduaneiro" de forma generica.\n' +
      '- Deixe claro que a exigencia foi criada para pratica operacional no Simulador COMEX.\n';
  }

  const model = await resolveOllamaModel();

  const body = {
    model,
    messages: [
      { role: 'system', content: systemContent },
      ...messages,
    ],
    stream: false,
    keep_alive: '24h',
    options: {
      temperature: 0.7,
      num_predict: 2048,
    }
  };

  try {
    const res = await fetchOllama(OLLAMA_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(120_000), // 2 min — large models (27b+) may be slow
    });

    if (!res.ok) {
      const errorText = await res.text();
      throw new Error('Erro do Ollama: ' + res.status + ' - ' + errorText);
    }

    const data = await res.json();
    return {
      success: true,
      message: data.message?.content || 'Sem resposta do modelo.',
      model: data.model || model,
      totalDuration: data.total_duration,
    };
  } catch (err) {
    const isNetworkError = err.name === 'TypeError' || err.name === 'AbortError' ||
      (err.message && (err.message.includes('fetch') || err.message.includes('network') || err.message.includes('Failed to fetch')));
    if (isNetworkError) {
      return {
        success: false,
        message: '⚠️ **IA local indisponível.** O simulador continua funcionando com recursos próprios. Para usar respostas generativas, ative a IA local configurada nesta máquina e tente novamente.',
        error: 'OFFLINE',
      };
    }
    return {
      success: false,
      message: '❌ Erro ao comunicar com a IA: ' + err.message,
      error: err.message,
    };
  }
}

export function buildOperationContext(operation, currentModuleLabel = '') {
  if (!operation) {
    return currentModuleLabel
      ? `MÓDULO ATUAL: ${currentModuleLabel}\nNenhuma operação ativa selecionada.`
      : 'Nenhuma operação ativa selecionada.';
  }

  const documents = Object.entries(operation.documentos || {})
    .filter(([, value]) => Array.isArray(value) ? value.length > 0 : Boolean(value))
    .map(([key, value]) => Array.isArray(value) ? `${key} (${value.length})` : key);

  const lines = [
    `MÓDULO ATUAL: ${currentModuleLabel || 'Não informado'}`,
    `OPERAÇÃO ATIVA: ${operation.id}`,
    `NOME: ${operation.nome || 'Sem nome'}`,
    `TIPO: ${operation.tipo || 'Não informado'}`,
    `STATUS: ${operation.status || 'Não informado'}`,
    '',
    'EMPRESAS ENVOLVIDAS:',
    `- BRASIL: ${operation.empresaBR?.razaoSocial || 'Não definida'} | CNPJ: ${operation.empresaBR?.cnpj || 'n/d'}`,
    `- EXTERIOR: ${operation.empresaExterior?.nome || 'Não definida'} | País: ${operation.empresaExterior?.pais || 'n/d'}`,
    '',
    'DOCUMENTOS JÁ GERADOS:',
    documents.length > 0 ? `- ${documents.join(', ')}` : '- Nenhum documento salvo ainda.',
    '',
    'FINANCEIRO:',
    `- Valor FOB: ${operation.financeiro?.valorFOB || 0}`,
    `- Valor CIF: ${operation.financeiro?.valorCIF || 0}`,
    `- Frete: ${operation.financeiro?.frete || 0}`,
    `- Seguro: ${operation.financeiro?.seguro || 0}`,
    `- Tributos: ${operation.financeiro?.tributos || 0}`,
    `- Custo Total: ${operation.financeiro?.custoTotal || 0}`,
  ];

  if (Array.isArray(operation.eventos) && operation.eventos.length > 0) {
    lines.push('', 'EVENTOS RECENTES:');
    operation.eventos.slice(0, 5).forEach(evento => {
      lines.push(`- ${evento.data || ''} | ${evento.tipo || 'SISTEMA'} | ${evento.descricao || ''}`);
    });
  }

  const fiscalFindings = buildFiscalFindings(operation);
  if (fiscalFindings.length > 0) {
    lines.push('', 'ACHADOS FISCAIS SIMULADOS:');
    fiscalFindings.slice(0, 6).forEach((finding, index) => {
      lines.push(`${index + 1}. [${finding.severity}] ${finding.title}`);
      lines.push(`   Detalhe: ${finding.detail}`);
      lines.push(`   Exigencia sugerida: ${finding.requirement}`);
      lines.push(`   Modulo relacionado: ${finding.module}`);
    });
  }

  return lines.join('\n');
}

// Gerar contexto a partir dos dados de uma DU-E
export function buildDUEContext(formData) {
  if (!formData) return '';
  const lines = [
    'TIPO: DU-E (Declaração Única de Exportação)',
    'CNPJ Exportador: ' + (formData.cnpjExportador || 'não informado'),
    'Razão Social: ' + (formData.razaoSocial || 'não informada'),
    'País de Destino: ' + (formData.paisDestino || 'não informado'),
    'Incoterm: ' + (formData.incoterm || 'não informado'),
    'Moeda: ' + (formData.moeda || 'não informada'),
    'URF de Despacho: ' + (formData.urDespacho || 'não informada'),
    'Enquadramento: ' + (formData.enquadramento || 'não informado'),
    'CFOP: ' + (formData.cfop || 'não informado'),
    'Chave NF-e: ' + (formData.chaveNFe || 'não informada'),
  ];
  if (formData.itens && formData.itens.length > 0) {
    lines.push('', 'ITENS DA DECLARAÇÃO:');
    formData.itens.forEach((item, i) => {
      lines.push(
        '  Item ' + (i + 1) + ': NCM ' + item.ncm + ' | ' + item.descricao +
        ' | Qtd: ' + item.quantidade + ' ' + item.unidade +
        ' | Peso: ' + item.pesoLiq + ' KG' +
        ' | FOB: ' + item.valorFOB
      );
    });
  } else {
    lines.push('', 'ITENS: Nenhum item adicionado ainda.');
  }
  return lines.join('\n');
}

// Gerar contexto a partir dos dados de uma DUIMP
export function buildDUIMPContext(formData) {
  if (!formData) return '';
  const lines = [
    'TIPO: DUIMP (Declaração Única de Importação)',
    'CNPJ Importador: ' + (formData.cnpjImportador || 'não informado'),
    'Razão Social: ' + (formData.razaoSocial || 'não informada'),
    'País de Origem/Procedência: ' + (formData.paisOrigem || 'não informado'),
    'Incoterm: ' + (formData.incoterm || 'não informado'),
    'Moeda: ' + (formData.moeda || 'não informada'),
    'Via de Transporte: ' + (formData.viaTransporte || 'não informada'),
    'URF de Entrada: ' + (formData.urfEntrada || 'não informada'),
  ];
  if (formData.itens && formData.itens.length > 0) {
    lines.push('', 'ITENS DA DECLARAÇÃO:');
    formData.itens.forEach((item, i) => {
      lines.push(
        '  Item ' + (i + 1) + ': NCM ' + item.ncm + ' | ' + item.descricao +
        ' | Qtd: ' + item.quantidade + ' ' + item.unidade +
        ' | Valor: ' + item.valorAduaneiro
      );
    });
  }
  return lines.join('\n');
}
