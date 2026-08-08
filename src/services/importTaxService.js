/**
 * Motor de tributos de importacao.
 *
 * Extraido de CustoSimulador para virar regra testavel e reutilizavel. A motivacao
 * veio de conferir o calculo do app contra uma DUIMP real desembaracada: produtos
 * dos capitulos 7 e 8 da TIPI (hortifruti, frutas secas, castanhas) entram com
 * PIS/COFINS reduzidos e o calculo cheio superestimava o tributo em ~10x.
 */

export const TAXA_SISCOMEX_PADRAO = 154.23;

/**
 * Regimes de PIS/COFINS-Importacao suportados.
 *
 * `reducao-hortifruti`: Lei 10.865/04, art. 8o, par. 12, inciso X — produtos
 * horticolas e frutas dos capitulos 7 e 8 da TIPI, e ovos da posicao 0407.
 */
export const REGIMES_PIS_COFINS = {
  integral: {
    id: 'integral',
    rotulo: 'Recolhimento integral',
    pis: 2.1,
    cofins: 9.65,
    fundamento: 'Aliquotas cheias de PIS/COFINS-Importacao.',
  },
  'reducao-hortifruti': {
    id: 'reducao-hortifruti',
    rotulo: 'Reducao — capitulos 7 e 8 da TIPI',
    pis: 0.21,
    cofins: 0.965,
    fundamento:
      'Produtos horticolas e frutas dos capitulos 7 e 8 da TIPI e ovos da posicao 0407 (Lei 10.865/04, art. 8o, par. 12, inc. X).',
  },
};

const CAPITULOS_HORTIFRUTI = ['07', '08'];

function normalizarNCM(ncm) {
  return String(ncm || '').replace(/\D/g, '');
}

function arredondar(valor) {
  return Math.round((Number(valor) || 0) * 100) / 100;
}

function numeroSeguro(valor, padrao = 0) {
  const convertido = Number(valor);
  return Number.isFinite(convertido) ? convertido : padrao;
}

/**
 * Sugere o regime de PIS/COFINS a partir da NCM. Serve como padrao assistido:
 * a decisao final continua sendo do usuario, porque a reducao depende do produto
 * e nao apenas do capitulo.
 */
export function sugerirRegimePisCofins(ncm) {
  const digitos = normalizarNCM(ncm);
  if (digitos.length < 2) return 'integral';
  return CAPITULOS_HORTIFRUTI.includes(digitos.slice(0, 2)) ? 'reducao-hortifruti' : 'integral';
}

export function getRegimePisCofins(regimeId) {
  return REGIMES_PIS_COFINS[regimeId] || REGIMES_PIS_COFINS.integral;
}

/**
 * Calcula os tributos de uma importacao a partir do valor aduaneiro em reais.
 *
 * Base de calculo segue a logica ja usada no simulador:
 * - II sobre o valor aduaneiro;
 * - IPI sobre valor aduaneiro + II;
 * - PIS/COFINS sobre o valor aduaneiro;
 * - ICMS por dentro (gross-up), incluindo os tributos federais.
 */
export function calcularTributosImportacao({
  valorAduaneiroBRL,
  aliqII = 0,
  aliqIPI = 0,
  aliqPIS,
  aliqCOFINS,
  regimePisCofins,
  icmsRate = 0,
  taxaSiscomex = TAXA_SISCOMEX_PADRAO,
  afrmm = 0,
} = {}) {
  const base = Math.max(numeroSeguro(valorAduaneiroBRL), 0);
  const regime = getRegimePisCofins(regimePisCofins);

  const aliquotaII = Math.max(numeroSeguro(aliqII), 0);
  const aliquotaIPI = Math.max(numeroSeguro(aliqIPI), 0);
  const aliquotaPIS = Math.max(numeroSeguro(aliqPIS, regime.pis), 0);
  const aliquotaCOFINS = Math.max(numeroSeguro(aliqCOFINS, regime.cofins), 0);
  const aliquotaICMS = Math.min(Math.max(numeroSeguro(icmsRate), 0), 99);
  const siscomex = Math.max(numeroSeguro(taxaSiscomex, TAXA_SISCOMEX_PADRAO), 0);
  const marinhaMercante = Math.max(numeroSeguro(afrmm), 0);

  const ii = arredondar(base * (aliquotaII / 100));
  const ipi = arredondar((base + ii) * (aliquotaIPI / 100));
  const pis = arredondar(base * (aliquotaPIS / 100));
  const cofins = arredondar(base * (aliquotaCOFINS / 100));

  const baseICMS = aliquotaICMS > 0 ? (base + ii + ipi + pis + cofins) / (1 - aliquotaICMS / 100) : 0;
  const icms = arredondar(baseICMS * (aliquotaICMS / 100));

  const totalFederal = arredondar(ii + ipi + pis + cofins + siscomex);
  const totalTributos = arredondar(totalFederal + icms);
  const custoTotal = arredondar(base + totalTributos + marinhaMercante);

  return {
    valorAduaneiroBRL: arredondar(base),
    regimePisCofins: regime.id,
    fundamentoPisCofins: regime.fundamento,
    aliqII: aliquotaII,
    aliqIPI: aliquotaIPI,
    aliqPIS: aliquotaPIS,
    aliqCOFINS: aliquotaCOFINS,
    icmsRate: aliquotaICMS,
    ii,
    ipi,
    pis,
    cofins,
    icms,
    baseICMS: arredondar(baseICMS),
    taxaSiscomex: arredondar(siscomex),
    afrmm: arredondar(marinhaMercante),
    totalFederal,
    totalTributos,
    custoTotal,
    percentualSobreValorAduaneiro: base > 0 ? arredondar((totalTributos / base) * 100) : 0,
  };
}
