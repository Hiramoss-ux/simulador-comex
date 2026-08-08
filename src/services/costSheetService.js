import { calcularTributosImportacao, sugerirRegimePisCofins } from './importTaxService';
import { CRITERIOS_RATEIO, RUBRICAS_DESPESA, RUBRICAS_DE_INEFICIENCIA, getRubrica } from '../data/templates/rubricasCustoImportacao';

/**
 * Planilha de custo de importacao, do valor aduaneiro ao CMV por SKU.
 *
 * Reproduz a cadeia da rotina real: produtos -> cambio e valor aduaneiro ->
 * despesas rateadas -> impostos por NCM -> CMV, custo final e preco sugerido.
 *
 * O ponto contabil que o simulador precisa ensinar: nem todo tributo pago vira
 * custo. No regime nao cumulativo, PIS/COFINS e ICMS da importacao geram
 * credito e ficam FORA do CMV. No regime cumulativo, viram custo e entram.
 * Errar isso infla o CMV e leva a empresa a precificar acima do mercado.
 */

export const REGIMES_APURACAO = {
  'nao-cumulativo': {
    id: 'nao-cumulativo',
    rotulo: 'Lucro real / nao cumulativo',
    creditaPisCofins: true,
    creditaICMS: true,
    descricao: 'PIS/COFINS e ICMS da importacao geram credito e nao compoem o custo da mercadoria.',
  },
  cumulativo: {
    id: 'cumulativo',
    rotulo: 'Lucro presumido / cumulativo',
    creditaPisCofins: false,
    creditaICMS: true,
    descricao: 'PIS/COFINS nao geram credito e entram no custo. ICMS segue creditavel quando ha direito.',
  },
  simples: {
    id: 'simples',
    rotulo: 'Simples Nacional',
    creditaPisCofins: false,
    creditaICMS: false,
    descricao: 'Sem direito a credito: todo tributo pago na importacao vira custo da mercadoria.',
  },
};

function arredondar(valor, casas = 2) {
  const fator = 10 ** casas;
  return Math.round((Number(valor) || 0) * fator) / fator;
}

function numero(valor) {
  const convertido = Number(valor);
  return Number.isFinite(convertido) ? convertido : 0;
}

export function getRegimeApuracao(id) {
  return REGIMES_APURACAO[id] || REGIMES_APURACAO['nao-cumulativo'];
}

function normalizarItem(item = {}) {
  const quantidade = Math.max(numero(item.quantidade), 0);
  const pesoUnitario = Math.max(numero(item.pesoUnitario), 0);
  const valorUnitarioUSD = Math.max(numero(item.valorUnitarioUSD), 0);

  return {
    codigo: item.codigo || '',
    descricao: item.descricao || '',
    ncm: String(item.ncm || '').replace(/\D/g, ''),
    quantidade,
    pesoUnitario,
    pesoTotal: arredondar(quantidade * pesoUnitario, 3),
    valorUnitarioUSD,
    valorTotalUSD: arredondar(quantidade * valorUnitarioUSD),
  };
}

/**
 * Calcula a participacao de cada item segundo o criterio de rateio.
 * Quando a base e zero, distribui igualmente para nao perder despesa.
 */
function calcularParticipacoes(itens, criterio) {
  const base = itens.map((item) => {
    if (criterio === 'peso') return item.pesoTotal;
    if (criterio === 'quantidade') return item.quantidade;
    return item.valorTotalUSD;
  });

  const soma = base.reduce((acc, valor) => acc + valor, 0);

  if (soma <= 0) {
    const igual = itens.length > 0 ? 1 / itens.length : 0;
    return itens.map(() => igual);
  }

  return base.map(valor => valor / soma);
}

/**
 * Distribui cada rubrica de despesa entre os itens pelo criterio proprio dela.
 */
function ratearDespesas(itens, despesas = {}, criterioPadrao = 'valor') {
  const porItem = itens.map(() => ({ total: 0, ineficiencia: 0, detalhe: {} }));
  let totalDespesas = 0;
  let totalIneficiencia = 0;

  const participacoesPorCriterio = {};
  Object.keys(CRITERIOS_RATEIO).forEach((criterio) => {
    participacoesPorCriterio[criterio] = calcularParticipacoes(itens, criterio);
  });

  RUBRICAS_DESPESA.forEach((rubrica) => {
    const valor = numero(despesas[rubrica.id]);
    if (valor <= 0) return;

    totalDespesas += valor;
    const ehIneficiencia = RUBRICAS_DE_INEFICIENCIA.includes(rubrica.id);
    if (ehIneficiencia) totalIneficiencia += valor;

    const criterio = CRITERIOS_RATEIO[rubrica.rateio] ? rubrica.rateio : criterioPadrao;
    const participacoes = participacoesPorCriterio[criterio];

    itens.forEach((_, indice) => {
      const parcela = arredondar(valor * participacoes[indice]);
      porItem[indice].total = arredondar(porItem[indice].total + parcela);
      porItem[indice].detalhe[rubrica.id] = parcela;
      if (ehIneficiencia) {
        porItem[indice].ineficiencia = arredondar(porItem[indice].ineficiencia + parcela);
      }
    });
  });

  return {
    porItem,
    totalDespesas: arredondar(totalDespesas),
    totalIneficiencia: arredondar(totalIneficiencia),
  };
}

