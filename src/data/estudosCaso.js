export const CATEGORIAS_ESTUDO = [
  { id: 'pratica-real', label: 'Prática Real', cor: '#168821', bg: '#DCEFD8' },
  { id: 'omc', label: 'OMC e contencioso', cor: '#1351B4', bg: '#E0EDFF' },
  { id: 'defesa-comercial', label: 'Defesa comercial', cor: '#7F1D1D', bg: '#FEE2E2' },
  { id: 'sustentabilidade', label: 'Sustentabilidade', cor: '#0C5621', bg: '#DCEFD8' },
  { id: 'tarifario', label: 'Politica tarifaria', cor: '#92400E', bg: '#FDE68A' },
];

export const ESTUDOS_CASO = [
  {
    id: 'ds267-algodao',
    titulo: 'DS267 - Algodao: Brasil x Estados Unidos',
    subtitulo: 'Como um contencioso na OMC pode virar poder de negociacao comercial.',
    categoria: 'omc',
    dificuldade: 'avancado',
    tempo: '18 min',
    foco: 'Subsidios, OMC, retaliacao cruzada, estrategia negociadora',
    resumo:
      'O Brasil questionou subsidios norte-americanos ao algodao na OMC. O caso virou referencia sobre provas economicas, cumprimento de decisoes e uso estrategico de contramedidas.',
    contexto: [
      'Produto central: algodao upland.',
      'Forum: sistema de solucao de controversias da OMC.',
      'Tensao principal: subsidios internos e programas de credito/exportacao com efeito sobre competidores externos.',
      'Resultado operacional: uma disputa jurídica pode gerar alavanca econômica mesmo antes de retaliação efetiva.',
    ],
    linhaDoTempo: [
      { ano: '2002', evento: 'Brasil inicia a disputa DS267 na OMC contra medidas dos Estados Unidos.' },
      { ano: '2004-2005', evento: 'Painel e Orgao de Apelacao reconhecem inconsistencias relevantes em programas questionados.' },
      { ano: '2009', evento: 'Arbitragem autoriza contramedidas, inclusive possibilidade de retaliacao cruzada em servicos e propriedade intelectual.' },
      { ano: '2010-2014', evento: 'Brasil e Estados Unidos negociam arranjos e solucao mutuamente acordada.' },
    ],
    atores: ['Produtores brasileiros de algodao', 'Governo brasileiro', 'Governo dos EUA', 'OMC', 'Cadeia textil'],
    dilema:
      'Como transformar uma vitoria juridica em resultado economico sem escalar uma guerra comercial desnecessaria?',
    decisoes: [
      'Montar prova economica robusta sobre dano e nexo causal.',
      'Calcular impacto setorial e efeitos politicos de eventual retaliacao.',
      'Usar a autorizacao de contramedidas como instrumento de negociacao.',
      'Separar objetivo juridico, objetivo politico e objetivo comercial.',
    ],
    riscos: [
      'Retaliacao pode afetar consumidores e empresas brasileiras dependentes de insumos importados.',
      'A disputa pode se prolongar por anos e consumir capital politico.',
      'Mudancas legislativas no pais demandado podem alterar a estrategia no meio do caminho.',
    ],
    licoes: [
      'Contencioso comercial exige estrategia economica, nao apenas tese juridica.',
      'Retaliacao cruzada aumenta poder de barganha quando bens tradicionais nao bastam.',
      'A melhor solucao pode ser negociada, nao necessariamente litigada ate o fim.',
    ],
    exercicio:
      'Voce e o gestor publico responsavel. Defina uma pauta de negociacao com 3 concessoes aceitaveis e 2 pontos inegociaveis.',
    fontes: [
      { label: 'WTO DS267 - United States - Subsidies on Upland Cotton', url: 'https://www.wto.org/english/tratop_e/dispu_e/cases_e/ds267_e.htm' },
    ],
  },
  {
    id: 'antidumping-pneus-china',
    titulo: 'Antidumping - Pneus de automoveis da China',
    subtitulo: 'Como uma medida de defesa comercial afeta classificacao fiscal, custo e sourcing.',
    categoria: 'defesa-comercial',
    dificuldade: 'intermediario',
    tempo: '15 min',
    foco: 'Dumping, NCM, origem, direito definitivo, custo de importacao',
    resumo:
      'O Brasil mantem direito antidumping definitivo sobre pneus de automoveis originarios da China, com NCM 4011.10.00 e direitos especificos por produtor/exportador.',
    contexto: [
      'Produto: pneus de automoveis classificados na NCM 4011.10.00.',
      'Origem investigada: China.',
      'Tipo de medida: direito antidumping definitivo.',
      'A pagina oficial do MDIC registra prorrogacao por Resolucao CAMEX 744/2025 e prazo de vigencia ate 04/07/2030.',
    ],
    linhaDoTempo: [
      { ano: '2013', evento: 'Resolucao CAMEX 56 prorroga direito antidumping definitivo.' },
      { ano: '2019', evento: 'Portaria SECINT 505 aplica o direito antidumping.' },
      { ano: '2023', evento: 'Resolucao CAMEX 540 acrescenta artigo interpretativo.' },
      { ano: '2025', evento: 'Resolucao CAMEX 744/2025 prorroga o direito definitivo.' },
    ],
    atores: ['Importador brasileiro', 'Exportador chines', 'SECEX/DECOM', 'Camex', 'Industria nacional de pneus'],
    dilema:
      'Importar da China com direito antidumping, buscar fornecedor de outra origem ou renegociar produto/preco?',
    decisoes: [
      'Confirmar NCM e descricao tecnica antes de cotar.',
      'Verificar produtor/exportador para aplicar o direito correto.',
      'Simular custo total com II, IPI, PIS/Cofins, ICMS e direito antidumping.',
      'Avaliar risco de origem declarada artificialmente apenas para contornar medida.',
    ],
    riscos: [
      'Erro de origem ou produtor pode gerar recolhimento insuficiente.',
      'Mudanca de fornecedor sem due diligence pode criar risco de circunvencao.',
      'Preco aparentemente baixo pode desaparecer quando o direito antidumping entra no custo total.',
    ],
    licoes: [
      'Defesa comercial deve entrar cedo na cotacao, nao apenas no despacho.',
      'Origem e produtor/exportador importam tanto quanto NCM.',
      'O menor preco FOB nem sempre gera menor custo nacionalizado.',
    ],
    exercicio:
      'Monte uma planilha comparando China com antidumping, Vietna sem medida e fornecedor nacional. Qual decisao voce defenderia para compras?',
    fontes: [
      { label: 'MDIC - Pneus de automoveis (China)', url: 'https://www.gov.br/mdic/pt-br/assuntos/comercio-exterior/defesa-comercial-e-interesse-publico/medidas-em-vigor/medidas-em-vigor/pneus-de-automoveis-china' },
    ],
  },
  {
    id: 'cbam',
    titulo: 'CBAM - Ajuste de carbono na fronteira da Uniao Europeia',
    subtitulo: 'Quando sustentabilidade vira requisito documental, financeiro e estrategico.',
    categoria: 'sustentabilidade',
    dificuldade: 'avancado',
    tempo: '20 min',
    foco: 'Carbono incorporado, exportacao para UE, certificados, cadeia de dados',
    resumo:
      'O CBAM precifica emissoes de carbono incorporadas em certos bens importados pela Uniao Europeia. A fase transitoria ocorreu de 2023 a 2025 e o regime definitivo se aplica a partir de 2026.',
    contexto: [
      'Objetivo: colocar preco justo sobre carbono emitido na producao de bens intensivos em carbono importados pela UE.',
      'Setores iniciais indicados pela Comissao Europeia: cimento, ferro e aco, aluminio, fertilizantes, eletricidade e hidrogenio.',
      'No regime definitivo, importadores elegiveis precisam atuar como declarantes autorizados e entregar certificados CBAM.',
      'A Comissao Europeia indica limiar unico baseado em massa de 50 toneladas para importadores de bens CBAM no regime definitivo.',
    ],
    linhaDoTempo: [
      { ano: '2023', evento: 'Inicio da fase transitoria em 1 de outubro, com foco em reporte e aprendizado.' },
      { ano: '2024-2025', evento: 'Empresas ajustam coleta de dados de emissoes incorporadas e cadeia documental.' },
      { ano: '2026', evento: 'Inicio do regime definitivo, com autorizacao, declaracao e certificados CBAM.' },
      { ano: '2027+', evento: 'Declaracoes anuais e entrega de certificados passam a pesar no custo e no compliance.' },
    ],
    atores: ['Exportador brasileiro', 'Importador europeu', 'Produtor industrial', 'Verificador de emissoes', 'Autoridade nacional da UE'],
    dilema:
      'Como uma empresa brasileira comprova dados de carbono confiaveis sem perder competitividade no preco exportado?',
    decisoes: [
      'Mapear se NCM/produto esta dentro do escopo CBAM.',
      'Coletar dados de emissao por instalacao, lote e rota produtiva.',
      'Definir responsavel interno por dados ambientais, comerciais e aduaneiros.',
      'Negociar no contrato quem paga custo de verificacao, atraso documental e certificados.',
    ],
    riscos: [
      'Dados ambientais incompletos podem bloquear venda ou reduzir margem.',
      'O importador europeu pode exigir informacoes com padrao superior ao usado internamente no Brasil.',
      'Preco de carbono pode alterar a competitividade relativa entre fornecedores.',
    ],
    licoes: [
      'Compliance ambiental virou parte do fluxo COMEX.',
      'Exportador competitivo precisa dominar dados de produto, processo e emissao.',
      'CBAM conecta contrato, engenharia, fiscal, logistica e sustentabilidade.',
    ],
    exercicio:
      'Voce exporta aluminio para a UE. Liste os dados que precisa pedir da fabrica antes de fechar uma Proforma.',
    fontes: [
      { label: 'European Commission - Carbon Border Adjustment Mechanism', url: 'https://taxation-customs.ec.europa.eu/carbon-border-adjustment-mechanism_en' },
    ],
  },
  {
    id: 'ex-tarifario-bk-bit',
    titulo: 'Ex-tarifario - BK/BIT sem similar nacional',
    subtitulo: 'Como reducao tarifaria pode viabilizar investimento produtivo.',
    categoria: 'tarifario',
    dificuldade: 'intermediario',
    tempo: '16 min',
    foco: 'BK, BIT, Camex, TEC, LI, reducao tarifaria',
    resumo:
      'Ex-tarifario permite reducao temporaria do Imposto de Importacao para bens de capital ou bens de informatica/telecom sem producao nacional equivalente, conforme decisao da Camex.',
    contexto: [
      'Competencia decisoria: Comite-Executivo de Gestao da Camex, segundo orientacao da Receita Federal.',
      'Aplicacao tipica: bens de capital (BK) e bens de informatica e telecomunicacoes (BIT).',
      'O importador deve observar preenchimento correto em DI/LI, aliquota prevista no Ex e registros na ficha da mercadoria.',
      'Listas vigentes e anexos tarifarios sao mantidos pelo MDIC/Camex.',
    ],
    linhaDoTempo: [
      { ano: 'Planejamento', evento: 'Empresa identifica equipamento sem similar nacional e calcula impacto da TEC cheia.' },
      { ano: 'Pleito', evento: 'Pedido e documentacao tecnica sao preparados para demonstrar enquadramento.' },
      { ano: 'Decisao', evento: 'Camex avalia concessao e publica lista/anexo aplicavel.' },
      { ano: 'Despacho', evento: 'Importador declara corretamente o Ex, aliquota e fundamentos no fluxo aduaneiro.' },
    ],
    atores: ['Importador industrial', 'Fornecedor estrangeiro', 'Camex', 'SECEX', 'Receita Federal', 'Fabricantes nacionais'],
    dilema:
      'Vale esperar a concessao do Ex-tarifario ou importar imediatamente pagando tarifa cheia?',
    decisoes: [
      'Validar classificacao fiscal e descricao tecnica com antecedencia.',
      'Checar se existe similar nacional capaz de atender desempenho, prazo e escala.',
      'Simular fluxo de caixa com e sem reducao tarifaria.',
      'Planejar LI/DI para nao perder beneficio por erro operacional.',
    ],
    riscos: [
      'Descricao tecnica imprecisa pode inviabilizar o enquadramento.',
      'Beneficio pode nao sair no prazo necessario ao projeto.',
      'Erro no preenchimento aduaneiro pode anular a economia planejada.',
    ],
    licoes: [
      'Ex-tarifario e decisao de investimento, nao apenas detalhe fiscal.',
      'Engenharia, compras e comercio exterior precisam escrever a mesma descricao do bem.',
      'Economia tributaria so existe se o processo documental estiver correto.',
    ],
    exercicio:
      'Voce precisa importar uma maquina de USD 800 mil. Monte uma decisao entre aguardar Ex-tarifario por 90 dias ou importar agora com tarifa cheia.',
    fontes: [
      { label: 'Receita Federal - Ex-tarifario', url: 'https://www.gov.br/receitafederal/pt-br/pt-br/assuntos/aduana-e-comercio-exterior/manuais/despacho-de-importacao/ex-tarifario-letec-e-lebit/ex-tarifario' },
      { label: 'MDIC/Camex - Tarifas vigentes', url: 'https://www.gov.br/mdic/pt-br/assuntos/camex/se-camex/strat/tarifas/vigentes' },
    ],
  },
  {
    id: 'real-reexportacao-cr02',
    titulo: 'Caso real CR-02/2026 - Reexportação Aduaneira & Triangulação',
    subtitulo: 'Como tratar carga não nacionalizada em CLIA, emissão de DU-E, valoração e risco fitossanitário.',
    categoria: 'pratica-real',
    dificuldade: 'avancado',
    tempo: '25 min',
    foco: 'Reexportação, DU-E, Recinto Alfandegado (CLIA Itapoá), Seller vs Shipper, MAPA/MAGA',
    resumo:
      'Dois contêineres de uva passa do Uzbequistão em recinto alfandegado (CLIA Itapoá/SC) retornaram ao exterior via DU-E sem registro de DUIMP por desacordo comercial, sendo vendidos para a Guatemala.',
    contexto: [
      'Produto: uva passa variedade Flame em caixas de 10 kg (NCM 0806.20.00).',
      'Situação aduaneira: carga nunca nacionalizada, mantida sob controle aduaneiro no CLIA Itapoá/SC.',
      'Atores da triangulação: Silk Road Foods LLC (Seller comercial / Uzbequistão), Importador BR (shipper aduaneiro), Agropecuaria del Istmo (Consignatário final na Guatemala).',
      'Desafio documental: a fatura para o comprador na Guatemala deve ser emitida pelo Seller original (Global Export), e não pelo Shipper aduaneiro no Brasil.',
    ],
    linhaDoTempo: [
      { ano: '03/2026', evento: 'Carga chega ao Brasil vinda do Uzbequistão e fica em recinto alfandegado sob controle aduaneiro.' },
      { ano: '06/2026', evento: 'Empresas fecham acordo de devolução/venda para a Guatemala sem nacionalização no Brasil.' },
      { ano: '07/2026', evento: 'Registro da DU-E 26BR001161071-7 e troca de contêineres sob supervisão alfandegária em Itapoá/SC.' },
      { ano: '08/2026', evento: 'ETA em Santo Tomás de Castilla/Guatemala e conferência de exigências fitossanitárias do MAGA.' },
    ],
    atores: ['Importador BR (shipper aduaneiro)', 'Silk Road Foods LLC (Seller Uzbequistão)', 'Agropecuaria del Istmo (Buyer Guatemala)', 'Receita Federal / CLIA Itapoá', 'MAPA / MAGA'],
    dilema:
      'Como emitir a documentação correta para desembaraço na Guatemala sem gerar duplicidade de fatura comercial e sem expor laudos sanitários conflitantes?',
    decisoes: [
      'Utilizar a fatura comercial original do Seller (Silk Road Foods LLC) no contrato GEC-237 Ap. 5.',
      'Emitir Packing List do importador brasileiro cobrindo o embarque físico reexportado.',
      'Conferir qual lote (calibrado R-RF-C vs não calibrado R-RF-UNC) foi estufado em qual contêiner antes de enviar os documentos ao destino.',
      'Não enviar cartas de rechaço sanitário antigo de outros lotes que possam confundir a fiscalização da Guatemala.',
    ],
    riscos: [
      'Se o importador emitir fatura de venda, haverá duas faturas com valores diferentes para a mesma carga, travando o desembaraço no destino.',
      'Se trocar os lotes de contêiner sem alterar o Packing List, o certificado fitossanitário não baterá com a marcação das caixas.',
      'Risco de travamento sanitário se o MAGA da Guatemala exigir certificado de reexportação emitido pelo MAPA.',
    ],
    licoes: [
      'Reexportação sem nacionalização preserva a origem da mercadoria e exige DU-E sem cobrança de impostos de importação.',
      'Shipper aduaneiro não é necessariamente o vendedor comercial da carga.',
      'Curadoria documental rigorosa evita que documentos internos de contencioso vazem para a alfândega de destino.',
    ],
    exercicio:
      'Analise a lista de documentos do caso 6129 C-D e identifique quais 2 documentos JAMAIS devem ser enviados ao corretor aduaneiro na Guatemala e por quê.',
    fontes: [
      { label: 'Manual DU-E - Reexportação sob controle aduaneiro', url: 'https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manual-due' },
    ],
  },
  {
    id: 'real-vigiagro-tamaras',
    titulo: 'Caso real CR-03/2026 - Exigência Fitossanitária VIGIAGRO em Tâmaras Medjoul',
    subtitulo: 'Manejo de exigências fiscais/sanitárias no Porto de Santos para frutas secas importadas.',
    categoria: 'pratica-real',
    dificuldade: 'intermediario',
    tempo: '20 min',
    foco: 'VIGIAGRO, MAPA, Fumigação, Licença LPCO, Porto de Santos, DUIMP',
    resumo:
      'Importação de 1 contêiner de Tâmaras Medjoul secas (NCM 0804.10.00) retida temporariamente no Porto de Santos para inspeção do VIGIAGRO e exigência de laudo de tratamento fitossanitário.',
    contexto: [
      'Produto: Tâmaras Medjoul frescas/secas em caixas (NCM 0804.10.00).',
      'Fornecedor: Levant Date Growers Co. (Jordânia/Palestina).',
      'Porto de desembarque: Santos/SP.',
      'Exigência principal: Laudo de tratamento fitossanitário (fumigação) e certidão de inspeção vegetal VIGIAGRO.',
    ],
    linhaDoTempo: [
      { ano: 'Dia 01', evento: 'Chegada do contêiner ao Porto de Santos e vinculação da DUIMP à licença LPCO/MAPA.' },
      { ano: 'Dia 03', evento: 'VIGIAGRO emite Termo de Exigência solicitando Laudo de Fumigação e amostragem física.' },
      { ano: 'Dia 05', evento: 'Apresentação do laudo com dosagem de agrotóxico/expurgo e deferimento do LPCO.' },
      { ano: 'Dia 07', evento: 'Desembaraço da DUIMP e liberação do contêiner no terminal.' },
    ],
    atores: ['Importador BR', 'Levant Date Growers (Exportador)', 'VIGIAGRO / MAPA (Fiscalização)', 'Despachante Santos'],
    dilema:
      'Como atender à exigência do VIGIAGRO sem estourar o free time e gerar custo excessivo de demurrage?',
    decisoes: [
      'Exigir que o exportador envie o Certificado de Fumigação assinado antes da atracação do navio.',
      'Anexar o comprovante de tratamento diretamente no dossiê do LPCO no Portal Único.',
      'Acompanhar a vistoria física do MAPA com representante do despachante.',
    ],
    riscos: [
      'Laudo de fumigação sem especificação de produto ou tempo de exposição gera indeferimento pelo fiscal do MAPA.',
      'Demora no atendimento da exigência acarreta diárias de contêiner (demurrage) e armazenagem no terminal portuário.',
    ],
    licoes: [
      'Documentos sanitários e fitossanitários devem ser conferidos pré-embarque.',
      'A DUIMP depende do deferimento prévio ou vinculado das licenças LPCO nos órgãos anuentes.',
    ],
    exercicio:
      'Monte a lista de checagem pré-embarque para importação de tâmaras ou frutas secas com exigência VIGIAGRO.',
    fontes: [
      { label: 'VIGIAGRO - Manual de Vistoria de Alimentos Importados', url: 'https://www.gov.br/agricultura/pt-br/assuntos/vigilancia-agropecuaria' },
    ],
  },
];

