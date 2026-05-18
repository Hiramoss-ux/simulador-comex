import React, { useEffect, useMemo, useState } from 'react';
import { TrendingUp, TrendingDown, ArrowRight, RefreshCw, FileText, DollarSign, CheckCircle2, AlertTriangle, Lock } from 'lucide-react';
import { cotacoesPTAX, tiposContratoCambio, sampleContratos, gerarNumeroContrato } from '../data/cambio';
import HedgeCalculator from './HedgeCalculator';

const FINIMP_TIPO = {
  code: 'FINIMP',
  nome: 'FINIMP (Financiamento à Importação)',
  desc: 'Financiamento em moeda estrangeira para pagar o fornecedor externo e liquidar a importação em prazo futuro.',
  prazo: '30-360 dias, conforme banco e operação',
  usoCom: 'Importações com prazo, proteção de caixa e pagamento ao fornecedor',
};

const NDF_TIPO = {
  code: 'NDF',
  nome: 'NDF (Non-Deliverable Forward)',
  desc: 'Derivativo cambial sem entrega física de moeda. No vencimento, liquida apenas a diferença financeira entre taxa contratada e taxa de mercado.',
  prazo: 'Conforme contrato, normalmente 30-360 dias',
  usoCom: 'Hedge de exportações/importações sem movimentar a moeda estrangeira',
};

function ensureTipoContrato(base, tipo) {
  return base.some(item => item.code === tipo.code) ? base : [...base, tipo];
}

const tiposContratoCambioExpandidos = ensureTipoContrato(
  ensureTipoContrato(tiposContratoCambio, FINIMP_TIPO),
  NDF_TIPO,
);

const MODALIDADES_OPERACIONAIS = {
  ACC: {
    nome: 'ACC',
    titulo: 'Pré-embarque exportação',
    descricao: 'Adiantamento ao exportador antes do embarque, vinculado a uma exportação futura.',
    prazoDias: 180,
    jurosAno: 8.5,
    iofPercentual: 0,
    natureza: 'CREDITO_EXPORTACAO',
  },
  ACE: {
    nome: 'ACE',
    titulo: 'Pós-embarque exportação',
    descricao: 'Antecipação ao exportador depois do embarque, contra documentos comerciais/cambiais.',
    prazoDias: 210,
    jurosAno: 7.9,
    iofPercentual: 0,
    natureza: 'CREDITO_EXPORTACAO',
  },
  FINIMP: {
    nome: 'FINIMP',
    titulo: 'Financiamento importação',
    descricao: 'Banco financia o pagamento ao fornecedor externo e o importador liquida no vencimento.',
    prazoDias: 180,
    jurosAno: 10.5,
    iofPercentual: 0.38,
    natureza: 'DEBITO_IMPORTACAO',
  },
};

const BANCOS_CAMBIO = [
  'Banco do Brasil S.A.',
  'Itaú Unibanco S.A.',
  'Banco Bradesco S.A.',
  'Banco Santander',
  'Caixa Economica Federal',
  'Banco Safra S.A.',
  'Citibank N.A.',
];

const brlFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

function toNumber(value) {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  const parsed = Number(String(value || '').replace(',', '.'));
  return Number.isFinite(parsed) ? parsed : 0;
}

function addDays(days) {
  const date = new Date();
  date.setDate(date.getDate() + Number(days || 0));
  return date.toISOString().slice(0, 10);
}

function getLatestPTAX(moeda) {
  const cotacao = cotacoesPTAX.find(item => item.moeda === moeda);
  if (!cotacao || !cotacao.historico.length) return null;
  return cotacao.historico[cotacao.historico.length - 1];
}