function resolverTributosDoItem(item, tributos = {}) {
  const porNCM = tributos.porNCM || {};
  const config = porNCM[item.ncm] || tributos.padrao || {};

  return {
    aliqII: numero(config.aliqII),
    aliqIPI: numero(config.aliqIPI),
    aliqICMS: numero(config.aliqICMS),
    regimePisCofins: config.regimePisCofins || sugerirRegimePisCofins(item.ncm),
  };
}

/**
 * Monta a planilha completa.
 */
export function calcularPlanilhaCusto({
  itens = [],
  taxaCambio = 1,
  valorAduaneiroTotalBRL,
  despesas = {},
  tributos = {},
  regimeApuracao = 'nao-cumulativo',
  criterioRateioPadrao = 'valor',
  margemDesejada = 0,
} = {}) {
  const normalizados = itens.map(normalizarItem);
  const regime = getRegimeApuracao(regimeApuracao);
  const taxa = Math.max(numero(taxaCambio), 0);

  const totalUSD = arredondar(normalizados.reduce((soma, item) => soma + item.valorTotalUSD, 0));
  const totalPeso = arredondar(normalizados.reduce((soma, item) => soma + item.pesoTotal, 0), 3);
  const totalQuantidade = normalizados.reduce((soma, item) => soma + item.quantidade, 0);

  // Valor aduaneiro: usa o valor da declaracao quando informado, senao converte pelo cambio.
  const vaInformado = numero(valorAduaneiroTotalBRL);
  const valorAduaneiroTotal = vaInformado > 0 ? arredondar(vaInformado) : arredondar(totalUSD * taxa);
  const participacaoPorValor = calcularParticipacoes(normalizados, 'valor');

  const rateio = ratearDespesas(normalizados, despesas, criterioRateioPadrao);

  let totalCMV = 0;
  let totalCreditos = 0;
  let totalTributosPagos = 0;

  const linhas = normalizados.map((item, indice) => {
    const valorAduaneiroItem = arredondar(valorAduaneiroTotal * participacaoPorValor[indice]);
    const config = resolverTributosDoItem(item, tributos);

    const calculo = calcularTributosImportacao({
      valorAduaneiroBRL: valorAduaneiroItem,
      aliqII: config.aliqII,
      aliqIPI: config.aliqIPI,
      regimePisCofins: config.regimePisCofins,
      icmsRate: config.aliqICMS,
      taxaSiscomex: 0, // a taxa Siscomex entra como despesa rateada, nao como tributo do item
    });

    const pisCofins = arredondar(calculo.pis + calculo.cofins);
    const icms = calculo.icms;

    const creditos = arredondar(
      (regime.creditaPisCofins ? pisCofins : 0) + (regime.creditaICMS ? icms : 0),
    );
    const tributosNoCusto = arredondar(calculo.ii + calculo.ipi + pisCofins + icms - creditos);
    const tributosPagos = arredondar(calculo.ii + calculo.ipi + pisCofins + icms);

    const despesaRateada = rateio.porItem[indice].total;
    const cmv = arredondar(valorAduaneiroItem + tributosNoCusto + despesaRateada);
    const custoUnitario = item.quantidade > 0 ? arredondar(cmv / item.quantidade, 4) : 0;

    const margem = Math.min(Math.max(numero(margemDesejada), 0), 99);
    const precoSugerido = margem > 0 ? arredondar(custoUnitario / (1 - margem / 100), 4) : custoUnitario;

    totalCMV = arredondar(totalCMV + cmv);
    totalCreditos = arredondar(totalCreditos + creditos);
    totalTributosPagos = arredondar(totalTributosPagos + tributosPagos);

    return {
      ...item,
      valorAduaneiroBRL: valorAduaneiroItem,
      participacao: arredondar(participacaoPorValor[indice] * 100, 4),
      aliqII: config.aliqII,
      aliqIPI: config.aliqIPI,
      aliqICMS: config.aliqICMS,
      regimePisCofins: config.regimePisCofins,
      ii: calculo.ii,
      ipi: calculo.ipi,
      pisCofins,
      icms,
      creditos,
      tributosNoCusto,
      tributosPagos,
      despesaRateada,
      despesaDeIneficiencia: rateio.porItem[indice].ineficiencia,
      detalheDespesas: rateio.porItem[indice].detalhe,
      cmv,
      custoUnitario,
      precoSugerido,
    };
  });

  return {
    regimeApuracao: regime.id,
    rotuloRegime: regime.rotulo,
    explicacaoRegime: regime.descricao,
    taxaCambio: taxa,
    totais: {
      itens: linhas.length,
      quantidade: totalQuantidade,
      pesoLiquido: totalPeso,
      valorUSD: totalUSD,
      valorAduaneiroBRL: valorAduaneiroTotal,
      despesas: rateio.totalDespesas,
      despesasDeIneficiencia: rateio.totalIneficiencia,
      tributosPagos: totalTributosPagos,
      creditosRecuperaveis: totalCreditos,
      cmv: totalCMV,
      custoMedioPorKg: totalPeso > 0 ? arredondar(totalCMV / totalPeso, 4) : 0,
    },
    linhas,
  };
}

