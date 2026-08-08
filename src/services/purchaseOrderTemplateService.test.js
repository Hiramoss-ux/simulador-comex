import { describe, expect, it } from 'vitest';
import {
  calcularTotais,
  conferirPurchaseOrder,
  montarPurchaseOrder,
  renderizarPurchaseOrderTexto,
} from './purchaseOrderTemplateService';

/**
 * Teste de ouro: quantidades, precos unitarios e totais conferidos contra uma
 * order sheet real de importacao de tamaras, com 7 itens e duas NCM diferentes.
 * Descricoes foram trocadas por equivalentes genericos; os numeros sao os do
 * documento original.
 */
const ORDER_REAL = {
  numeroOrdem: '6302',
  ano: '2026',
  data: 'June 04, 2026',
  incoterm: 'CIF',
  portoDestino: 'SANTOS',
  moeda: 'USD',
  periodoEmbarque: 'June / July 2026',
  comprador: {
    razaoSocial: 'Sulmar Comercial de Alimentos Ltda.',
    documento: 'CNPJ: 11.222.333/0007-35',
    endereco: 'Av. das Nacoes, 678 - Nova Lima - MG',
  },
  vendedor: {
    nome: 'Gulf Premium Dates L.L.C.',
    endereco: 'Dubai - Emirados Arabes Unidos',
    pais: 'Emirados Arabes Unidos',
  },
  pagamento: { modalidade: 'cad', banco: 'Banco Itau Unibanco S.A.' },
  condicoes: { freeTimeDias: 14 },
  itens: [
    { descricao: 'TAMARA RECHEADA SORTIDA KRAFT BOX 320g, CARTON x 6 UNITS', ncm: '20081900', cartons: 480, precoUnitario: 46.8 },
    { descricao: 'TAMARA RECHEADA C/ PISTACHE CLEAR PACK 200g, CARTON x 12 UNITS', ncm: '08041000', cartons: 675, precoUnitario: 40.8 },
    { descricao: 'TAMARA RECHEADA C/ CASCA DE LARANJA CLEAR PACK 200g, CARTON x 12 UNITS', ncm: '08041000', cartons: 450, precoUnitario: 40.8 },
    { descricao: 'TAMARA RECHEADA SORTIDA CLEAR PACK 200g, CARTON x 12 UNITS', ncm: '08041000', cartons: 450, precoUnitario: 40.8 },
    { descricao: 'TAMARA RECHEADA SORTIDA POUCH 100g, CARTON x 8 UNITS', ncm: '08041000', cartons: 144, precoUnitario: 17.12 },
    { descricao: 'TAMARA RECHEADA SORTIDA GIFT TIN CAN 400g, CARTON x 8 UNITS', ncm: '08041000', cartons: 140, precoUnitario: 57.28 },
    { descricao: 'TAMARA KHIDRI GRADE C BULK 5KG, CARTON x 5 KG', ncm: '08041000', cartons: 1260, precoUnitario: 18.5 },
  ],
};

describe('purchaseOrderTemplateService', () => {
  it('reproduz os totais de uma order sheet real', () => {
    const { totalCartons, totalValor, itens } = calcularTotais(ORDER_REAL.itens);

    expect(itens[0].total).toBeCloseTo(22464.0, 2);
    expect(itens[1].total).toBeCloseTo(27540.0, 2);
    expect(itens[4].total).toBeCloseTo(2465.28, 2);
    expect(itens[5].total).toBeCloseTo(8019.2, 2);
    expect(itens[6].total).toBeCloseTo(23310.0, 2);

    expect(totalCartons).toBe(3599);
    expect(totalValor).toBeCloseTo(120518.48, 2);
  });

  it('monta a order com as secoes do modelo de trabalho', () => {
    const po = montarPurchaseOrder(ORDER_REAL);

    expect(po.cabecalho.titulo).toBe('Order 6302 2026');
    expect(po.partes.comprador.rotulo).toBe('BUYER');
    expect(po.partes.vendedor.rotulo).toBe('SELLER');
    expect(po.itens.colunas[3]).toBe('TOTAL CIF SANTOS USD');
    expect(po.itens.totalValorFormatado).toBe('120.518,48');
    expect(po.embarque.periodo).toBe('June / July 2026');
    expect(po.pagamento.texto).toContain('CAD on the vessel arrival through Banco Itau Unibanco S.A.');
    expect(po.documentos.length).toBe(10);
    expect(po.remarks.find(r => r.id === 'free-time').texto).toBe('Free time 14 days.');
  });

  it('aprova uma order completa', () => {
    const conferencia = conferirPurchaseOrder(montarPurchaseOrder(ORDER_REAL));

    expect(conferencia.aprovada).toBe(true);
    expect(conferencia.bloqueantes).toHaveLength(0);
    expect(conferencia.pontuacao).toBe(100);
  });

  it('barra order sem NCM no item', () => {
    const po = montarPurchaseOrder({
      ...ORDER_REAL,
      itens: [{ descricao: 'TAMARA A GRANEL 5KG', ncm: '', cartons: 100, precoUnitario: 18.5 }],
    });
    const conferencia = conferirPurchaseOrder(po);

    expect(conferencia.aprovada).toBe(false);
    expect(conferencia.bloqueantes.join(' ')).toContain('NCM');
  });

  it('alerta sobre free time zerado e banco ausente', () => {
    const po = montarPurchaseOrder({
      ...ORDER_REAL,
      pagamento: { modalidade: 'cad' },
      condicoes: { freeTimeDias: 0 },
    });
    const conferencia = conferirPurchaseOrder(po);

    expect(conferencia.atencoes.join(' ')).toContain('Free time');
    expect(conferencia.atencoes.join(' ')).toContain('banco');
    expect(conferencia.pontuacao).toBeLessThan(100);
  });

  it('exige vendedor identificado', () => {
    const po = montarPurchaseOrder({ ...ORDER_REAL, vendedor: {} });
    expect(conferirPurchaseOrder(po).bloqueantes.join(' ')).toContain('Vendedor');
  });

  it('renderiza a order em texto com totais e clausulas', () => {
    const texto = renderizarPurchaseOrderTexto(montarPurchaseOrder(ORDER_REAL));

    expect(texto).toContain('BUYER: Sulmar Comercial de Alimentos Ltda.');
    expect(texto).toContain('SELLER: Gulf Premium Dates L.L.C.');
    expect(texto).toContain('TOTAL | 3599 CTN | 120.518,48');
    expect(texto).toContain('SHIPMENT PERIOD: June / July 2026');
    expect(texto).toContain('Phytosanitary certificate');
    expect(texto).toContain('Free time 14 days.');
    expect(texto).toContain('WE THANK YOU FOR THIS BUSINESS');
  });

  it('protege contra order vazia', () => {
    const conferencia = conferirPurchaseOrder(montarPurchaseOrder());
    expect(conferencia.aprovada).toBe(false);
    expect(conferencia.bloqueantes.join(' ')).toContain('nenhum item');
    expect(conferirPurchaseOrder(null).aprovada).toBe(false);
  });
});
