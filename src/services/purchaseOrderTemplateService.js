import {
  CLAUSULAS_DOCUMENTOS,
  CLAUSULAS_REMARKS,
  MODALIDADES_PAGAMENTO,
  PO_AGRADECIMENTO,
  PO_PREAMBULO,
} from '../data/templates/purchaseOrderTemplate';

/**
 * Motor de montagem e conferencia de Purchase Order.
 *
 * Reproduz o artefato que o analista realmente emite: tabela de commodities com
 * NCM por linha, totais em cartons e em moeda, periodo de embarque, termos de
 * pagamento, lista de documentos exigidos e remarks.
 *
 * Alem de montar, o motor confere. A conferencia e o que o simulador precisa
 * cobrar: erro de total, NCM faltando, BL sem clausula de consignacao e free
 * time ausente sao exatamente os defeitos que custam dinheiro na operacao real.
 */

function arredondar(valor) {
  return Math.round((Number(valor) || 0) * 100) / 100;
}

function numero(valor) {
  const convertido = Number(valor);
  return Number.isFinite(convertido) ? convertido : 0;
}

function formatarMoeda(valor) {
  return new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(
    arredondar(valor),
  );
}

/**
 * Calcula o total de um item. Na order sheet o preco e por carton, nao por quilo:
 * confundir os dois e um erro classico de quem esta comecando.
 */
export function calcularItem(item = {}) {
  const cartons = numero(item.cartons);
  const precoUnitario = numero(item.precoUnitario);
  const total = arredondar(cartons * precoUnitario);

  return {
    ...item,
    cartons,
    precoUnitario,
    total,
  };
}

export function calcularTotais(itens = []) {
  const calculados = itens.map(calcularItem);

  return {
    itens: calculados,
    totalCartons: calculados.reduce((soma, item) => soma + item.cartons, 0),
    totalValor: arredondar(calculados.reduce((soma, item) => soma + item.total, 0)),
  };
}

function montarTermoPagamento(pagamento = {}) {
  const modalidade = MODALIDADES_PAGAMENTO[pagamento.modalidade] || MODALIDADES_PAGAMENTO.cad;
  const banco = pagamento.banco || '(banco nao informado)';

  const texto = modalidade.modelo
    .replace('{banco}', banco)
    .replace('{dias}', String(numero(pagamento.dias) || 0));

  return {
    modalidade: modalidade.id,
    rotulo: modalidade.rotulo,
    atencao: modalidade.atencao,
    texto,
  };
}

function montarRemarks(condicoes = {}) {
  return CLAUSULAS_REMARKS.map((clausula) => ({
    id: clausula.id,
    porque: clausula.porque,
    texto: clausula.modelo.replace('{dias}', String(numero(condicoes.freeTimeDias) || 0)),
  }));
}

/**
 * Monta a Purchase Order completa a partir dos dados da operacao.
 */
export function montarPurchaseOrder({
  numeroOrdem,
  ano,
  data,
  comprador = {},
  vendedor = {},
  itens = [],
  incoterm = 'CIF',
  portoDestino = '',
  moeda = 'USD',
  periodoEmbarque = '',
  pagamento = {},
  condicoes = {},
  documentosExigidos,
} = {}) {
  const { itens: itensCalculados, totalCartons, totalValor } = calcularTotais(itens);
  const idsDocumentos = documentosExigidos || CLAUSULAS_DOCUMENTOS.map(doc => doc.id);
  const documentos = CLAUSULAS_DOCUMENTOS.filter(doc => idsDocumentos.includes(doc.id));

  return {
    cabecalho: {
      titulo: `Order ${numeroOrdem || 'XXXX'} ${ano || ''}`.trim(),
      data: data || '',
      empresa: comprador.razaoSocial || '',
    },
    partes: {
      comprador: {
        rotulo: 'BUYER',
        razaoSocial: comprador.razaoSocial || '',
        documento: comprador.documento || '',
        endereco: comprador.endereco || '',
      },
      vendedor: {
        rotulo: 'SELLER',
        nome: vendedor.nome || '',
        endereco: vendedor.endereco || '',
        pais: vendedor.pais || '',
      },
    },
    preambulo: PO_PREAMBULO,
    itens: {
      colunas: [
        'COMMODITIES AND PACKING',
        'QUANTITY CTN',
        `UNIT PRICE ${moeda}/CTN`,
        `TOTAL ${incoterm} ${portoDestino} ${moeda}`.replace(/\s+/g, ' ').trim(),
      ],
      linhas: itensCalculados.map(item => ({
        descricao: item.descricao || '',
        ncm: item.ncm || '',
        cartons: item.cartons,
        precoUnitario: item.precoUnitario,
        total: item.total,
        totalFormatado: formatarMoeda(item.total),
      })),
      totalCartons,
      totalValor,
      totalValorFormatado: formatarMoeda(totalValor),
    },
    embarque: { periodo: periodoEmbarque },
    pagamento: montarTermoPagamento(pagamento),
    documentos,
    remarks: montarRemarks(condicoes),
    rodape: {
      agradecimento: PO_AGRADECIMENTO,
      contato: comprador.contato || '',
    },
  };
}

