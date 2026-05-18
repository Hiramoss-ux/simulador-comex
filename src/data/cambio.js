// ============================================================
// SIMULADOR COMEX — DADOS DE CÂMBIO
// Cotações simuladas, histórico, contratos
// ============================================================

// Gerar variação diária simulada
function gerarCotacaoComVariacao(base, dias) {
  const historico = [];
  let valor = base;
  for (let i = dias; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const variacao = (Math.random() - 0.5) * 0.04 * base; // ±2%
    valor = Math.max(base * 0.9, Math.min(base * 1.1, valor + variacao));
    historico.push({
      data: d.toISOString().slice(0, 10),
      compra: parseFloat((valor - 0.02).toFixed(4)),
      venda: parseFloat((valor + 0.02).toFixed(4)),
    });
  }
  return historico;
}

export const cotacoesPTAX = [
  { moeda: 'USD', nome: 'Dólar Americano', simbolo: '$', base: 5.80, historico: gerarCotacaoComVariacao(5.80, 30) },
  { moeda: 'EUR', nome: 'Euro', simbolo: '€', base: 6.35, historico: gerarCotacaoComVariacao(6.35, 30) },
  { moeda: 'GBP', nome: 'Libra Esterlina', simbolo: '£', base: 7.25, historico: gerarCotacaoComVariacao(7.25, 30) },
  { moeda: 'JPY', nome: 'Iene Japonês (¥100)', simbolo: '¥', base: 3.90, historico: gerarCotacaoComVariacao(3.90, 30) },
  { moeda: 'CNY', nome: 'Yuan Chinês', simbolo: '¥', base: 0.80, historico: gerarCotacaoComVariacao(0.80, 30) },
  { moeda: 'CHF', nome: 'Franco Suíço', simbolo: 'CHF', base: 6.50, historico: gerarCotacaoComVariacao(6.50, 30) },
  { moeda: 'CAD', nome: 'Dólar Canadense', simbolo: 'C$', base: 4.25, historico: gerarCotacaoComVariacao(4.25, 30) },
  { moeda: 'AUD', nome: 'Dólar Australiano', simbolo: 'A$', base: 3.85, historico: gerarCotacaoComVariacao(3.85, 30) },
  { moeda: 'ARS', nome: 'Peso Argentino', simbolo: '$', base: 0.0058, historico: gerarCotacaoComVariacao(0.0058, 30) },
  { moeda: 'KRW', nome: 'Won Sul-Coreano (₩1000)', simbolo: '₩', base: 4.30, historico: gerarCotacaoComVariacao(4.30, 30) },
  { moeda: 'MXN', nome: 'Peso Mexicano', simbolo: '$', base: 0.33, historico: gerarCotacaoComVariacao(0.33, 30) },
  { moeda: 'INR', nome: 'Rúpia Indiana', simbolo: '₹', base: 0.069, historico: gerarCotacaoComVariacao(0.069, 30) },
];

export const tiposContratoCambio = [
  {
    code: 'PRONTO',
    nome: 'Câmbio Pronto (Spot)',
    desc: 'Liquidação em até D+2 (dois dias úteis). Utilizado para operações de curto prazo.',
    prazo: '0-2 dias úteis',
    usoCom: 'Pagamentos imediatos, remessas urgentes'
  },
  {
    code: 'FUTURO',
    nome: 'Câmbio Futuro (Forward)',
    desc: 'Taxa travada para liquidação futura. Protege contra variação cambial.',
    prazo: '3-360 dias',
    usoCom: 'Hedge de operações com prazo de pagamento'
  },
  {
    code: 'ACC',
    nome: 'ACC (Adiantamento sobre Contrato de Câmbio)',
    desc: 'Antecipação de recursos ao exportador ANTES do embarque. O banco adianta o valor em reais da exportação futura.',
    prazo: 'Até 360 dias antes do embarque',
    usoCom: 'Financiamento pré-embarque para exportadores'
  },
  {
    code: 'ACE',
    nome: 'ACE (Adiantamento sobre Cambiais Entregues)',
    desc: 'Antecipação de recursos ao exportador APÓS o embarque, contra apresentação dos documentos de embarque.',
    prazo: 'Até 210 dias após o embarque',
    usoCom: 'Financiamento pós-embarque para exportadores'
  },
  {
    code: 'PA',
    nome: 'Pagamento Antecipado (Importação)',
    desc: 'O importador paga ao exportador antes do embarque da mercadoria.',
    prazo: 'Antes do embarque',
    usoCom: 'Compras diretas, fornecedores que exigem antecipação'
  },
  {
    code: 'RC',
    nome: 'Remessa sem Saque (Clean Collection)',
    desc: 'Remessa de documentos sem letra de câmbio. Pagamento ficasujeito à boa-fé do importador.',
    prazo: 'Conforme negociado',
    usoCom: 'Partes com alto grau de confiança'
  },
];

// Contratos de câmbio de amostra
let contratoCounter = 100;
export function gerarNumeroContrato() {
  contratoCounter++;
  const year = new Date().getFullYear();
  return year + '/' + String(contratoCounter).padStart(6, '0');
}

export const sampleContratos = [
  {
    numero: '2025/000098',
    tipo: 'ACC',
    data: '2025-03-10',
    banco: 'Banco do Brasil S.A.',
    moeda: 'USD',
    valor: 50000.00,
    taxaNegociada: 5.78,
    valorBRL: 289000.00,
    prazo: '180 dias',
    vencimento: '2025-09-06',
    status: 'VIGENTE',
    vinculoDUE: '25BR0000000122-8',
    empresa: 'AGRIBRASIL EXPORTADORA DE GRÃOS LTDA',
  },
  {
    numero: '2025/000099',
    tipo: 'PRONTO',
    data: '2025-02-20',
    banco: 'Itaú Unibanco S.A.',
    moeda: 'EUR',
    valor: 150000.00,
    taxaNegociada: 6.32,
    valorBRL: 948000.00,
    prazo: 'D+2',
    vencimento: '2025-02-22',
    status: 'LIQUIDADO',
    vinculoDUE: null,
    empresa: 'AUTO MOTORS INDUSTRIA BRASILEIRA S/A',
  },
];