/**
 * Lancamentos contabeis da nacionalizacao, em partidas dobradas.
 *
 * E aqui que o treino fica completo: o analista precisa entender que o tributo
 * creditavel vai para conta de ativo (imposto a recuperar) e nao para estoque.
 */
export function gerarLancamentosContabeis(planilha) {
  if (!planilha || !planilha.totais) return [];

  const { totais, linhas } = planilha;
  const ii = arredondar(linhas.reduce((soma, linha) => soma + linha.ii, 0));
  const ipi = arredondar(linhas.reduce((soma, linha) => soma + linha.ipi, 0));
  const pisCofins = arredondar(linhas.reduce((soma, linha) => soma + linha.pisCofins, 0));
  const icms = arredondar(linhas.reduce((soma, linha) => soma + linha.icms, 0));
  const creditos = totais.creditosRecuperaveis;

  const lancamentos = [
    {
      id: 'estoque',
      historico: 'Nacionalizacao: mercadoria importada em estoque',
      debito: 'Estoque de mercadorias (ativo circulante)',
      credito: 'Fornecedores no exterior / caixa',
      valor: totais.valorAduaneiroBRL,
    },
    {
      id: 'ii-estoque',
      historico: 'Imposto de Importacao: nao recuperavel, compoe o estoque',
      debito: 'Estoque de mercadorias (ativo circulante)',
      credito: 'Tributos a recolher',
      valor: ii,
    },
    {
      id: 'despesas-estoque',
      historico: 'Despesas de nacionalizacao rateadas ao estoque',
      debito: 'Estoque de mercadorias (ativo circulante)',
      credito: 'Fornecedores de servicos / caixa',
      valor: totais.despesas,
    },
  ];

  if (creditos > 0) {
    lancamentos.push({
      id: 'creditos',
      historico: 'Tributos recuperaveis na importacao: viram credito, nao custo',
      debito: 'Tributos a recuperar (ativo circulante)',
      credito: 'Tributos a recolher',
      valor: creditos,
    });
  }

  const naoRecuperavel = arredondar(ipi + pisCofins + icms - creditos);
  if (naoRecuperavel > 0) {
    lancamentos.push({
      id: 'tributos-nao-recuperaveis',
      historico: 'Tributos sem direito a credito: compoem o estoque',
      debito: 'Estoque de mercadorias (ativo circulante)',
      credito: 'Tributos a recolher',
      valor: naoRecuperavel,
    });
  }

  return lancamentos.filter(lancamento => lancamento.valor > 0);
}

/**
 * Conferencias que um analista faz antes de fechar a planilha.
 */
export function conferirPlanilhaCusto(planilha) {
  if (!planilha || !planilha.linhas) {
    return { aprovada: false, alertas: ['Planilha nao calculada.'] };
  }

  const alertas = [];
  const { totais, linhas } = planilha;

  if (linhas.length === 0) alertas.push('Nenhum item lancado na planilha.');
  if (totais.valorAduaneiroBRL <= 0) alertas.push('Valor aduaneiro zerado: confira a taxa de cambio ou o valor da declaracao.');
  if (planilha.taxaCambio <= 0) alertas.push('Taxa de cambio nao informada.');

  linhas.forEach((linha) => {
    if (!/^\d{8}$/.test(linha.ncm)) {
      alertas.push(`Item "${linha.descricao || linha.codigo}" sem NCM valida: sem NCM nao ha como definir tributo.`);
    }
    if (linha.quantidade <= 0) {
      alertas.push(`Item "${linha.descricao || linha.codigo}" com quantidade zerada.`);
    }
  });

  if (totais.despesasDeIneficiencia > 0) {
    const percentual = totais.cmv > 0 ? arredondar((totais.despesasDeIneficiencia / totais.cmv) * 100) : 0;
    alertas.push(
      `Demurrage, diarias e armazenagem somam R$ ${totais.despesasDeIneficiencia.toFixed(2)} (${percentual}% do CMV): custo de atraso, nao de importar.`,
    );
  }

  return { aprovada: alertas.length === 0, alertas };
}

export { RUBRICAS_DESPESA, CRITERIOS_RATEIO, getRubrica };
