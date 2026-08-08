/**
 * Template real de Purchase Order (order sheet) usado na rotina de um analista
 * de importacao de alimentos.
 *
 * A estrutura, a ordem das secoes e o texto das clausulas vieram de um modelo
 * efetivamente usado em operacao. Identidades de comprador e vendedor sao
 * parametros, nao ficam no codigo: quem usa o simulador injeta a empresa.
 *
 * O objetivo aqui nao e "um PDF bonito", e sim reproduzir o artefato que o
 * analista precisa saber produzir e conferir.
 */

export const PO_SECOES = [
  'cabecalho',
  'partes',
  'preambulo',
  'itens',
  'embarque',
  'pagamento',
  'documentos',
  'remarks',
  'rodape',
];

export const PO_PREAMBULO =
  'This order is made by buyer, whereby the buyer and seller agree with the terms under mentioned, commodities according to the terms and condition stipulated below:';

export const PO_AGRADECIMENTO = 'WE THANK YOU FOR THIS BUSINESS';

/**
 * Biblioteca de clausulas de documentos exigidos.
 *
 * Cada item tem impacto operacional real: se o analista esquece um, a carga
 * trava no anuente ou o pagamento nao e liberado pelo banco.
 */
export const CLAUSULAS_DOCUMENTOS = [
  {
    id: 'commercial-invoice',
    texto: 'Commercial Invoice with complete details',
    obrigatorio: true,
    porque: 'Base da valoracao aduaneira e do fechamento de cambio.',
  },
  {
    id: 'certificate-of-origin',
    texto: 'Certificate of Origin',
    obrigatorio: true,
    porque: 'Define origem para fins tarifarios e de acordo comercial.',
  },
  {
    id: 'bill-of-lading',
    texto: 'Full set clean on board ocean bills of lading',
    obrigatorio: true,
    porque: 'Sem o set completo e limpo a carga nao e liberada no destino.',
  },
  {
    id: 'phytosanitary',
    texto: 'Phytosanitary certificate (requires apostille legalization by the Embassy of Brazil)',
    obrigatorio: true,
    porque: 'Exigencia do MAPA. Data e apostilamento sao os erros mais comuns.',
  },
  {
    id: 'pesticides-heavy-metals',
    texto: 'Analysis of pesticides and heavy metal under EU regulation',
    obrigatorio: true,
    porque: 'Laudo exigido na conferencia do anuente para produto alimenticio.',
  },
  {
    id: 'microbiological',
    texto: 'Microbiological analysis',
    obrigatorio: true,
    porque: 'Controle sanitario do lote.',
  },
  {
    id: 'microscopic',
    texto: 'Microscopic analysis',
    obrigatorio: true,
    porque: 'Detecta materia estranha, criterio classico de rechaco.',
  },
  {
    id: 'allergenic',
    texto: 'Allergenic certificate',
    obrigatorio: true,
    porque: 'Necessario para rotulagem e liberacao sanitaria.',
  },
  {
    id: 'fumigation',
    texto: 'Fumigation certificate (must be fumigated before shipment)',
    obrigatorio: true,
    porque: 'Se a fumigacao nao ocorreu antes do embarque, nao ha como corrigir depois.',
  },
  {
    id: 'flow-chart',
    texto: 'Flow chart',
    obrigatorio: true,
    porque: 'Descreve o processo produtivo, exigido em registro de produto.',
  },
];

/**
 * Clausulas de remarks. Sao as condicoes que mais geram custo quando saem erradas.
 */
export const CLAUSULAS_REMARKS = [
  {
    id: 'free-time',
    modelo: 'Free time {dias} days.',
    campo: 'freeTimeDias',
    porque: 'Define quantos dias de container sem demurrage. Curto demais vira prejuizo no canal vermelho.',
  },
  {
    id: 'nome-cientifico',
    modelo: 'Scientific name must be declared on Phytosanitary Certificate.',
    porque: 'Sem nome cientifico o MAPA devolve o certificado.',
  },
  {
    id: 'seguro',
    modelo: 'Insurance by Buyer\'s account.',
    porque: 'Coerencia com o Incoterm negociado.',
  },
  {
    id: 'bl-consignacao',
    modelo: 'The B/L must be consigned and notify to the buyer.',
    porque: 'BL consignado a terceiro trava a liberacao da carga.',
  },
  {
    id: 'copias-email',
    modelo: 'Shipment documents copies must be sent by e-mail.',
    porque: 'Permite conferir documento antes do original chegar, evitando demurrage.',
  },
];

/**
 * Modalidades de pagamento observadas na rotina, com o que cada uma exige do analista.
 */
export const MODALIDADES_PAGAMENTO = {
  cad: {
    id: 'cad',
    modelo: 'CAD on the vessel arrival through {banco}',
    rotulo: 'CAD (Cash Against Documents) na chegada do navio',
    exigeBanco: true,
    atencao: 'Documento so e entregue contra pagamento: atraso no numerario trava a carga no porto.',
  },
  antecipado: {
    id: 'antecipado',
    modelo: 'Advance payment before shipment through {banco}',
    rotulo: 'Pagamento antecipado',
    exigeBanco: true,
    atencao: 'Maior risco comercial: exige due diligence do fornecedor.',
  },
  prazo: {
    id: 'prazo',
    modelo: 'Payment {dias} days after B/L date through {banco}',
    rotulo: 'Pagamento a prazo contado do BL',
    exigeBanco: true,
    atencao: 'Prazo corre da data do BL, nao da chegada: conferir antes de aceitar.',
  },
  lc: {
    id: 'lc',
    modelo: 'Irrevocable Letter of Credit at sight through {banco}',
    rotulo: 'Carta de credito',
    exigeBanco: true,
    atencao: 'Qualquer divergencia documental gera discrepancia e suspende o pagamento.',
  },
};

export default {
  PO_SECOES,
  PO_PREAMBULO,
  PO_AGRADECIMENTO,
  CLAUSULAS_DOCUMENTOS,
  CLAUSULAS_REMARKS,
  MODALIDADES_PAGAMENTO,
};