const REGRAS_CONFERENCIA = [
  {
    id: 'itens-presentes',
    gravidade: 'bloqueante',
    checar: po => po.itens.linhas.length > 0,
    mensagem: 'A order nao tem nenhum item.',
  },
  {
    id: 'ncm-por-item',
    gravidade: 'bloqueante',
    checar: po => po.itens.linhas.every(linha => /^\d{8}$/.test(String(linha.ncm || '').replace(/\D/g, ''))),
    mensagem: 'Todo item precisa de NCM com 8 digitos: a NCM define tributo e anuencia.',
  },
  {
    id: 'preco-e-quantidade',
    gravidade: 'bloqueante',
    checar: po => po.itens.linhas.every(linha => linha.cartons > 0 && linha.precoUnitario > 0),
    mensagem: 'Item com quantidade ou preco unitario zerado.',
  },
  {
    id: 'vendedor-identificado',
    gravidade: 'bloqueante',
    checar: po => Boolean(po.partes.vendedor.nome),
    mensagem: 'Vendedor nao identificado na order.',
  },
  {
    id: 'porto-destino',
    gravidade: 'atencao',
    checar: po => po.itens.colunas[3].split(' ').length > 2,
    mensagem: 'Coluna de total sem porto de destino: o Incoterm fica incompleto.',
  },
  {
    id: 'periodo-embarque',
    gravidade: 'atencao',
    checar: po => Boolean(po.embarque.periodo),
    mensagem: 'Sem periodo de embarque nao ha como cobrar prazo do fornecedor.',
  },
  {
    id: 'banco-no-pagamento',
    gravidade: 'atencao',
    checar: po => !/nao informado/.test(po.pagamento.texto),
    mensagem: 'Termo de pagamento sem banco definido.',
  },
  {
    id: 'free-time-declarado',
    gravidade: 'atencao',
    checar: po => !po.remarks.some(remark => remark.id === 'free-time' && /\b0\b/.test(remark.texto)),
    mensagem: 'Free time zerado nos remarks: risco direto de demurrage.',
  },
  {
    id: 'bl-consignado',
    gravidade: 'atencao',
    checar: po => po.remarks.some(remark => remark.id === 'bl-consignacao'),
    mensagem: 'Sem clausula de consignacao do B/L ao comprador.',
  },
  {
    id: 'fitossanitario-exigido',
    gravidade: 'atencao',
    checar: po => po.documentos.some(doc => doc.id === 'phytosanitary'),
    mensagem: 'Produto vegetal sem certificado fitossanitario na lista de documentos.',
  },
];

/**
 * Confere a Purchase Order montada e devolve os problemas encontrados.
 */
export function conferirPurchaseOrder(po) {
  if (!po || !po.itens) {
    return { aprovada: false, bloqueantes: ['Purchase Order nao montada.'], atencoes: [], pontuacao: 0 };
  }

  const falhas = REGRAS_CONFERENCIA.filter(regra => !regra.checar(po));
  const bloqueantes = falhas.filter(f => f.gravidade === 'bloqueante').map(f => f.mensagem);
  const atencoes = falhas.filter(f => f.gravidade === 'atencao').map(f => f.mensagem);

  const total = REGRAS_CONFERENCIA.length;
  const pontuacao = Math.round(((total - falhas.length) / total) * 100);

  return {
    aprovada: bloqueantes.length === 0,
    bloqueantes,
    atencoes,
    pontuacao,
  };
}

/**
 * Renderiza a order em texto, no mesmo encadeamento do modelo de trabalho.
 * Serve para conferencia lado a lado e para exportacao.
 */
export function renderizarPurchaseOrderTexto(po) {
  const linhas = [];

  linhas.push(po.partes.comprador.razaoSocial.toUpperCase());
  linhas.push('');
  linhas.push(`${po.cabecalho.titulo} date ${po.cabecalho.data}`);
  linhas.push('');
  linhas.push(`BUYER: ${po.partes.comprador.razaoSocial}`);
  if (po.partes.comprador.documento) linhas.push(po.partes.comprador.documento);
  if (po.partes.comprador.endereco) linhas.push(po.partes.comprador.endereco);
  linhas.push('');
  linhas.push(`SELLER: ${po.partes.vendedor.nome}`);
  if (po.partes.vendedor.endereco) linhas.push(po.partes.vendedor.endereco);
  linhas.push('');
  linhas.push(po.preambulo);
  linhas.push('');

  po.itens.linhas.forEach((linha) => {
    linhas.push(
      `${linha.descricao}, NCM ${linha.ncm} | ${linha.cartons} CTN | ${formatarMoeda(linha.precoUnitario)} | ${linha.totalFormatado}`,
    );
  });
  linhas.push(`TOTAL | ${po.itens.totalCartons} CTN | ${po.itens.totalValorFormatado}`);
  linhas.push('');

  linhas.push(`SHIPMENT PERIOD: ${po.embarque.periodo}`);
  linhas.push(`PAYMENT TERMS: ${po.pagamento.texto}`);
  linhas.push(`DOCUMENTS: ${po.documentos.map(doc => doc.texto).join(', ')}.`);
  linhas.push(`REMARKS: ${po.remarks.map(remark => remark.texto).join(' ')}`);
  linhas.push('');
  linhas.push(po.rodape.agradecimento);

  return linhas.join('\n');
}