function formatME(value, moeda = 'USD') {
  return `${moeda} ${toNumber(value).toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function getInvoiceTotal(invoice) {
  if (!Array.isArray(invoice?.items)) return 0;
  return invoice.items.reduce((sum, item) => sum + toNumber(item.total), 0);
}

function getDocumentReference(activeOperation) {
  const docs = activeOperation?.documentos || {};
  return docs.due?.numero
    || docs.duimp?.numero
    || docs.invoice?.number
    || docs.purchaseOrder?.numero
    || docs.proforma?.numero
    || docs.notaFiscal?.numero
    || activeOperation?.id
    || '';
}

function getSuggestedValue(activeOperation) {
  const docs = activeOperation?.documentos || {};
  const candidates = [
    docs.purchaseOrder?.valorTotal,
    docs.proforma?.valorTotal,
    docs.invoice ? getInvoiceTotal(docs.invoice) : 0,
    docs.due?.valorFOB,
    docs.duimp?.valorCIF,
    docs.notaFiscal?.valorTotal,
    docs.contratoCambio?.valor,
  ];

  return candidates.find(value => toNumber(value) > 0) || '';
}

function getSuggestedCurrency(activeOperation) {
  const docs = activeOperation?.documentos || {};
  return docs.purchaseOrder?.moeda
    || docs.proforma?.moeda
    || docs.due?.moeda
    || docs.duimp?.moeda
    || docs.contratoCambio?.moeda
    || 'USD';
}

function getDefaultModalidade(activeOperation) {
  if (activeOperation?.tipo === 'IMPORTACAO') return 'FINIMP';

  const docs = activeOperation?.documentos || {};
  const hasShipmentDocs = Boolean(docs.bl || docs.awb || docs.invoice || docs.packingList);
  return hasShipmentDocs ? 'ACE' : 'ACC';
}

function buildInitialOperationalForm(activeOperation) {
  const modalidade = getDefaultModalidade(activeOperation);
  const defaults = MODALIDADES_OPERACIONAIS[modalidade];
  const moeda = getSuggestedCurrency(activeOperation);
  const ptax = getLatestPTAX(moeda)?.venda;

  return {
    modalidade,
    moeda,
    valorME: getSuggestedValue(activeOperation),
    taxaCambio: ptax ? ptax.toFixed(4) : '',
    prazoDias: String(defaults.prazoDias),
    jurosAno: String(defaults.jurosAno),
    iofPercentual: String(defaults.iofPercentual),
    banco: 'Banco do Brasil S.A.',
    documentoVinculado: getDocumentReference(activeOperation),
    observacoes: '',
  };
}

function calculateOperational(form) {
  const valorME = toNumber(form.valorME);
  const taxaCambio = toNumber(form.taxaCambio) || getLatestPTAX(form.moeda)?.venda || 0;
  const prazoDias = toNumber(form.prazoDias);
  const jurosAno = toNumber(form.jurosAno);
  const iofPercentual = toNumber(form.iofPercentual);
  const valorBRL = valorME * taxaCambio;
  const juros = valorBRL * (jurosAno / 100) * (prazoDias / 360);
  const iof = valorBRL * (iofPercentual / 100);
  const custoFinanceiro = juros + iof;
  const valorLiquido = form.modalidade === 'FINIMP'
    ? valorBRL + custoFinanceiro
    : Math.max(valorBRL - custoFinanceiro, 0);

  return {
    valorME,
    taxaCambio,
    prazoDias,
    jurosAno,
    iofPercentual,
    valorBRL,
    juros,
    iof,
    custoFinanceiro,
    valorLiquido,
  };
}

function getStoredOperational(activeOperation) {
  const docs = activeOperation?.documentos || {};
  return Array.isArray(docs.financiamentoCambio) ? docs.financiamentoCambio : [];
}

function mergeOperationalOperations(stored, local, activeOperationId) {
  const merged = new Map();
  [...stored, ...local.filter(item => item.operationId === activeOperationId)].forEach(item => {
    const key = item.id || item.numero;
    if (key) merged.set(key, item);
  });

  return [...merged.values()].sort((a, b) => String(b.data || '').localeCompare(String(a.data || '')));
}

function getStoredHedges(activeOperation) {
  const docs = activeOperation?.documentos || {};
  return Array.isArray(docs.hedgeCambio) ? docs.hedgeCambio : [];
}

function getStoredFechamentos(activeOperation) {
  const docs = activeOperation?.documentos || {};
  return Array.isArray(docs.fechamentoCambio) ? docs.fechamentoCambio : [];
}

function mergeFechamentos(stored, local, activeOperationId) {
  const merged = new Map();
  [...stored, ...local.filter(item => item.operationId === activeOperationId)].forEach(item => {
    const key = item.id || item.numero;
    if (key) merged.set(key, item);
  });

  return [...merged.values()].sort((a, b) => String(b.dataLiquidacao || b.data || '').localeCompare(String(a.dataLiquidacao || a.data || '')));
}

function getClosingOriginKey(item) {
  return item?.origemId || item?.id || item?.numero || '';
}

function getClosingRecord(item, fechamentos) {
  const originKey = getClosingOriginKey(item);
  return fechamentos.find(fechamento =>
    fechamento.origemId === originKey
    || fechamento.origemNumero === item.numero
    || fechamento.origemNumero === item.origemNumero
  ) || null;
}

function buildFechamentoItems(activeOperation, financiamentos) {
  const docs = activeOperation?.documentos || {};
  const items = [];

  if (docs.contratoCambio) {
    const contrato = docs.contratoCambio;
    const valorME = toNumber(contrato.valor ?? contrato.valorME);
    const taxaContratada = toNumber(contrato.taxaNegociada ?? contrato.taxaCambio);
    items.push({
      id: `contrato-${contrato.numero}`,
      numero: contrato.numero,
      tipoOrigem: 'CONTRATO',
      tipoOperacao: contrato.tipo || 'CONTRATO',
      fluxo: activeOperation?.tipo === 'IMPORTACAO' ? 'SAIDA' : 'ENTRADA',
      dataContratacao: contrato.data,
      vencimento: contrato.vencimento,
      moeda: contrato.moeda,
      valorME,
      taxaContratada,
      valorContratadoBRL: toNumber(contrato.valorBRL) || valorME * taxaContratada,
      banco: contrato.banco,
      documentoVinculado: contrato.vinculoDUE || contrato.documentoVinculado || activeOperation?.id,
      statusOriginal: contrato.status || 'VIGENTE',
    });
  }

  financiamentos.forEach(financiamento => {
    const valorME = toNumber(financiamento.valorME);
    const taxaContratada = toNumber(financiamento.taxaCambio);
    const isEntrada = financiamento.natureza === 'CREDITO_EXPORTACAO' || ['ACC', 'ACE'].includes(financiamento.tipo);
    items.push({
      id: financiamento.id || `fin-${financiamento.numero}`,
      numero: financiamento.numero,
      tipoOrigem: 'FINANCIAMENTO',
      tipoOperacao: financiamento.tipo,
      fluxo: isEntrada ? 'ENTRADA' : 'SAIDA',
      dataContratacao: financiamento.data,
      vencimento: financiamento.vencimento,
      moeda: financiamento.moeda,
      valorME,
      taxaContratada,
      valorContratadoBRL: toNumber(financiamento.valorBRL) || valorME * taxaContratada,
      banco: financiamento.banco,
      documentoVinculado: financiamento.documentoVinculado || activeOperation?.id,
      statusOriginal: financiamento.status || 'VIGENTE',
    });
  });

  getStoredHedges(activeOperation).forEach(hedge => {
    const valorME = toNumber(hedge.valorCobertoME || hedge.valorME);
    const taxaContratada = toNumber(hedge.taxaProtegida);
    items.push({
      id: hedge.id || `hedge-${hedge.numero}`,
      numero: hedge.numero,
      tipoOrigem: 'HEDGE',
      tipoOperacao: hedge.tipo,
      fluxo: hedge.exposicao === 'PAGAR' ? 'SAIDA' : 'ENTRADA',
      dataContratacao: hedge.data,
      vencimento: hedge.vencimento,
      moeda: hedge.moeda,
      valorME,
      taxaContratada,
      valorContratadoBRL: valorME * taxaContratada,
      banco: hedge.banco,
      documentoVinculado: hedge.documentoVinculado || activeOperation?.id,
      statusOriginal: hedge.status || 'CONTRATADO',
      ajustePrevistoBRL: toNumber(hedge.ajusteDerivativo || hedge.ajusteNDF),
    });
  });

  return items.sort((a, b) => String(a.vencimento || '').localeCompare(String(b.vencimento || '')));
}

function calculateFechamento(item, form) {
  if (!item) {
    return {
      taxaLiquidacao: 0,
      despesasBRL: 0,
      valorContratadoBRL: 0,
      valorLiquidadoBRL: 0,
      variacaoBRL: 0,
      ajusteFinanceiroBRL: 0,
      impactoCaixaBRL: 0,
    };
  }

  const taxaLiquidacao = toNumber(form.taxaLiquidacao);
  const despesasBRL = toNumber(form.despesasBRL);
  const valorME = toNumber(item.valorME);
  const taxaContratada = toNumber(item.taxaContratada);
  const valorContratadoBRL = toNumber(item.valorContratadoBRL) || valorME * taxaContratada;
  const valorMercadoBRL = valorME * taxaLiquidacao;
  const variacaoBRL = valorMercadoBRL - valorContratadoBRL;
  const ajusteFinanceiroBRL = item.tipoOrigem === 'HEDGE'
    ? (item.fluxo === 'SAIDA'
      ? (taxaLiquidacao - taxaContratada) * valorME
      : (taxaContratada - taxaLiquidacao) * valorME)
    : variacaoBRL;
  const valorLiquidadoBRL = item.tipoOrigem === 'HEDGE' ? ajusteFinanceiroBRL : valorMercadoBRL;
  const impactoCaixaBRL = item.tipoOrigem === 'HEDGE'
    ? ajusteFinanceiroBRL - despesasBRL
    : item.fluxo === 'ENTRADA'
    ? valorLiquidadoBRL - despesasBRL
    : -(valorLiquidadoBRL + despesasBRL);

  return {
    taxaLiquidacao,
    despesasBRL,
    valorContratadoBRL,
    valorLiquidadoBRL,
    variacaoBRL,
    ajusteFinanceiroBRL,
    impactoCaixaBRL,
  };
}

export default function CambioModule({ activeEmpresa, activeOperation, saveDocument, addOperationEvent }) {
  const [tab, setTab] = useState('cotacoes');
  const [convertFrom, setConvertFrom] = useState('USD');
  const [convertAmount, setConvertAmount] = useState('1000');
  const [contratos, setContratos] = useState([...sampleContratos]);
  const [showNovoContrato, setShowNovoContrato] = useState(false);
  const [novoContrato, setNovoContrato] = useState({
    tipo: 'PRONTO', moeda: 'USD', valor: '', taxaNegociada: '', banco: '', prazo: '', empresa: '',
  });
  const [contratoError, setContratoError] = useState('');
  const [showLiquidacaoModal, setShowLiquidacaoModal] = useState(false);
  const [contratoParaLiquidar, setContratoParaLiquidar] = useState(null);
  const [liquidacaoForm, setLiquidacaoForm] = useState({ taxaLiquidacao: '', dataLiquidacao: '', despesasBRL: '', observacoes: '' });
  const [liquidacaoError, setLiquidacaoError] = useState('');
  const [operacionalForm, setOperacionalForm] = useState(() => buildInitialOperationalForm(activeOperation));
  const [operacionalError, setOperacionalError] = useState('');
  const [operacoesCambio, setOperacoesCambio] = useState([]);
  const [fechamentosLocais, setFechamentosLocais] = useState([]);

  useEffect(() => {
    setOperacionalForm(buildInitialOperationalForm(activeOperation));
    setOperacionalError('');
  }, [activeOperation?.id]);

  const getLatestRate = (moeda) => {
    return getLatestPTAX(moeda);
  };

  const getPreviousRate = (moeda) => {
    const c = cotacoesPTAX.find(item => item.moeda === moeda);
    if (!c || c.historico.length < 2) return null;
    return c.historico[c.historico.length - 2];
  };

  const getVariacao = (moeda) => {
    const latest = getLatestRate(moeda);
    const prev = getPreviousRate(moeda);
    if (!latest || !prev) return 0;
    return ((latest.venda - prev.venda) / prev.venda * 100);
  };

  const calculoOperacional = useMemo(() => calculateOperational(operacionalForm), [operacionalForm]);
  const operacoesRegistradas = useMemo(() => {
    return mergeOperationalOperations(getStoredOperational(activeOperation), operacoesCambio, activeOperation?.id);
  }, [activeOperation, operacoesCambio]);
  const fechamentosRegistrados = useMemo(() => {
    return mergeFechamentos(getStoredFechamentos(activeOperation), fechamentosLocais, activeOperation?.id);
  }, [activeOperation, fechamentosLocais]);
  const itensFechamento = useMemo(() => {
    return buildFechamentoItems(activeOperation, operacoesRegistradas).map(item => {
      const fechamento = getClosingRecord(item, fechamentosRegistrados);
      return {
        ...item,
        fechamento,
        status: fechamento ? 'LIQUIDADO' : item.statusOriginal,
      };
    });
  }, [activeOperation, fechamentosRegistrados, operacoesRegistradas]);
  const itensAbertos = useMemo(() => {
    return itensFechamento.filter(item => item.status !== 'LIQUIDADO');
  }, [itensFechamento]);
  const calculoLiquidacao = useMemo(() => {
    return calculateFechamento(contratoParaLiquidar, liquidacaoForm);
  }, [contratoParaLiquidar, liquidacaoForm]);
  const modalidadeAtual = MODALIDADES_OPERACIONAIS[operacionalForm.modalidade];

  const Sparkline = ({ historico }) => {
    if (!historico || historico.length < 7) return null;
    const last7 = historico.slice(-7);
    const values = last7.map(h => h.venda);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const range = max - min || 1;
    return (
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 2, height: 24 }}>
        {values.map((v, i) => {
          const height = ((v - min) / range) * 20 + 4;
          const isLast = i === values.length - 1;
          return (
            <div key={i} style={{
              width: 4, height, borderRadius: 1,
              background: isLast ? '#1351B4' : (v >= values[0] ? '#168821' : '#E52207'),
              opacity: 0.5 + (i / values.length) * 0.5,
            }} />
          );
        })}
      </div>
    );
  };

  const updateOperacionalField = (field, value) => {
    setOperacionalForm(prev => {
      const next = { ...prev, [field]: value };

      if (field === 'modalidade') {
        const defaults = MODALIDADES_OPERACIONAIS[value];
        next.prazoDias = String(defaults.prazoDias);
        next.jurosAno = String(defaults.jurosAno);
        next.iofPercentual = String(defaults.iofPercentual);
      }

      if (field === 'moeda') {
        const ptax = getLatestPTAX(value)?.venda;
        next.taxaCambio = ptax ? ptax.toFixed(4) : '';
      }

      return next;
    });
  };

  const registrarContrato = () => {
    setContratoError('');
    const numero = gerarNumeroContrato();
    const taxaDigitada = parseFloat(novoContrato.taxaNegociada);
    const ptax = getLatestRate(novoContrato.moeda)?.venda;
    const taxa = (isFinite(taxaDigitada) && taxaDigitada > 0) ? taxaDigitada : ptax;
    if (!taxa) {
      setContratoError('Taxa inválida e PTAX indisponível. Informe a taxa de câmbio manualmente.');
      return;
    }
    const valor = parseFloat(novoContrato.valor) || 0;
    const novo = {
      numero,
      tipo: novoContrato.tipo,
      data: new Date().toISOString().slice(0, 10),
      banco: novoContrato.banco || 'Banco do Brasil S.A.',
      moeda: novoContrato.moeda,
      valor: valor,
      taxaNegociada: taxa,
      valorBRL: parseFloat((valor * taxa).toFixed(2)),
      prazo: novoContrato.prazo || 'D+2',
      vencimento: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
      status: 'VIGENTE',
      vinculoDUE: null,
      empresa: novoContrato.empresa || activeEmpresa?.razaoSocial || 'Empresa do Simulador',
    };
    setContratos(prev => [novo, ...prev]);
    saveDocument?.('contratoCambio', novo);
    addOperationEvent?.({
      tipo: 'CAMBIO',
      descricao: `Contrato de câmbio ${numero} registrado na operação ${activeOperation?.id || 'atual'}.`,
    });
    setShowNovoContrato(false);
    setNovoContrato({ tipo: 'PRONTO', moeda: 'USD', valor: '', taxaNegociada: '', banco: '', prazo: '', empresa: '' });
  };

  const registrarOperacaoCambio = () => {
    setOperacionalError('');

    if (!activeOperation) {
      setOperacionalError('Crie ou selecione uma operação antes de registrar ACC/ACE/FINIMP.');
      return;
    }

    if (calculoOperacional.valorME <= 0) {
      setOperacionalError('Informe um valor em moeda estrangeira maior que zero.');
      return;
    }

    if (calculoOperacional.taxaCambio <= 0) {
      setOperacionalError('Informe uma taxa de câmbio válida ou selecione uma moeda com PTAX disponível.');
      return;
    }

    const numero = `${operacionalForm.modalidade}-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`;
    const operacao = {
      id: `${numero}-${activeOperation.id}`,
      numero,
      tipo: operacionalForm.modalidade,
      natureza: modalidadeAtual.natureza,
      data: new Date().toISOString().slice(0, 10),
      vencimento: addDays(calculoOperacional.prazoDias),
      moeda: operacionalForm.moeda,
      valorME: parseFloat(calculoOperacional.valorME.toFixed(2)),
      taxaCambio: parseFloat(calculoOperacional.taxaCambio.toFixed(4)),
      valorBRL: parseFloat(calculoOperacional.valorBRL.toFixed(2)),
      prazoDias: calculoOperacional.prazoDias,
      jurosAno: calculoOperacional.jurosAno,
      iofPercentual: calculoOperacional.iofPercentual,
      juros: parseFloat(calculoOperacional.juros.toFixed(2)),
      iof: parseFloat(calculoOperacional.iof.toFixed(2)),
      custoFinanceiro: parseFloat(calculoOperacional.custoFinanceiro.toFixed(2)),
      valorLiquido: parseFloat(calculoOperacional.valorLiquido.toFixed(2)),
      banco: operacionalForm.banco || 'Banco do Brasil S.A.',
      documentoVinculado: operacionalForm.documentoVinculado || activeOperation.id,
      observacoes: operacionalForm.observacoes,
      status: 'VIGENTE',
      operationId: activeOperation.id,
    };

    setOperacoesCambio(prev => [operacao, ...prev]);
    saveDocument?.('financiamentoCambio', operacao, { append: true });
    addOperationEvent?.({
      tipo: 'CAMBIO',
      descricao: `${operacao.tipo} ${operacao.numero} registrado para ${formatME(operacao.valorME, operacao.moeda)} na operação ${activeOperation.id}.`,
    });
  };

  const abrirLiquidacao = (item) => {
    const ptax = getLatestRate(item.moeda || 'USD')?.venda;
    setContratoParaLiquidar(item);
    setLiquidacaoForm({
      taxaLiquidacao: ptax ? ptax.toFixed(4) : '',
      dataLiquidacao: new Date().toISOString().slice(0, 10),
      despesasBRL: '0',
      observacoes: '',
    });
    setLiquidacaoError('');
    setShowLiquidacaoModal(true);
  };

  const confirmarLiquidacao = () => {
    if (!contratoParaLiquidar) return;
    if (!activeOperation) {
      setLiquidacaoError('Selecione uma operação antes de liquidar câmbio.');
      return;
    }
    if (!liquidacaoForm.dataLiquidacao) {
      setLiquidacaoError('Informe a data de liquidação.');
      return;
    }
    if (calculoLiquidacao.taxaLiquidacao <= 0) {
      setLiquidacaoError('Informe a taxa PTAX de liquidação (valor positivo).');
      return;
    }
    if (toNumber(contratoParaLiquidar.valorME) <= 0) {
      setLiquidacaoError('O item selecionado não possui valor em moeda estrangeira válido.');
      return;
    }

    const numero = `FECH-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`;
    const fechamento = {
      id: `${numero}-${activeOperation.id}`,
      numero,
      origemId: getClosingOriginKey(contratoParaLiquidar),
      origemNumero: contratoParaLiquidar.numero,
      tipoOrigem: contratoParaLiquidar.tipoOrigem,
      tipoOperacao: contratoParaLiquidar.tipoOperacao,
      fluxo: contratoParaLiquidar.fluxo,
      dataContratacao: contratoParaLiquidar.dataContratacao,
      dataLiquidacao: liquidacaoForm.dataLiquidacao,
      vencimentoOriginal: contratoParaLiquidar.vencimento,
      moeda: contratoParaLiquidar.moeda,
      valorME: parseFloat(toNumber(contratoParaLiquidar.valorME).toFixed(2)),
      taxaContratada: parseFloat(toNumber(contratoParaLiquidar.taxaContratada).toFixed(4)),
      taxaLiquidacao: parseFloat(calculoLiquidacao.taxaLiquidacao.toFixed(4)),
      valorContratadoBRL: parseFloat(calculoLiquidacao.valorContratadoBRL.toFixed(2)),
      valorLiquidadoBRL: parseFloat(calculoLiquidacao.valorLiquidadoBRL.toFixed(2)),
      variacaoBRL: parseFloat(calculoLiquidacao.variacaoBRL.toFixed(2)),
      ajusteFinanceiroBRL: parseFloat(calculoLiquidacao.ajusteFinanceiroBRL.toFixed(2)),
      despesasBRL: parseFloat(calculoLiquidacao.despesasBRL.toFixed(2)),
      impactoCaixaBRL: parseFloat(calculoLiquidacao.impactoCaixaBRL.toFixed(2)),
      banco: contratoParaLiquidar.banco || 'Banco negociador',
      documentoVinculado: contratoParaLiquidar.documentoVinculado || activeOperation.id,
      status: 'LIQUIDADO',
      observacoes: liquidacaoForm.observacoes,
      operationId: activeOperation.id,
    };

    setFechamentosLocais(prev => [fechamento, ...prev]);
    setContratos(prev => prev.map(c => (
      c.numero === contratoParaLiquidar.numero ? { ...c, status: 'LIQUIDADO' } : c
    )));
    setOperacoesCambio(prev => prev.map(op => (
      (op.id || op.numero) === contratoParaLiquidar.id ? { ...op, status: 'LIQUIDADO' } : op
    )));
    saveDocument?.('fechamentoCambio', fechamento, { append: true });
    addOperationEvent?.({
      tipo: 'CAMBIO',
      descricao: `Fechamento ${fechamento.numero} liquidou ${fechamento.tipoOrigem} ${fechamento.origemNumero}. Taxa contratada: ${fechamento.taxaContratada.toFixed(4)} / Taxa liquidação: ${fechamento.taxaLiquidacao.toFixed(4)} / Caixa: ${brlFormatter.format(fechamento.impactoCaixaBRL)}.`,
    });
    setShowLiquidacaoModal(false);
    setContratoParaLiquidar(null);
  };

  const convertResult = () => {
    const rate = getLatestRate(convertFrom);
    if (!rate || !convertAmount) return 0;
    return parseFloat(convertAmount) * rate.venda;
  };

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#071D41' }}>Câmbio e Contratos</h2>
          <p style={{ fontSize: 13, color: '#888', marginTop: 4 }}>Cotações PTAX de referência, contratos, financiamentos e hedge cambial</p>
          {activeOperation && (
            <div style={{ fontSize: 12, color: '#555', marginTop: 6 }}>
              Operação vinculada: <strong>{activeOperation.id}</strong> - {activeEmpresa?.razaoSocial || 'empresa não definida'}
            </div>
          )}
        </div>
      </div>

      <div className="gov-tabs" style={{ marginBottom: 16 }}>
        <button className={`gov-tab ${tab === 'cotacoes' ? 'active' : ''}`} onClick={() => setTab('cotacoes')}>
          <TrendingUp size={16} /> Cotações PTAX
        </button>
        <button className={`gov-tab ${tab === 'conversor' ? 'active' : ''}`} onClick={() => setTab('conversor')}>
          <DollarSign size={16} /> Conversor
        </button>
        <button className={`gov-tab ${tab === 'contratos' ? 'active' : ''}`} onClick={() => setTab('contratos')}>
          <FileText size={16} /> Contratos de Câmbio
        </button>
        <button className={`gov-tab ${tab === 'operacional' ? 'active' : ''}`} onClick={() => setTab('operacional')}>
          <ArrowRight size={16} /> ACC/ACE/FINIMP
        </button>
        <button className={`gov-tab ${tab === 'hedge' ? 'active' : ''}`} onClick={() => setTab('hedge')}>
          <TrendingDown size={16} /> Hedge/NDF
        </button>
        <button className={`gov-tab ${tab === 'tipos' ? 'active' : ''}`} onClick={() => setTab('tipos')}>
          <FileText size={16} /> Tipos de Contrato
        </button>
        <button className={`gov-tab ${tab === 'fechamento' ? 'active' : ''}`} onClick={() => setTab('fechamento')}>
          <Lock size={16} /> Fechamento
        </button>
      </div>

      {tab === 'cotacoes' && (
        <div>
          <div className="gov-alert gov-alert-info" style={{ marginBottom: 16 }}>
            <span>Cotações de referência para análise financeira. Baseadas em taxas PTAX aproximadas.</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 12 }}>
            {cotacoesPTAX.map(cot => {
              const latest = getLatestRate(cot.moeda);
              const variacao = getVariacao(cot.moeda);
              const isPositive = variacao >= 0;
              return (
                <div key={cot.moeda} className="gov-card" style={{ padding: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                    <div>
                      <div style={{ fontSize: 22, fontWeight: 800, color: '#071D41' }}>{cot.moeda}</div>
                      <div style={{ fontSize: 12, color: '#888' }}>{cot.nome}</div>
                    </div>
                    <Sparkline historico={cot.historico} />
                  </div>
                  <div style={{ display: 'flex', gap: 16, marginBottom: 8 }}>
                    <div>
                      <div style={{ fontSize: 10, color: '#888', textTransform: 'uppercase' }}>Compra</div>
                      <div style={{ fontSize: 16, fontWeight: 700, color: '#333' }}>R$ {latest?.compra?.toFixed(4)}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 10, color: '#888', textTransform: 'uppercase' }}>Venda</div>
                      <div style={{ fontSize: 16, fontWeight: 700, color: '#333' }}>R$ {latest?.venda?.toFixed(4)}</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: isPositive ? '#168821' : '#E52207' }}>
                    {isPositive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                    {isPositive ? '+' : ''}{variacao.toFixed(2)}% hoje
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'conversor' && (
        <div className="gov-card">
          <div className="gov-card-header"><h3>Conversor de Moedas</h3></div>
          <div className="gov-card-body">
            <div className="gov-form-row cols-3">
              <div className="gov-field">
                <label className="gov-label">Valor em moeda estrangeira</label>
                <input type="number" className="gov-input" value={convertAmount}
                  onChange={e => setConvertAmount(e.target.value)} placeholder="1000" />
              </div>
              <div className="gov-field">
                <label className="gov-label">Moeda de origem</label>
                <select className="gov-input" value={convertFrom} onChange={e => setConvertFrom(e.target.value)}>
                  {cotacoesPTAX.map(c => <option key={c.moeda} value={c.moeda}>{c.moeda} - {c.nome}</option>)}
                </select>
              </div>
              <div className="gov-field">
                <label className="gov-label">Resultado em BRL (R$)</label>
                <div style={{ fontSize: 28, fontWeight: 800, color: '#168821', padding: '8px 0' }}>
                  {brlFormatter.format(convertResult())}
                </div>
              </div>
            </div>
            <div style={{ marginTop: 16, padding: 12, background: '#F8FAFB', borderRadius: 8, fontSize: 13, color: '#555' }}>
              <strong>Taxa PTAX Venda utilizada:</strong> R$ {getLatestRate(convertFrom)?.venda?.toFixed(4) || '-'} por 1 {convertFrom}
              <br />
              <span style={{ fontSize: 11, color: '#888' }}>Data: {getLatestRate(convertFrom)?.data || '-'} | Taxa de referência</span>
            </div>
          </div>
        </div>
      )}

      {tab === 'contratos' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12 }}>
            <button className="gov-btn gov-btn-primary" onClick={() => setShowNovoContrato(true)}>
              + Novo Contrato de Câmbio
            </button>
          </div>
          <div className="gov-card">
            <table className="gov-table">
              <thead>
                <tr>
                  <th>No Contrato</th>
                  <th>Tipo</th>
                  <th>Data</th>
                  <th>Banco</th>
                  <th>Moeda</th>
                  <th>Valor</th>
                  <th>Taxa</th>
                  <th>Valor BRL</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {contratos.map(c => (
                  <tr key={c.numero}>
                    <td style={{ fontFamily: 'monospace', fontWeight: 600, color: '#1351B4' }}>{c.numero}</td>
                    <td><span className="gov-badge gov-badge-info">{c.tipo}</span></td>
                    <td>{new Date(c.data).toLocaleDateString('pt-BR')}</td>
                    <td style={{ fontSize: 12 }}>{c.banco}</td>
                    <td style={{ fontWeight: 700 }}>{c.moeda}</td>
                    <td style={{ fontWeight: 600 }}>{parseFloat(c.valor).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
                    <td style={{ fontFamily: 'monospace' }}>{c.taxaNegociada?.toFixed(4)}</td>
                    <td style={{ fontWeight: 700, color: '#168821' }}>{brlFormatter.format(parseFloat(c.valorBRL || 0))}</td>
                    <td>
                      <span className={`gov-badge ${c.status === 'VIGENTE' ? 'gov-badge-success' : c.status === 'LIQUIDADO' ? 'gov-badge-neutral' : 'gov-badge-warning'}`}>
                        {c.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {showNovoContrato && (
            <div className="gov-modal-overlay" onClick={() => setShowNovoContrato(false)}>
              <div className="gov-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 560 }}>
                <div className="gov-modal-header">
                  <h3>Novo Contrato de Câmbio</h3>
                  <button className="gov-modal-close" onClick={() => setShowNovoContrato(false)}>x</button>
                </div>
                <div className="gov-modal-body">
                  <div className="gov-form-row cols-2">
                    <div className="gov-field">
                      <label className="gov-label gov-label-req">Tipo de Contrato</label>
                      <select className="gov-input" value={novoContrato.tipo}
                        onChange={e => setNovoContrato(p => ({ ...p, tipo: e.target.value }))}>
                        {tiposContratoCambioExpandidos.map(t => <option key={t.code} value={t.code}>{t.nome}</option>)}
                      </select>
                    </div>
                    <div className="gov-field">
                      <label className="gov-label gov-label-req">Moeda</label>
                      <select className="gov-input" value={novoContrato.moeda}
                        onChange={e => setNovoContrato(p => ({ ...p, moeda: e.target.value }))}>
                        {cotacoesPTAX.map(c => <option key={c.moeda} value={c.moeda}>{c.moeda} - {c.nome}</option>)}
                      </select>
                    </div>
                  </div>
                  <div className="gov-form-row cols-2">
                    <div className="gov-field">
                      <label className="gov-label gov-label-req">Valor em ME</label>
                      <input type="number" className="gov-input" placeholder="50000.00"
                        value={novoContrato.valor} onChange={e => setNovoContrato(p => ({ ...p, valor: e.target.value }))} />
                    </div>
                    <div className="gov-field">
                      <label className="gov-label">Taxa Negociada (R$)</label>
                      <input type="number" className="gov-input" step="0.0001"
                        placeholder={getLatestRate(novoContrato.moeda)?.venda?.toFixed(4) || 'PTAX'}
                        value={novoContrato.taxaNegociada}
                        onChange={e => setNovoContrato(p => ({ ...p, taxaNegociada: e.target.value }))} />
                      <div className="gov-field-hint">Deixe vazio para usar PTAX venda atual</div>
                    </div>
                  </div>
                  <div className="gov-form-row cols-2">
                    <div className="gov-field">
                      <label className="gov-label">Banco</label>
                      <select className="gov-input" value={novoContrato.banco}
                        onChange={e => setNovoContrato(p => ({ ...p, banco: e.target.value }))}>
                        <option value="">Selecione...</option>
                        {BANCOS_CAMBIO.map(banco => <option key={banco}>{banco}</option>)}
                      </select>
                    </div>
                    <div className="gov-field">
                      <label className="gov-label">Prazo</label>
                      <input className="gov-input" placeholder="Ex: D+2, 90 dias, 180 dias"
                        value={novoContrato.prazo} onChange={e => setNovoContrato(p => ({ ...p, prazo: e.target.value }))} />
                    </div>
                  </div>
                  <div className="gov-field">
                    <label className="gov-label">Empresa</label>
                    <input className="gov-input" placeholder="Nome da empresa"
                      value={novoContrato.empresa || activeEmpresa?.razaoSocial || ''}
                      onChange={e => setNovoContrato(p => ({ ...p, empresa: e.target.value }))} />
                  </div>
                </div>
                {contratoError && (
                  <div className="gov-alert gov-alert-danger" style={{ margin: '0 0 8px' }}>
                    <span>{contratoError}</span>
                  </div>
                )}
                <div className="gov-modal-footer">
                  <button className="gov-btn gov-btn-secondary" onClick={() => { setShowNovoContrato(false); setContratoError(''); }}>Cancelar</button>
                  <button className="gov-btn gov-btn-primary" onClick={registrarContrato}>Registrar Contrato</button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'operacional' && (
        <div>
          <div className="gov-alert gov-alert-info" style={{ marginBottom: 16 }}>
            <span>Use esta aba para estruturar ACC/ACE na exportação e FINIMP na importação. Os valores ficam salvos na operação ativa.</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12, marginBottom: 16 }}>
            {Object.entries(MODALIDADES_OPERACIONAIS).map(([code, modalidade]) => (
              <button
                key={code}
                type="button"
                className="gov-card"
                onClick={() => updateOperacionalField('modalidade', code)}
                style={{
                  textAlign: 'left',
                  padding: 16,
                  border: operacionalForm.modalidade === code ? '2px solid #1351B4' : '1px solid #dfe5ef',
                  background: operacionalForm.modalidade === code ? '#F0F6FF' : '#fff',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 8 }}>
                  <strong style={{ color: '#071D41' }}>{modalidade.nome}</strong>
                  <span className="gov-badge gov-badge-info">{code}</span>
                </div>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#555', marginBottom: 6 }}>{modalidade.titulo}</div>
                <p style={{ fontSize: 12, color: '#555', lineHeight: 1.5, margin: 0 }}>{modalidade.descricao}</p>
              </button>
            ))}
          </div>

          <div className="gov-card" style={{ marginBottom: 16 }}>
            <div className="gov-card-header">
              <h3>Estruturação operacional - {modalidadeAtual.nome}</h3>
              <button className="gov-btn gov-btn-secondary gov-btn-sm" onClick={() => setOperacionalForm(buildInitialOperationalForm(activeOperation))}>
                <RefreshCw size={14} /> Recarregar sugestões
              </button>
            </div>
            <div className="gov-card-body">
              <div className="gov-form-row cols-3">
                <div className="gov-field">
                  <label className="gov-label">Modalidade</label>
                  <select className="gov-input" value={operacionalForm.modalidade} onChange={e => updateOperacionalField('modalidade', e.target.value)}>
                    {Object.keys(MODALIDADES_OPERACIONAIS).map(code => <option key={code} value={code}>{code} - {MODALIDADES_OPERACIONAIS[code].titulo}</option>)}
                  </select>
                </div>
                <div className="gov-field">
                  <label className="gov-label">Moeda</label>
                  <select className="gov-input" value={operacionalForm.moeda} onChange={e => updateOperacionalField('moeda', e.target.value)}>
                    {cotacoesPTAX.map(c => <option key={c.moeda} value={c.moeda}>{c.moeda} - {c.nome}</option>)}
                  </select>
                </div>
                <div className="gov-field">
                  <label className="gov-label">Valor em moeda estrangeira</label>
                  <input type="number" className="gov-input" value={operacionalForm.valorME}
                    onChange={e => updateOperacionalField('valorME', e.target.value)} placeholder="50000.00" />
                </div>
              </div>

              <div className="gov-form-row cols-3">
                <div className="gov-field">
                  <label className="gov-label">Taxa de câmbio</label>
                  <input type="number" step="0.0001" className="gov-input" value={operacionalForm.taxaCambio}
                    onChange={e => updateOperacionalField('taxaCambio', e.target.value)} />
                  <div className="gov-field-hint">PTAX venda sugerida: {getLatestRate(operacionalForm.moeda)?.venda?.toFixed(4) || '-'}</div>
                </div>
                <div className="gov-field">
                  <label className="gov-label">Prazo em dias</label>
                  <input type="number" className="gov-input" value={operacionalForm.prazoDias}
                    onChange={e => updateOperacionalField('prazoDias', e.target.value)} />
                </div>
                <div className="gov-field">
                  <label className="gov-label">Juros ao ano (%)</label>
                  <input type="number" step="0.01" className="gov-input" value={operacionalForm.jurosAno}
                    onChange={e => updateOperacionalField('jurosAno', e.target.value)} />
                </div>
              </div>

              <div className="gov-form-row cols-3">
                <div className="gov-field">
                  <label className="gov-label">IOF (%)</label>
                  <input type="number" step="0.01" className="gov-input" value={operacionalForm.iofPercentual}
                    onChange={e => updateOperacionalField('iofPercentual', e.target.value)} />
                </div>
                <div className="gov-field">
                  <label className="gov-label">Banco</label>
                  <select className="gov-input" value={operacionalForm.banco} onChange={e => updateOperacionalField('banco', e.target.value)}>
                    {BANCOS_CAMBIO.map(banco => <option key={banco}>{banco}</option>)}
                  </select>
                </div>
                <div className="gov-field">
                  <label className="gov-label">Documento vinculado</label>
                  <input className="gov-input" value={operacionalForm.documentoVinculado}
                    onChange={e => updateOperacionalField('documentoVinculado', e.target.value)} placeholder="DU-E, DUIMP, Invoice, PO..." />
                </div>
              </div>

              <div className="gov-field">
                <label className="gov-label">Observações</label>
                <textarea className="gov-input" rows={2} value={operacionalForm.observacoes}
                  onChange={e => updateOperacionalField('observacoes', e.target.value)}
                  placeholder="Ex: linha aprovada pelo banco, embarque previsto, documentos pendentes..." />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, marginTop: 16 }}>
                <div style={{ padding: 14, background: '#F8FAFB', borderRadius: 8 }}>
                  <div style={{ fontSize: 12, color: '#555' }}>Principal convertido</div>
                  <strong style={{ fontSize: 18, color: '#071D41' }}>{brlFormatter.format(calculoOperacional.valorBRL)}</strong>
                </div>
                <div style={{ padding: 14, background: '#F8FAFB', borderRadius: 8 }}>
                  <div style={{ fontSize: 12, color: '#555' }}>Juros estimados</div>
                  <strong style={{ fontSize: 18, color: '#E52207' }}>{brlFormatter.format(calculoOperacional.juros)}</strong>
                </div>
                <div style={{ padding: 14, background: '#F8FAFB', borderRadius: 8 }}>
                  <div style={{ fontSize: 12, color: '#555' }}>IOF estimado</div>
                  <strong style={{ fontSize: 18, color: '#E52207' }}>{brlFormatter.format(calculoOperacional.iof)}</strong>
                </div>
                <div style={{ padding: 14, background: '#E6F4EA', borderRadius: 8 }}>
                  <div style={{ fontSize: 12, color: '#555' }}>{operacionalForm.modalidade === 'FINIMP' ? 'Desembolso futuro estimado' : 'Crédito líquido estimado'}</div>
                  <strong style={{ fontSize: 18, color: '#168821' }}>{brlFormatter.format(calculoOperacional.valorLiquido)}</strong>
                </div>
              </div>

              {operacionalError && (
                <div className="gov-alert gov-alert-danger" style={{ marginTop: 16 }}>
                  <span>{operacionalError}</span>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
                <button className="gov-btn gov-btn-primary" onClick={registrarOperacaoCambio}>
                  Registrar {operacionalForm.modalidade} na operação
                </button>
              </div>
            </div>
          </div>

          <div className="gov-card">
            <div className="gov-card-header">
              <h3>Financiamentos vinculados à operação</h3>
            </div>
            {operacoesRegistradas.length > 0 ? (
              <table className="gov-table">
                <thead>
                  <tr>
                    <th>Número</th>
                    <th>Tipo</th>
                    <th>Documento</th>
                    <th>Banco</th>
                    <th>Valor ME</th>
                    <th>Valor BRL</th>
                    <th>Vencimento</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {operacoesRegistradas.map(op => (
                    <tr key={op.id || op.numero}>
                      <td style={{ fontFamily: 'monospace', fontWeight: 700, color: '#1351B4' }}>{op.numero}</td>
                      <td><span className="gov-badge gov-badge-info">{op.tipo}</span></td>
                      <td style={{ fontSize: 12 }}>{op.documentoVinculado || '-'}</td>
                      <td style={{ fontSize: 12 }}>{op.banco}</td>
                      <td style={{ fontWeight: 700 }}>{formatME(op.valorME, op.moeda)}</td>
                      <td style={{ fontWeight: 700, color: '#168821' }}>{brlFormatter.format(toNumber(op.valorBRL))}</td>
                      <td>{new Date(`${op.vencimento}T12:00:00`).toLocaleDateString('pt-BR')}</td>
                      <td><span className="gov-badge gov-badge-success">{op.status || 'VIGENTE'}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div style={{ padding: 24, color: '#888', textAlign: 'center' }}>
                Nenhum ACC, ACE ou FINIMP registrado para a operação ativa.
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'hedge' && (
        <HedgeCalculator
          activeOperation={activeOperation}
          saveDocument={saveDocument}
          addOperationEvent={addOperationEvent}
        />
      )}

      {tab === 'fechamento' && (
        <div>
          <div className="gov-alert gov-alert-info" style={{ marginBottom: 16 }}>
            <Lock size={18} />
            <span>Fechamento separa a contratação cambial da liquidação financeira. Aqui você baixa contratos, ACC/ACE/FINIMP e hedges contra uma taxa de liquidação.</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, marginBottom: 16 }}>
            <div className="gov-card" style={{ padding: 16 }}>
              <div style={{ fontSize: 12, color: '#555' }}>Itens contratados</div>
              <strong style={{ fontSize: 22, color: '#071D41' }}>{itensFechamento.length}</strong>
            </div>
            <div className="gov-card" style={{ padding: 16 }}>
              <div style={{ fontSize: 12, color: '#555' }}>Abertos para liquidação</div>
              <strong style={{ fontSize: 22, color: '#E52207' }}>{itensAbertos.length}</strong>
            </div>
            <div className="gov-card" style={{ padding: 16 }}>
              <div style={{ fontSize: 12, color: '#555' }}>Liquidações registradas</div>
              <strong style={{ fontSize: 22, color: '#168821' }}>{fechamentosRegistrados.length}</strong>
            </div>
          </div>

          <div className="gov-card" style={{ marginBottom: 16 }}>
            <div className="gov-card-header">
              <h3>Contratação x liquidação</h3>
            </div>
            {itensFechamento.length > 0 ? (
              <table className="gov-table">
                <thead>
                  <tr>
                    <th>Origem</th>
                    <th>Documento</th>
                    <th>Banco</th>
                    <th>Valor ME</th>
                    <th>Taxa contratada</th>
                    <th>Valor contratado</th>
                    <th>Vencimento</th>
                    <th>Status</th>
                    <th>Ação</th>
                  </tr>
                </thead>
                <tbody>
                  {itensFechamento.map(item => (
                    <tr key={item.id}>
                      <td>
                        <span className={`gov-badge ${item.tipoOrigem === 'HEDGE' ? 'gov-badge-purple' : item.tipoOrigem === 'FINANCIAMENTO' ? 'gov-badge-info' : 'gov-badge-neutral'}`}>
                          {item.tipoOrigem}
                        </span>
                        <div style={{ fontSize: 11, color: '#555', marginTop: 4 }}>{item.tipoOperacao}</div>
                      </td>
                      <td style={{ fontFamily: 'monospace', fontWeight: 700, color: '#1351B4' }}>{item.numero}</td>
                      <td style={{ fontSize: 12 }}>{item.banco || '-'}</td>
                      <td style={{ fontWeight: 700 }}>{formatME(item.valorME, item.moeda)}</td>
                      <td style={{ fontFamily: 'monospace' }}>{toNumber(item.taxaContratada).toFixed(4)}</td>
                      <td style={{ fontWeight: 700 }}>{brlFormatter.format(toNumber(item.valorContratadoBRL))}</td>
                      <td>{item.vencimento ? new Date(`${item.vencimento}T12:00:00`).toLocaleDateString('pt-BR') : '-'}</td>
                      <td>
                        <span className={`gov-badge ${item.status === 'LIQUIDADO' ? 'gov-badge-success' : 'gov-badge-warning'}`}>
                          {item.status === 'LIQUIDADO' ? 'LIQUIDADO' : 'A LIQUIDAR'}
                        </span>
                      </td>
                      <td>
                        {item.status === 'LIQUIDADO' ? (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: '#168821', fontSize: 12, fontWeight: 700 }}>
                            <CheckCircle2 size={14} /> Baixado
                          </span>
                        ) : (
                          <button className="gov-btn gov-btn-sm gov-btn-primary" onClick={() => abrirLiquidacao(item)}>
                            Liquidar
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div style={{ padding: 28, textAlign: 'center', color: '#888' }}>
                <AlertTriangle size={32} style={{ opacity: 0.35, marginBottom: 8 }} /><br />
                Nenhum contrato, financiamento ou hedge vinculado à operação ativa para liquidar.
              </div>
            )}
          </div>

          <div className="gov-card">
            <div className="gov-card-header">
              <h3>Histórico de fechamentos</h3>
            </div>
            {fechamentosRegistrados.length > 0 ? (
              <table className="gov-table">
                <thead>
                  <tr>
                    <th>Fechamento</th>
                    <th>Origem</th>
                    <th>Data</th>
                    <th>Taxa liquidação</th>
                    <th>Valor liquidado</th>
                    <th>Ajuste</th>
                    <th>Impacto caixa</th>
                  </tr>
                </thead>
                <tbody>
                  {fechamentosRegistrados.map(fechamento => (
                    <tr key={fechamento.id || fechamento.numero}>
                      <td style={{ fontFamily: 'monospace', fontWeight: 700, color: '#1351B4' }}>{fechamento.numero}</td>
                      <td>{fechamento.tipoOrigem} {fechamento.origemNumero}</td>
                      <td>{new Date(`${fechamento.dataLiquidacao}T12:00:00`).toLocaleDateString('pt-BR')}</td>
                      <td style={{ fontFamily: 'monospace' }}>{toNumber(fechamento.taxaLiquidacao).toFixed(4)}</td>
                      <td style={{ fontWeight: 700 }}>{brlFormatter.format(toNumber(fechamento.valorLiquidadoBRL))}</td>
                      <td style={{ fontWeight: 700, color: toNumber(fechamento.ajusteFinanceiroBRL) >= 0 ? '#168821' : '#E52207' }}>
                        {brlFormatter.format(toNumber(fechamento.ajusteFinanceiroBRL))}
                      </td>
                      <td style={{ fontWeight: 800, color: toNumber(fechamento.impactoCaixaBRL) >= 0 ? '#168821' : '#E52207' }}>
                        {brlFormatter.format(toNumber(fechamento.impactoCaixaBRL))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div style={{ padding: 24, color: '#888', textAlign: 'center' }}>
                Nenhuma liquidação registrada ainda.
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'tipos' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 12 }}>
          {tiposContratoCambioExpandidos.map(tipo => (
            <div key={tipo.code} className="gov-card" style={{ padding: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                <h4 style={{ fontSize: 15, fontWeight: 700, color: '#071D41' }}>{tipo.nome}</h4>
                <span className="gov-badge gov-badge-info">{tipo.code}</span>
              </div>
              <p style={{ fontSize: 13, color: '#555', lineHeight: 1.6, marginBottom: 12 }}>{tipo.desc}</p>
              <div style={{ fontSize: 12, display: 'flex', flexDirection: 'column', gap: 4 }}>
                <div><strong>Prazo:</strong> {tipo.prazo}</div>
                <div><strong>Uso comum:</strong> {tipo.usoCom}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showLiquidacaoModal && contratoParaLiquidar && (
        <div className="gov-modal-overlay" onClick={() => setShowLiquidacaoModal(false)}>
          <div className="gov-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 720 }}>
            <div className="gov-modal-header">
              <h3>Liquidar câmbio - {contratoParaLiquidar.numero}</h3>
              <button className="gov-modal-close" onClick={() => setShowLiquidacaoModal(false)}>x</button>
            </div>
            <div className="gov-modal-body">
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12, marginBottom: 16 }}>
                <div style={{ padding: 12, background: '#F8FAFB', borderRadius: 8 }}>
                  <div style={{ fontSize: 11, color: '#555' }}>Origem</div>
                  <strong>{contratoParaLiquidar.tipoOrigem} / {contratoParaLiquidar.tipoOperacao}</strong>
                </div>
                <div style={{ padding: 12, background: '#F8FAFB', borderRadius: 8 }}>
                  <div style={{ fontSize: 11, color: '#555' }}>Fluxo</div>
                  <strong>{contratoParaLiquidar.fluxo === 'ENTRADA' ? 'Entrada de recursos' : 'Saída de recursos'}</strong>
                </div>
                <div style={{ padding: 12, background: '#F8FAFB', borderRadius: 8 }}>
                  <div style={{ fontSize: 11, color: '#555' }}>Valor ME</div>
                  <strong>{formatME(contratoParaLiquidar.valorME, contratoParaLiquidar.moeda)}</strong>
                </div>
                <div style={{ padding: 12, background: '#F8FAFB', borderRadius: 8 }}>
                  <div style={{ fontSize: 11, color: '#555' }}>Taxa contratada</div>
                  <strong>R$ {toNumber(contratoParaLiquidar.taxaContratada).toFixed(4)}</strong>
                </div>
              </div>

              <div className="gov-form-row cols-3">
                <div className="gov-field">
                  <label className="gov-label">Data de liquidação</label>
                  <input
                    type="date"
                    className="gov-input"
                    value={liquidacaoForm.dataLiquidacao}
                    onChange={e => setLiquidacaoForm(prev => ({ ...prev, dataLiquidacao: e.target.value }))}
                  />
                </div>
                <div className="gov-field">
                  <label className="gov-label">Taxa de liquidação</label>
                  <input
                    type="number"
                    step="0.0001"
                    className="gov-input"
                    value={liquidacaoForm.taxaLiquidacao}
                    onChange={e => setLiquidacaoForm(prev => ({ ...prev, taxaLiquidacao: e.target.value }))}
                  />
                  <div className="gov-field-hint">PTAX venda sugerida: {getLatestRate(contratoParaLiquidar.moeda)?.venda?.toFixed(4) || '-'}</div>
                </div>
                <div className="gov-field">
                  <label className="gov-label">Despesas bancárias (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    className="gov-input"
                    value={liquidacaoForm.despesasBRL}
                    onChange={e => setLiquidacaoForm(prev => ({ ...prev, despesasBRL: e.target.value }))}
                  />
                </div>
              </div>

              <div className="gov-field">
                <label className="gov-label">Observações de liquidação</label>
                <textarea
                  className="gov-input"
                  rows={2}
                  value={liquidacaoForm.observacoes}
                  onChange={e => setLiquidacaoForm(prev => ({ ...prev, observacoes: e.target.value }))}
                  placeholder="Ex: liquidação total, divergência de taxa, baixa documental..."
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12, marginTop: 16 }}>
                <div style={{ padding: 12, background: '#F8FAFB', borderRadius: 8 }}>
                  <div style={{ fontSize: 11, color: '#555' }}>Valor contratado</div>
                  <strong>{brlFormatter.format(calculoLiquidacao.valorContratadoBRL)}</strong>
                </div>
                <div style={{ padding: 12, background: '#F8FAFB', borderRadius: 8 }}>
                  <div style={{ fontSize: 11, color: '#555' }}>Valor liquidado</div>
                  <strong>{brlFormatter.format(calculoLiquidacao.valorLiquidadoBRL)}</strong>
                </div>
                <div style={{ padding: 12, background: '#F8FAFB', borderRadius: 8 }}>
                  <div style={{ fontSize: 11, color: '#555' }}>Ajuste financeiro</div>
                  <strong style={{ color: calculoLiquidacao.ajusteFinanceiroBRL >= 0 ? '#168821' : '#E52207' }}>
                    {brlFormatter.format(calculoLiquidacao.ajusteFinanceiroBRL)}
                  </strong>
                </div>
                <div style={{ padding: 12, background: calculoLiquidacao.impactoCaixaBRL >= 0 ? '#E6F4EA' : '#FDEAEA', borderRadius: 8 }}>
                  <div style={{ fontSize: 11, color: '#555' }}>Impacto no caixa</div>
                  <strong style={{ color: calculoLiquidacao.impactoCaixaBRL >= 0 ? '#168821' : '#E52207' }}>
                    {brlFormatter.format(calculoLiquidacao.impactoCaixaBRL)}
                  </strong>
                </div>
              </div>

              {liquidacaoError && (
                <div className="gov-alert gov-alert-danger" style={{ marginTop: 16 }}>
                  <span>{liquidacaoError}</span>
                </div>
              )}
            </div>
            <div className="gov-modal-footer">
              <button className="gov-btn gov-btn-secondary" onClick={() => setShowLiquidacaoModal(false)}>Cancelar</button>
              <button className="gov-btn gov-btn-primary" onClick={confirmarLiquidacao}>
                <CheckCircle2 size={16} /> Confirmar liquidação
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
