import { describe, expect, it } from 'vitest';
import {
  REGIMES_APURACAO,
  calcularPlanilhaCusto,
  conferirPlanilhaCusto,
  gerarLancamentosContabeis,
} from './costSheetService';

/**
 * Itens conferidos contra uma planilha de custo real de importacao de tamaras.
 * Descricoes trocadas por equivalentes genericos; quantidades, pesos e valores
 * sao os do documento. O subtotal fechado do documento e USD 134.979,70.
 */
const ITENS_REAIS = [
  { codigo: '32942', descricao: 'TAMARA RECHEADA MIX CX 6X365G', ncm: '08041020', pesoUnitario: 2.19, quantidade: 640, valorUnitarioUSD: 41.0 },
  { codigo: '32943', descricao: 'TAMARA RECHEADA MIX CX 12X180G', ncm: '08041020', pesoUnitario: 2.16, quantidade: 294, valorUnitarioUSD: 57.0 },
  { codigo: '31417', descricao: 'TAMARA RECHEADA C/ LARANJA 12X200G', ncm: '08041020', pesoUnitario: 2.4, quantidade: 450, valorUnitarioUSD: 38.76 },
  { codigo: '31416', descricao: 'TAMARA RECHEADA C/ PISTACHE 12X200G', ncm: '08041020', pesoUnitario: 2.4, quantidade: 675, valorUnitarioUSD: 38.76 },
  { codigo: '32733', descricao: 'TAMARA PISTACHE LARANJA 12X200G', ncm: '08041020', pesoUnitario: 2.4, quantidade: 450, valorUnitarioUSD: 38.76 },
  { codigo: '31415', descricao: 'TAMARA NOZES AMENDOA LARANJA 12X200G', ncm: '08041020', pesoUnitario: 2.4, quantidade: 225, valorUnitarioUSD: 38.76 },
  { codigo: '32735', descricao: 'TAMARA JUMBO C/ CAROCO 12X200G', ncm: '08041020', pesoUnitario: 2.4, quantidade: 225, valorUnitarioUSD: 13.5 },
  { codigo: '31418', descricao: 'TAMARA RECHEADA MIX POUCH 10X100G', ncm: '08041020', pesoUnitario: 1.0, quantidade: 440, valorUnitarioUSD: 21.5 },
  { codigo: '31419', descricao: 'TAMARA WANAN JUMBO C/ CAROCO 12X200G', ncm: '08041020', pesoUnitario: 2.4, quantidade: 450, valorUnitarioUSD: 16.5 },
  { codigo: '32343', descricao: 'TAMARA SORTIDA LATAS 8X400G', ncm: '08041020', pesoUnitario: 3.2, quantidade: 40, valorUnitarioUSD: 57.28 },
];

const DESPESAS_REAIS = {
  despesasBanco: 217.6,
  taxaSiscomex: 192.79,
  freteRodoviario: 6583.22,
  afrmm: 1601.8,
  taxaLiberacaoBL: 649.0,
  agenteCarga: 459.0,
  capatazia: 1126.0,
  demurrage: 10000.0,
  despDesembaraco: 850.0,
  sda: 300.0,
  armazenagem: 10000.0,
  anvisaDarf: 354.58,
  correios: 100.0,
  outrasDespesas: 240.0,
};

const BASE = {
  itens: ITENS_REAIS,
  taxaCambio: 5.1442,
  despesas: DESPESAS_REAIS,
  tributos: { padrao: { aliqII: 9, aliqIPI: 0, aliqICMS: 1.4, regimePisCofins: 'reducao-hortifruti' } },
};

