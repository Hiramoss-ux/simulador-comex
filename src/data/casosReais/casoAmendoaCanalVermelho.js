/**
 * Caso real 01 — importacao de amendoa sem casca dos EUA, canal vermelho por
 * exigencia do MAPA.
 *
 * Fonte: operacao de importacao efetivamente realizada e desembaracada, com
 * extrato de DUIMP, BL, invoice, comprovante de cambio, numerario e troca de
 * e-mails com despachante e fornecedor.
 *
 * ANONIMIZACAO: razoes sociais, CNPJ, numeros de documento, navio, container e
 * conhecimento foram substituidos por equivalentes ficticios de mesmo formato.
 * Nomes de servidores publicos e CPF do responsavel foram removidos. Valores,
 * aliquotas, pesos, datas e a sequencia operacional foram preservados — sao eles
 * que ensinam.
 */

export const CASO_AMENDOA_CANAL_VERMELHO = {
  id: 'caso-real-amendoa-canal-vermelho',
  referencia: 'CR-01/2026',
  titulo: 'Amendoa dos EUA parada no canal vermelho do MAPA',
  resumo:
    'Importacao de amendoa sem casca dos Estados Unidos, comprada de trading no Reino Unido, que passou 9 dias entre o registro da DUIMP e o desembaraco por causa da inspecao do MAPA.',
  tipo: 'importacao',
  dificuldade: 'avancado',

  partes: {
    importador: {
      razaoSocial: 'Sulmar Comercial de Alimentos Ltda.',
      cnpj: '11.222.333/0002-04',
      cidade: 'Itajai',
      uf: 'SC',
    },
    exportador: {
      nome: 'Northgate Commodities Ltd.',
      paisAquisicao: 'Reino Unido',
      observacao: 'Trading. Exportador diferente do fabricante do produto.',
    },
    fabricante: {
      nome: 'Riverbend Packing LLC',
      pais: 'Estados Unidos',
      cidade: 'Modesto - CA',
    },
    despachante: 'Meridiano Despachos Aduaneiros',
  },

  mercadoria: {
    ncm: '08021200',
    descricaoNCM: 'Amendoas frescas ou secas, sem casca',
    descricaoComercial: 'Amendoa sem casca USA 27/30, Extra n. 1',
    detalhamento: 'Lote L-2604, fabricacao 04/2026, validade 04/2028, caixas de 22,68 kg',
    quantidade: 19958.4,
    unidade: 'kg',
    pesoLiquido: 19958.4,
    pesoBruto: 20813,
    volumes: 880,
    tipoVolume: 'caixas de papelao',
    valorUnitario: 6.55,
    moeda: 'USD',
    nomeCientifico: 'Prunus dulcis',
    finalidade: 'Materia-prima para industria de alimentacao humana',
  },

  valores: {
    fobUSD: 127432.53,
    freteUSD: 3294.99,
    seguroUSD: 0,
    valorAduaneiroUSD: 130727.52,
    taxaCambio: 5.1442,
    fobBRL: 655538.42,
    freteBRL: 16950.09,
    valorAduaneiroBRL: 672488.51,
    metodoValoracao: 'Metodo 1 - art. 1 do Acordo de Valoracao Aduaneira',
  },

  condicoesComerciais: {
    incoterm: 'CFR',
    condicaoVenda: 'Itapoa',
    regimeTributario: 'Recolhimento integral',
    aplicacao: 'Revenda',
    vinculacao: 'Nao ha vinculacao entre comprador e vendedor',
  },

  logistica: {
    modal: 'maritimo',
    navio: 'MSC ARCTURUS',
    conhecimento: '0109912345',
    emissaoConhecimento: '2026-04-27',
    container: 'MSCU7412093',
    ceMercante: '172605100000000',
    unidadeEntrada: 'Porto de Santos',
    unidadeDespacho: 'Porto de Sao Francisco do Sul',
    destinoFinal: 'Itajai - SC',
    freeTime: '21 dias',
  },

  tributos: {
    aliqII: 9,
    aliqIPI: 0,
    regimePisCofins: 'reducao-hortifruti',
    ii: 60523.97,
    ipi: 0,
    pis: 1412.23,
    cofins: 6489.51,
    taxaSiscomex: 154.23,
    totalFederal: 68579.94,
    afrmm: 1451.37,
    baseICMS: 742519.82,
    fundamentoPisCofins:
      'Produtos horticolas e frutas dos capitulos 7 e 8 da TIPI (Lei 10.865/04, art. 8o, par. 12, inc. X).',
  },

  controleAdministrativo: {
    canal: 'vermelho',
    canalDefinidoPor: 'MAPA',
    rfb: 'Desembaraco condicionado ao cumprimento do controle administrativo',
    mapa: 'Exame documental e inspecao fisica',
    anvisa: 'Dispensado - concluida automaticamente',
    licenciamento: 'Deferido',
  },

  linhaDoTempo: [
    { data: '2026-06-22', hora: '13:55', marco: 'DUIMP registrada', detalhe: 'Registro via aplicacao web, carga vinculada e pagamento dos tributos federais no mesmo minuto.' },
    { data: '2026-06-23', hora: '10:01', marco: 'Canal revelado: VERMELHO', detalhe: 'Equipes de RFB, ANVISA e MAPA definidas; documentos instrutivos recepcionados; selecionada para conferencia do anuente.' },
    { data: '2026-06-23', hora: '11:43', marco: 'Distribuicao para conferencia do MAPA', detalhe: 'Processo entra na fila da equipe de conferencia de produtos vegetais.' },
    { data: '2026-06-24', hora: '09:51', marco: 'Solicitacao do RIF', detalhe: 'Requisicao de Inspecao Fisica aberta pelo anuente.' },
    { data: '2026-06-24', hora: '09:55', marco: 'Troca de equipe', detalhe: 'Processo movido para a equipe do Vigiagro de Sao Francisco do Sul.' },
    { data: '2026-06-25', hora: '07:47', marco: 'RIF distribuido', detalhe: 'Inspecao fisica atribuida a um auditor fiscal federal agropecuario.' },
    { data: '2026-06-30', hora: '13:55', marco: 'RIF redistribuido', detalhe: 'Ajuste interno do orgao — cinco dias parados sem acao do importador.' },
    { data: '2026-07-01', hora: '10:20', marco: 'Conclusao do RIF', detalhe: 'Inspecao concluida.' },
    { data: '2026-07-01', hora: '11:38', marco: 'MAPA CONFORME e desembaraco', detalhe: 'Anuencia concedida e desembaraco efetuado automaticamente na sequencia.' },
    { data: '2026-07-01', hora: '11:52', marco: 'ICMS declarado', detalhe: 'Ultima etapa antes da liberacao da carga.' },
  ],

  documentosDaOperacao: [
    'Invoice comercial do contrato de compra',
    'BL original e aviso de chegada',
    'Extrato da DUIMP desembaracada',
    'Comprovante de contratacao de cambio',
    'Demonstrativo de numerario do despachante',
    'GLME - Guia de Liberacao de Mercadoria Estrangeira',
    'Draft da nota fiscal de entrada',
    'Procuracao e termo de responsabilidade do agente de carga',
  ],

  pontosDeAtencao: [
    'Canal vermelho aqui foi do MAPA, nao da Receita Federal: a RFB condicionou o desembaraco ao controle administrativo e a ANVISA foi dispensada.',
    'Pais de origem (Estados Unidos), pais de aquisicao (Reino Unido) e fabricante sao diferentes entre si — a DUIMP exige os tres separadamente.',
    'A unidade de entrada da carga (Santos) e diferente da unidade de despacho e destino final (Sao Francisco do Sul).',
    'A condicao de venda registrada foi Itapoa, enquanto o despacho ocorreu em Sao Francisco do Sul — divergencia que costuma gerar retrabalho na conferencia.',
    'Do registro ao desembaraco foram 9 dias corridos, quase todos em fila do anuente, consumindo free time e gerando risco de armazenagem e demurrage.',
  ],

  licoes: [
    'PIS/COFINS-Importacao de frutas e castanhas dos capitulos 7 e 8 da TIPI entram reduzidos: 0,21% e 0,965% em vez de 2,1% e 9,65%. Calcular pelo cheio superestima o custo em cerca de dez vezes.',
    'O tempo de canal vermelho raramente depende do importador: aqui o gargalo foi redistribuicao interna do RIF. Planejar free time considerando esse risco e parte do trabalho.',
    'AFRMM nao e tributo da DUIMP, mas entra no custo de nacionalizacao e precisa aparecer no numerario.',
    'Comprar de trading em pais diferente do fabricante e normal, mas exige coerencia entre invoice, BL, certificado fitossanitario e DUIMP.',
  ],

  perguntas: [
    {
      pergunta: 'Por que o PIS/COFINS desta DUIMP ficou tao abaixo das aliquotas cheias?',
      alternativas: [
        'Porque o importador tem regime especial de tributacao.',
        'Porque a mercadoria e do capitulo 8 da TIPI e tem reducao legal de aliquota.',
        'Porque o Incoterm CFR reduz a base de calculo.',
        'Porque o canal vermelho suspende parte dos tributos.',
      ],
      correta: 1,
      explicacao:
        'A reducao vem da Lei 10.865/04, art. 8o, par. 12, inc. X, que alcanca produtos horticolas e frutas dos capitulos 7 e 8 da TIPI. Nao tem relacao com o importador, o Incoterm ou o canal.',
    },
    {
      pergunta: 'O canal vermelho desta operacao foi determinado por qual orgao?',
      alternativas: ['Receita Federal', 'ANVISA', 'MAPA', 'Banco Central'],
      correta: 2,
      explicacao:
        'O extrato mostra a RFB com desembaraco condicionado ao controle administrativo, a ANVISA dispensada e o MAPA com exame documental e inspecao fisica. Quem puxou para o vermelho foi o MAPA.',
    },
    {
      pergunta: 'Qual e o maior risco financeiro criado pelos 9 dias entre registro e desembaraco?',
      alternativas: [
        'Variacao cambial sobre os tributos ja recolhidos.',
        'Perda do direito a reducao de PIS/COFINS.',
        'Estouro do free time, gerando demurrage e armazenagem.',
        'Cancelamento automatico da DUIMP.',
      ],
      correta: 2,
      explicacao:
        'Os tributos ja foram pagos no registro e a reducao nao se perde por tempo. O risco real e operacional: free time de 21 dias correndo enquanto a carga aguarda inspecao.',
    },
  ],
};

export default CASO_AMENDOA_CANAL_VERMELHO;
