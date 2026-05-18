// ============================================================
// BANCO DE QUESTÕES — Simulador COMEX
// Questões de múltipla escolha por disciplina
// ============================================================

export const QUIZZES = [
  // ── REGULAMENTAÇÃO ──────────────────────────────────────────
  {
    id: 'q1',
    disciplina: 'regulamentacao',
    nivel: 'basico',
    pergunta: 'Qual é a sigla do sistema informatizado do governo brasileiro que integra todos os trâmites de importação e exportação?',
    opcoes: ['RADAR', 'SISCOMEX', 'SECEX', 'MDIC'],
    correta: 1,
    explicacao: 'O SISCOMEX (Sistema Integrado de Comércio Exterior) é a plataforma que centraliza todos os procedimentos de comércio exterior, incluindo registro de DU-E, DUIMP, LPCO e outros documentos.',
  },
  {
    id: 'q2',
    disciplina: 'regulamentacao',
    nivel: 'basico',
    pergunta: 'O que é o RADAR no contexto do comércio exterior brasileiro?',
    opcoes: [
      'Sistema de rastreamento de cargas nos portos',
      'Habilitação obrigatória no Siscomex para operar importações e exportações',
      'Taxa cobrada sobre o frete marítimo',
      'Registro de Ato Declaratório Aduaneiro de Regimes'
    ],
    correta: 1,
    explicacao: 'O RADAR (Registro e Rastreamento da Atuação dos Intervenientes Aduaneiros) é uma habilitação obrigatória no Siscomex. Sem RADAR ativo, a empresa não consegue registrar DUIMPs ou DU-Es.',
  },
  {
    id: 'q3',
    disciplina: 'regulamentacao',
    nivel: 'intermediario',
    pergunta: 'Qual das afirmativas abaixo sobre a NCM está INCORRETA?',
    opcoes: [
      'A NCM é composta por 8 dígitos',
      'É baseada no Sistema Harmonizado (SH) da OMA',
      'As alíquotas do Imposto de Importação são definidas na TEC',
      'A NCM é usada exclusivamente para importações, não para exportações'
    ],
    correta: 3,
    explicacao: 'A NCM é utilizada tanto em importações (DUIMP) quanto em exportações (DU-E). Toda declaração de comércio exterior exige a classificação correta da mercadoria na NCM.',
  },
  {
    id: 'q4',
    disciplina: 'regulamentacao',
    nivel: 'avancado',
    pergunta: 'Uma empresa que possui certificação OEA (Operador Econômico Autorizado) pode esperar qual benefício direto na parametrização de suas DUIMPs?',
    opcoes: [
      'Isenção total do Imposto de Importação',
      'Menor probabilidade de seleção para canal vermelho e tratamento prioritário',
      'Dispensa de emissão de Nota Fiscal de entrada',
      'Prazo de 180 dias para recolhimento do ICMS'
    ],
    correta: 1,
    explicacao: 'Empresas OEA têm menor frequência de seleção para os canais mais rigorosos (vermelho e cinza) devido ao histórico de conformidade demonstrado. Isso reduz custos e tempo de desembaraço.',
  },

  // ── ADUANEIRO ───────────────────────────────────────────────
  {
    id: 'q5',
    disciplina: 'aduaneiro',
    nivel: 'basico',
    pergunta: 'No processo de parametrização de uma DUIMP, o Canal Verde significa:',
    opcoes: [
      'A carga será inspecionada fisicamente pela Receita Federal',
      'Os documentos serão analisados pelo fiscal antes da liberação',
      'A DUIMP é liberada automaticamente sem conferência',
      'A operação está sob suspeita de fraude ou subfaturamento'
    ],
    correta: 2,
    explicacao: 'O Canal Verde resulta em desembaraço automático. Nenhuma conferência documental ou física é exigida, e a mercadoria pode ser retirada após o pagamento dos tributos.',
  },
  {
    id: 'q6',
    disciplina: 'aduaneiro',
    nivel: 'basico',
    pergunta: 'Qual documento eletrônico substituiu a antiga Declaração de Importação (DI) no Portal Único Siscomex?',
    opcoes: ['DU-E', 'DUIMP', 'LI', 'LPCO'],
    correta: 1,
    explicacao: 'A DUIMP (Declaração Única de Importação) substituiu a DI no Novo Processo de Importação (NPI) do Portal Único. Ela consolida em um único documento todos os dados da operação de importação.',
  },
  {
    id: 'q7',
    disciplina: 'aduaneiro',
    nivel: 'intermediario',
    pergunta: 'O Canal Cinza na parametrização de importações indica:',
    opcoes: [
      'Desembaraço rápido para empresas OEA',
      'Conferência apenas de documentos, sem vistoria física',
      'Procedimento Especial de Controle por suspeita de irregularidade grave',
      'Mercadoria liberada condicionalmente ao pagamento de tributos'
    ],
    correta: 2,
    explicacao: 'O Canal Cinza (ou Procedimento Especial de Controle — PEC) é acionado quando há suspeita de subfaturamento, fraude documental ou irregularidade cambial. É o canal mais grave, podendo resultar em auto de infração.',
  },
  {
    id: 'q8',
    disciplina: 'aduaneiro',
    nivel: 'intermediario',
    pergunta: 'No regime de Drawback Suspensão, a empresa importa insumos com suspensão de tributos. Qual é a obrigação fundamental que ela deve cumprir?',
    opcoes: [
      'Pagar os tributos suspensos em 12 parcelas mensais',
      'Exportar produtos manufaturados que utilizem os insumos importados dentro do prazo do ato concessório',
      'Manter os insumos em estoque por no mínimo 90 dias antes de utilizá-los',
      'Registrar os insumos no Simples Nacional antes da importação'
    ],
    correta: 1,
    explicacao: 'No Drawback Suspensão, o beneficiário deve comprovar a exportação dos produtos fabricados com os insumos importados dentro do prazo do ato concessório (geralmente 1 a 2 anos). Caso não comprove, os tributos suspensos tornam-se exigíveis com juros e multa.',
  },
  {
    id: 'q9',
    disciplina: 'aduaneiro',
    nivel: 'avancado',
    pergunta: 'Um importador apresentou uma DUIMP com valor CIF de USD 5.000. A Receita Federal suspeita que o valor real seja USD 15.000. Qual canal e procedimento são mais prováveis neste caso?',
    opcoes: [
      'Canal Verde — desembaraço automático por valor baixo',
      'Canal Amarelo — análise documental dos preços de mercado',
      'Canal Cinza — Procedimento Especial de Controle por suspeita de subfaturamento',
      'Canal Vermelho — vistoria física para contar volumes'
    ],
    correta: 2,
    explicacao: 'Suspeita de subfaturamento (valor declarado muito abaixo do preço de referência) é característica do Canal Cinza. O Método do Valor de Transação é contestado e a RFB pode arbitrar o valor com base em preços de mercado (Métodos II a VI do AVA-GATT).',
  },

  // ── CÂMBIO ──────────────────────────────────────────────────
  {
    id: 'q10',
    disciplina: 'cambio',
    nivel: 'basico',
    pergunta: 'O que é a PTAX no contexto do câmbio brasileiro?',
    opcoes: [
      'Taxa de câmbio fixada pelo governo para transações comerciais',
      'Taxa de câmbio de referência divulgada pelo Banco Central, calculada com a média do mercado interbancário',
      'Imposto sobre operações financeiras em moeda estrangeira',
      'Percentual máximo de variação cambial permitido pela legislação'
    ],
    correta: 1,
    explicacao: 'A PTAX é a taxa de câmbio de referência do Banco Central do Brasil, calculada com base nas transações do mercado interbancário. É amplamente utilizada como referência para contratos de câmbio, NDFs e cálculo de tributos na importação.',
  },
  {
    id: 'q11',
    disciplina: 'cambio',
    nivel: 'basico',
    pergunta: 'Um exportador que recebe um ACC (Adiantamento sobre Contratos de Câmbio) está obtendo:',
    opcoes: [
      'Um financiamento pós-embarque, contra apresentação de BL e invoice',
      'Um financiamento pré-embarque que adianta reais ao exportador antes de embarcar a mercadoria',
      'Uma garantia bancária para abertura de carta de crédito',
      'Um seguro cambial contra a desvalorização do dólar'
    ],
    correta: 1,
    explicacao: 'O ACC é um financiamento pré-embarque: o banco adianta reais ao exportador antes do embarque, com base numa exportação futura. Isso ajuda o exportador a financiar a produção ou aquisição do produto a ser exportado.',
  },
  {
    id: 'q12',
    disciplina: 'cambio',
    nivel: 'intermediario',
    pergunta: 'No fechamento de câmbio, o importador contratou câmbio a BRL 5,00/USD. Na data de liquidação, a PTAX está em BRL 5,30/USD. Qual é o impacto financeiro para o importador?',
    opcoes: [
      'Ganho: o importador pagará menos reais do que o mercado spot',
      'Perda: o importador pagará mais reais do que se não tivesse hedgeado',
      'Neutro: o contrato de câmbio elimina qualquer variação',
      'Depende do tipo de Incoterm utilizado na importação'
    ],
    correta: 0,
    explicacao: 'O importador "ganhou" com o hedge: ao ter contratado câmbio a 5,00, ele pagará 5,00 pelo dólar enquanto o mercado está a 5,30. Economia de R$0,30 por USD. Essa é a função essencial do fechamento de câmbio — proteção contra a alta da moeda estrangeira para o importador.',
  },
  {
    id: 'q13',
    disciplina: 'cambio',
    nivel: 'avancado',
    pergunta: 'Um NDF (Non-Deliverable Forward) se diferencia de um contrato de câmbio tradicional porque:',
    opcoes: [
      'O NDF exige entrega física da moeda estrangeira no vencimento',
      'O NDF é exclusivo para exportadores, enquanto o forward é para importadores',
      'No NDF, apenas a diferença financeira entre a taxa contratada e a PTAX é liquidada em BRL, sem entrega de moeda',
      'O NDF é regulado pelo Banco Central, enquanto o forward é externo à legislação cambial'
    ],
    correta: 2,
    explicacao: 'No NDF, não há entrega física de moeda estrangeira. No vencimento, apenas o diferencial financeiro (taxa contratada vs. PTAX) é liquidado em BRL. Isso o torna mais flexível para empresas que querem proteção cambial sem movimentar moeda física.',
  },

  // ── LOGÍSTICA ───────────────────────────────────────────────
  {
    id: 'q14',
    disciplina: 'logistica',
    nivel: 'basico',
    pergunta: 'Qual dos Incoterms 2020 impõe ao vendedor a maior responsabilidade, incluindo pagamento de impostos de importação no destino?',
    opcoes: ['FOB', 'CFR', 'CIF', 'DDP'],
    correta: 3,
    explicacao: 'DDP (Delivered Duty Paid) é o Incoterm mais oneroso para o vendedor: ele entrega a mercadoria no local designado pelo comprador, com todos os tributos de importação e desembaraço pagos.',
  },
  {
    id: 'q15',
    disciplina: 'logistica',
    nivel: 'basico',
    pergunta: 'O conhecimento de embarque marítimo (Bill of Lading — BL) é diferente do AWB (Air Waybill) porque:',
    opcoes: [
      'O BL é usado somente em transporte rodoviário internacional',
      'O BL é um título de propriedade da carga, enquanto o AWB não confere direito de propriedade',
      'O AWB é emitido pelo exportador, enquanto o BL é emitido pelo importador',
      'O BL é exclusivo para importações, não sendo usado em exportações'
    ],
    correta: 1,
    explicacao: 'O BL é um título de propriedade: quem detém o original pode reivindicar a carga. O AWB é apenas um recibo de transporte emitido pela companhia aérea, sem caráter de título negociável. Essa diferença é crucial em operações com carta de crédito.',
  },
  {
    id: 'q16',
    disciplina: 'logistica',
    nivel: 'intermediario',
    pergunta: 'Numa venda FOB Santos para um importador americano, quem é responsável pelo frete marítimo Santos–New York e pelo seguro da carga?',
    opcoes: [
      'O exportador brasileiro, pois o porto de embarque é no Brasil',
      'O importador americano, pois o risco e os custos passam para ele a partir do momento em que a carga está a bordo',
      'A transportadora, que deve assumir todos os riscos durante o transporte',
      'O banco financiador da operação'
    ],
    correta: 1,
    explicacao: 'No FOB, o vendedor entrega a mercadoria a bordo do navio no porto de embarque (Santos). A partir desse momento, todos os custos (frete, seguro, desembaraço no destino) e riscos são do comprador.',
  },

  // ── IMPORTAÇÃO ──────────────────────────────────────────────
  {
    id: 'q17',
    disciplina: 'importacao',
    nivel: 'basico',
    pergunta: 'A base de cálculo do Imposto de Importação (II) é:',
    opcoes: [
      'O valor FOB da mercadoria em moeda estrangeira',
      'O valor CIF em BRL na data do registro da DUIMP',
      'O valor declarado pelo importador na nota fiscal de entrada',
      'O valor de mercado estipulado pela Receita Federal'
    ],
    correta: 1,
    explicacao: 'A base de cálculo do II é o valor aduaneiro CIF (Cost, Insurance, Freight) convertido para BRL pela PTAX na data do registro da DUIMP, conforme o Acordo de Valoração Aduaneira (AVA-GATT).',
  },
  {
    id: 'q18',
    disciplina: 'importacao',
    nivel: 'intermediario',
    pergunta: 'O ICMS na importação é calculado "por dentro". Isso significa que:',
    opcoes: [
      'O ICMS está incluído na base de cálculo do próprio ICMS, resultando em uma base maior',
      'O ICMS é calculado apenas sobre o valor de dentro do território nacional',
      'O ICMS é descontado do preço de venda ao consumidor final',
      'O ICMS incide apenas sobre o IPI e não sobre o valor CIF'
    ],
    correta: 0,
    explicacao: 'O ICMS "por dentro" significa que o valor do ICMS integra sua própria base de cálculo. A fórmula é: Base ICMS = (CIF+II+IPI+PIS+COFINS) ÷ (1 − alíquota ICMS). Com alíquota de 18%, a base é dividida por 0,82.',
  },
  {
    id: 'q19',
    disciplina: 'importacao',
    nivel: 'avancado',
    pergunta: 'Uma empresa importa matéria-prima com suspensão de II via Drawback Suspensão. O prazo do ato concessório vence sem que a exportação seja comprovada. Qual a consequência?',
    opcoes: [
      'A empresa perde apenas o benefício futuro, sem autuação retroativa',
      'Os tributos suspensos tornam-se exigíveis imediatamente com juros e multa',
      'A empresa pode prorrogar automaticamente o prazo por mais 12 meses',
      'A Receita Federal aplica apenas advertência formal na primeira ocorrência'
    ],
    correta: 1,
    explicacao: 'O descumprimento do compromisso de exportação no Drawback torna os tributos suspensos (II, IPI) imediatamente exigíveis, acrescidos de juros SELIC e multa. A empresa pode ainda responder por descaminho.',
  },

  // ── EXPORTAÇÃO ──────────────────────────────────────────────
  {
    id: 'q20',
    disciplina: 'exportacao',
    nivel: 'basico',
    pergunta: 'A DU-E (Declaração Única de Exportação) substituiu qual(is) documento(s) no Portal Único?',
    opcoes: [
      'Apenas o Despacho de Exportação',
      'O Registro de Exportação (RE) e o Despacho de Exportação',
      'A Nota Fiscal de saída e o BL',
      'A DI (Declaração de Importação) adaptada para exportações'
    ],
    correta: 1,
    explicacao: 'A DU-E unificou o antigo Registro de Exportação (RE) e o Despacho de Exportação em um único documento eletrônico no Portal Único Siscomex, simplificando o processo para o exportador.',
  },
  {
    id: 'q21',
    disciplina: 'exportacao',
    nivel: 'intermediario',
    pergunta: 'Para exportar calçados para a Argentina com alíquota preferencial Mercosul (0% de II), o exportador precisa emitir:',
    opcoes: [
      'Certificado INMETRO de conformidade dos calçados',
      'Certificado de Origem Mercosul comprovando que os calçados atendem a regra de origem do bloco',
      'Licença de Exportação da SECEX',
      'Autorização especial do MDIC por produto têxtil'
    ],
    correta: 1,
    explicacao: 'Para usufruir das preferências tarifárias do Mercosul, é obrigatório apresentar o Certificado de Origem Mercosul, provando que a mercadoria foi produzida no Brasil conforme as regras de origem do acordo. Sem ele, a Argentina pode cobrar a TEC normal.',
  },
  {
    id: 'q22',
    disciplina: 'exportacao',
    nivel: 'avancado',
    pergunta: 'Um exportador realizou a venda com Incoterm CIF e o barco afundou durante o transporte. O seguro estava no mínimo contratado (10% acima do CIF). O importador deverá:',
    opcoes: [
      'O exportador ressarce o importador, pois ainda era responsável pela carga no CIF',
      'O importador aciona o seguro (pois já assumiu o risco quando a carga foi a bordo em CIF), cobrindo o valor segurado',
      'A transportadora é a única responsável pelo sinistro marítimo',
      'Nenhuma parte precisa acionar o seguro pois CIF isenta ambos de sinistros'
    ],
    correta: 1,
    explicacao: 'No CIF, o risco transfere para o comprador quando a mercadoria está a bordo no porto de embarque (mesmo que o vendedor pague o frete e o seguro). No sinistro, o importador aciona o seguro contratado pelo exportador, pois ele é o beneficiário do seguro como portador do BL.',
  },

  // ── DIREITO ─────────────────────────────────────────────────
  {
    id: 'q23',
    disciplina: 'direito',
    nivel: 'intermediario',
    pergunta: 'As regras UCP 600 da ICC se aplicam principalmente a:',
    opcoes: [
      'Contratos de compra e venda internacional de mercadorias',
      'Cartas de crédito documentárias',
      'Arbitragem internacional em disputas de COMEX',
      'Contratos de financiamento de exportação (ACC/ACE)'
    ],
    correta: 1,
    explicacao: 'A UCP 600 (Uniform Customs and Practice for Documentary Credits, revisão 600 de 2007) é o conjunto de regras internacionais da ICC que rege as cartas de crédito documentárias. Bancos, exportadores e importadores de mais de 175 países a adotam.',
  },
  {
    id: 'q24',
    disciplina: 'direito',
    nivel: 'avancado',
    pergunta: 'Uma medida antidumping aplicada pelo Brasil sobre importações de determinado produto significa que:',
    opcoes: [
      'O produto está proibido de entrar no Brasil',
      'Um direito especial é cobrado adicionalmente ao II para neutralizar o dano causado pelo preço abaixo do custo de produção',
      'O produto só pode ser importado por empresas com RADAR Ilimitado',
      'A alíquota do IPI é zerada para compensar o preço artificialmente baixo do produto importado'
    ],
    correta: 1,
    explicacao: 'O antidumping é cobrado como um direito adicional ao II existente, com valor suficiente para neutralizar a margem de dumping apurada na investigação. O produto não é proibido, mas fica mais caro para o importador.',
  },

  // ── MARKETING ───────────────────────────────────────────────
  {
    id: 'q25',
    disciplina: 'marketing',
    nivel: 'basico',
    pergunta: 'Na formação do preço de exportação de um produto industrial, uma vantagem importante em relação ao mercado interno é:',
    opcoes: [
      'Incidência de ICMS mais baixo nas exportações',
      'Isenção de IPI e não-incidência de ICMS nas exportações de produtos industrializados',
      'Dedução do PIS/COFINS da base de cálculo do II',
      'Isenção automática de impostos para qualquer produto exportado pelo Brasil'
    ],
    correta: 1,
    explicacao: 'As exportações de produtos industrializados são imunes ao IPI e têm não-incidência de ICMS, além de crédito de PIS/COFINS. Esses benefícios fiscais podem tornar a empresa mais competitiva no mercado internacional.',
  },
];
