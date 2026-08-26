/**
 * Semente do cenário: traduz o que o Gerador de Cenários produziu para os
 * campos que os módulos operacionais realmente preenchem.
 *
 * Existe porque o cenário descreve a operação em linguagem de caso ("FOB
 * Santos", "marítima") enquanto a DUIMP, o LPCO e o controle de carga esperam
 * código e valor estruturado. Sem essa tradução, o cenário mostrava a
 * mercadoria na tela e a declaração nascia em branco.
 *
 * A semente é sempre um ponto de partida editável, nunca um valor imposto:
 * quem consome só usa o que estiver vazio no formulário.
 */

import { viasTransporte } from '../data/comexReferenceData';

/** Incotermos 2020, para extrair o termo de textos como "FOB Santos". */
const INCOTERMS = ['EXW', 'FCA', 'FAS', 'FOB', 'CFR', 'CIF', 'CPT', 'CIP', 'DAP', 'DPU', 'DDP'];

export function normalizarIncoterm(texto) {
  if (!texto) return null;
  const alvo = String(texto).toUpperCase();
  return INCOTERMS.find(termo => new RegExp(`\\b${termo}\\b`).test(alvo)) || null;
}

/** Local citado junto ao incoterm: "FOB Santos" → "Santos". */
export function extrairLocalIncoterm(texto) {
  const termo = normalizarIncoterm(texto);
  if (!termo) return null;
  const resto = String(texto).replace(new RegExp(termo, 'i'), '').trim();
  return resto || null;
}

const VIAS_POR_PALAVRA = [
  { padrao: /mar[íi]tim/i, code: '01' },
  { padrao: /a[ée]re/i, code: '04' },
  { padrao: /rodovi[áa]ri/i, code: '06' },
  { padrao: /ferrovi[áa]ri/i, code: '07' },
  { padrao: /lacustre/i, code: '08' },
  { padrao: /fluvial/i, code: '09' },
  { padrao: /cabotagem/i, code: '10' },
  { padrao: /meios pr[óo]prios/i, code: '11' },
  { padrao: /courier|postal/i, code: '13' },
  { padrao: /duto/i, code: '14' },
];

export function normalizarViaTransporte(texto) {
  if (!texto) return null;
  const encontrada = VIAS_POR_PALAVRA.find(via => via.padrao.test(String(texto)));
  if (!encontrada) return null;
  return viasTransporte.some(via => via.code === encontrada.code) ? encontrada.code : null;
}

/** NCM sem pontuação, para comparação e para os campos que esperam 8 dígitos. */
export function somenteDigitosNCM(ncm) {
  const digitos = String(ncm || '').replace(/\D/g, '');
  return digitos.length === 8 ? digitos : null;
}

/** NCM no formato de exibição 0000.00.00. */
export function formatarNCM(ncm) {
  const digitos = somenteDigitosNCM(ncm);
  if (!digitos) return null;
  return `${digitos.slice(0, 4)}.${digitos.slice(4, 6)}.${digitos.slice(6, 8)}`;
}

/**
 * Lê a operação ativa e devolve a semente normalizada, ou null quando a
 * operação não nasceu de um cenário.
 */
export function extrairSementeCenario(activeOperation) {
  const cenario = activeOperation?.documentos?.simulacaoCenario;
  if (!cenario) return null;

  const mercadoria = cenario.mercadoria || null;
  const comerciais = cenario.condicoesComerciais || null;
  const logistica = cenario.logistica || null;

  if (!mercadoria && !comerciais && !logistica) return null;

  const quantidade = Number(mercadoria?.quantidade);
  const valorUnitario = Number(mercadoria?.valorUnitario);

  return {
    scenarioId: cenario.scenarioId || null,
    titulo: cenario.titulo || null,
    tipo: cenario.tipo || null,

    ncm: somenteDigitosNCM(mercadoria?.ncm),
    ncmFormatado: formatarNCM(mercadoria?.ncm),
    descricao: mercadoria?.descricao || null,
    quantidade: Number.isFinite(quantidade) && quantidade > 0 ? quantidade : null,
    unidade: mercadoria?.unidade || null,
    valorUnitario: Number.isFinite(valorUnitario) && valorUnitario > 0 ? valorUnitario : null,
    valorTotal:
      Number.isFinite(quantidade) && Number.isFinite(valorUnitario) && quantidade > 0 && valorUnitario > 0
        ? Math.round(quantidade * valorUnitario * 100) / 100
        : null,
    moeda: mercadoria?.moeda || null,

    incoterm: normalizarIncoterm(comerciais?.incoterm),
    localIncoterm: extrairLocalIncoterm(comerciais?.incoterm),
    formaPagamento: comerciais?.formaPagamento || null,

    viaTransporte: normalizarViaTransporte(logistica?.viaTransporte),
    portoOrigem: logistica?.portoOrigem || null,
    portoDestino: logistica?.portoDestino || null,

    problemasPossiveis: Array.isArray(cenario.problemasPossiveis) ? cenario.problemasPossiveis : [],
  };
}

/** Item de declaração montado a partir da semente, quando não há invoice. */
export function montarItemDaSemente(semente) {
  if (!semente?.ncm) return null;

  return {
    id: `cenario-${semente.ncm}`,
    ncm: semente.ncmFormatado || semente.ncm,
    descricao: semente.descricao || '',
    quantidade: semente.quantidade ?? '',
    unidade: semente.unidade || '',
    valorVMLE: semente.valorTotal ?? '',
    valorFrete: '',
    valorSeguro: '',
    pesoLiq: '',
    origemCenario: true,
  };
}

export default {
  normalizarIncoterm,
  extrairLocalIncoterm,
  normalizarViaTransporte,
  somenteDigitosNCM,
  formatarNCM,
  extrairSementeCenario,
  montarItemDaSemente,
};