describe('costSheetService', () => {
  it('fecha o subtotal em dolar da planilha real', () => {
    const planilha = calcularPlanilhaCusto(BASE);
    expect(planilha.totais.valorUSD).toBeCloseTo(134979.7, 2);
    expect(planilha.totais.itens).toBe(10);
  });

  it('rateia toda a despesa sem sobra nem perda', () => {
    const planilha = calcularPlanilhaCusto(BASE);
    const somaRateada = planilha.linhas.reduce((soma, linha) => soma + linha.despesaRateada, 0);
    const totalInformado = Object.values(DESPESAS_REAIS).reduce((soma, valor) => soma + valor, 0);

    expect(planilha.totais.despesas).toBeCloseTo(totalInformado, 2);
    expect(somaRateada).toBeCloseTo(totalInformado, 1);
  });

  it('separa credito de custo conforme o regime de apuracao', () => {
    const naoCumulativo = calcularPlanilhaCusto({ ...BASE, regimeApuracao: 'nao-cumulativo' });
    const simples = calcularPlanilhaCusto({ ...BASE, regimeApuracao: 'simples' });

    expect(naoCumulativo.totais.creditosRecuperaveis).toBeGreaterThan(0);
    expect(simples.totais.creditosRecuperaveis).toBe(0);

    // Sem direito a credito, o mesmo tributo vira custo e o CMV sobe.
    expect(simples.totais.cmv).toBeGreaterThan(naoCumulativo.totais.cmv);
    expect(naoCumulativo.totais.tributosPagos).toBeCloseTo(simples.totais.tributosPagos, 2);
  });

  it('muda o custo por SKU conforme o criterio de rateio da rubrica', () => {
    const porPeso = calcularPlanilhaCusto({
      ...BASE,
      despesas: { armazenagem: 10000 },
    });
    const porValor = calcularPlanilhaCusto({
      ...BASE,
      despesas: { agenteCarga: 10000 },
    });

    // O item mais pesado carrega mais armazenagem do que o item mais caro carrega.
    const pesadoPorPeso = porPeso.linhas.find(l => l.codigo === '31416').despesaRateada;
    const pesadoPorValor = porValor.linhas.find(l => l.codigo === '31416').despesaRateada;
    expect(pesadoPorPeso).not.toBeCloseTo(pesadoPorValor, 2);
  });

  it('calcula custo unitario e preco sugerido com margem por dentro', () => {
    const planilha = calcularPlanilhaCusto({ ...BASE, margemDesejada: 30 });
    const linha = planilha.linhas[0];

    expect(linha.custoUnitario).toBeGreaterThan(0);
    expect(linha.precoSugerido).toBeCloseTo(linha.custoUnitario / 0.7, 3);

    const semMargem = calcularPlanilhaCusto(BASE).linhas[0];
    expect(semMargem.precoSugerido).toBeCloseTo(semMargem.custoUnitario, 4);
  });

  it('destaca demurrage e armazenagem como custo de ineficiencia', () => {
    const planilha = calcularPlanilhaCusto(BASE);
    expect(planilha.totais.despesasDeIneficiencia).toBeCloseTo(20000, 2);

    const conferencia = conferirPlanilhaCusto(planilha);
    expect(conferencia.alertas.join(' ')).toContain('custo de atraso');
  });

  it('gera lancamentos contabeis em partidas dobradas', () => {
    const planilha = calcularPlanilhaCusto(BASE);
    const lancamentos = gerarLancamentosContabeis(planilha);

    const estoque = lancamentos.find(l => l.id === 'estoque');
    const creditos = lancamentos.find(l => l.id === 'creditos');

    expect(estoque.debito).toContain('Estoque');
    expect(estoque.valor).toBeCloseTo(planilha.totais.valorAduaneiroBRL, 2);
    expect(creditos.debito).toContain('Tributos a recuperar');
    expect(creditos.valor).toBeCloseTo(planilha.totais.creditosRecuperaveis, 2);

    lancamentos.forEach((lancamento) => {
      expect(lancamento.debito).toBeTruthy();
      expect(lancamento.credito).toBeTruthy();
      expect(lancamento.valor).toBeGreaterThan(0);
    });
  });

  it('no Simples nao ha lancamento de credito', () => {
    const planilha = calcularPlanilhaCusto({ ...BASE, regimeApuracao: 'simples' });
    const lancamentos = gerarLancamentosContabeis(planilha);
    expect(lancamentos.find(l => l.id === 'creditos')).toBeUndefined();
    expect(lancamentos.find(l => l.id === 'tributos-nao-recuperaveis')).toBeTruthy();
  });

  it('usa o valor aduaneiro da declaracao quando informado', () => {
    const planilha = calcularPlanilhaCusto({ ...BASE, valorAduaneiroTotalBRL: 700000 });
    expect(planilha.totais.valorAduaneiroBRL).toBeCloseTo(700000, 2);

    const somaItens = planilha.linhas.reduce((soma, linha) => soma + linha.valorAduaneiroBRL, 0);
    expect(somaItens).toBeCloseTo(700000, 0);
  });

  it('aponta item sem NCM e planilha vazia', () => {
    const semNCM = calcularPlanilhaCusto({
      ...BASE,
      itens: [{ descricao: 'Item solto', ncm: '', quantidade: 10, pesoUnitario: 1, valorUnitarioUSD: 5 }],
    });
    expect(conferirPlanilhaCusto(semNCM).alertas.join(' ')).toContain('sem NCM');

    const vazia = calcularPlanilhaCusto({ itens: [] });
    expect(conferirPlanilhaCusto(vazia).aprovada).toBe(false);
    expect(conferirPlanilhaCusto(null).aprovada).toBe(false);
  });

  it('expoe os regimes de apuracao com explicacao', () => {
    expect(Object.keys(REGIMES_APURACAO)).toEqual(['nao-cumulativo', 'cumulativo', 'simples']);
    expect(REGIMES_APURACAO.simples.descricao).toContain('custo');
  });
});
