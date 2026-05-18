export const PRINCIPIOS_OMC = [
  {
    id: 'nmf',
    titulo: 'Nacao mais favorecida (NMF)',
    resumo:
      'O beneficio concedido a um membro da OMC tende a ser estendido aos demais membros, salvo excecoes como acordos preferenciais compativeis com as regras multilaterais.',
    perguntaProfissional: 'Existe tratamento tarifario ou regulatorio diferente por origem? Se sim, qual excecao justifica?',
    sinais: ['tarifa por pais', 'preferencia tarifaria', 'origem declarada', 'tratamento discriminatorio'],
    riscos: ['uso indevido de origem preferencial', 'beneficio aplicado sem base documental', 'questionamento por parceiro comercial'],
    fonte: 'WTO - Principles of the trading system',
  },
  {
    id: 'tratamento-nacional',
    titulo: 'Tratamento nacional',
    resumo:
      'Depois de internalizado no mercado, o produto, servico ou titular estrangeiro nao deve receber tratamento menos favoravel que o nacional equivalente.',
    perguntaProfissional: 'A exigencia interna pesa mais sobre o importado do que sobre o similar nacional?',
    sinais: ['tributo interno', 'rotulagem', 'licenca pos-importacao', 'inspecao domestica'],
    riscos: ['barreira regulatoria disfarcada', 'custo nao previsto apos o desembaraco', 'litigio por discriminacao interna'],
    fonte: 'WTO - Principles of the trading system',
  },
  {
    id: 'transparencia',
    titulo: 'Transparencia e previsibilidade',
    resumo:
      'Regras de comercio precisam ser publicas, administradas de forma previsivel e acompanhadas por mecanismos de notificacao e revisao.',
    perguntaProfissional: 'A regra aplicavel esta publicada, vigente e rastreavel ate a autoridade competente?',
    sinais: ['consulta publica', 'notificacao SPS/TBT', 'manual operacional', 'licenciamento nao automatico'],
    riscos: ['prazo incerto', 'exigencia surpresa', 'falha de compliance por norma desatualizada'],
    fonte: 'WTO - Principles of the trading system',
  },
  {
    id: 'vinculacao-tarifaria',
    titulo: 'Consolidacao tarifaria',
    resumo:
      'Membros registram compromissos tarifarios maximos em listas de concessoes, criando teto juridico para aumentos de tarifa.',
    perguntaProfissional: 'A tarifa aplicada esta coerente com a tarifa consolidada e com eventual preferencia?',
    sinais: ['TEC', 'lista de concessoes', 'ex-tarifario', 'elevacao temporaria de imposto'],
    riscos: ['erro de custo landed', 'mudanca de margem por tarifa', 'decisao de sourcing baseada em aliquota incompleta'],
    fonte: 'WTO - Tariffs and schedules',
  },
  {
    id: 'concorrencia-leal',
    titulo: 'Concorrencia leal e remedios comerciais',
    resumo:
      'O sistema admite respostas a dumping, subsidios e surtos de importacao quando requisitos tecnicos e legais sao demonstrados.',
    perguntaProfissional: 'O preco baixo e eficiencia real, dumping, subsidio ou deslocamento temporario de mercado?',
    sinais: ['direito antidumping', 'medida compensatoria', 'salvaguarda', 'investigacao SDCOM'],
    riscos: ['cotacao artificialmente barata', 'origem de circunvencao', 'custo final maior que o previsto'],
    fonte: 'Siscomex / MDIC - OMC e defesa comercial',
  },
];

export const ACORDOS_OMC = [
  {
    id: 'gatt',
    sigla: 'GATT 1994',
    nome: 'Comercio de bens',
    quandoUsar: 'Operacoes de importacao ou exportacao de mercadorias fisicas.',
    decisao: 'Verificar tarifa, tratamento de origem, excecoes gerais e coerencia da politica comercial.',
    exemplos: ['tarifa de importacao', 'restricao quantitativa', 'excecao ambiental', 'tratamento nacional em bens'],
  },
  {
    id: 'agricultura',
    sigla: 'AoA',
    nome: 'Acordo sobre Agricultura',
    quandoUsar: 'Alimentos, commodities agricolas, acucar, carnes, graos, algodao e cadeias agroindustriais.',
    decisao: 'Avaliar acesso a mercado, quotas, subsidios, apoio interno e risco de contencioso agricola.',
    exemplos: ['quotas tarifarias', 'subsidios agricolas', 'DS267 algodao', 'barreiras em produtos agro'],
  },
  {
    id: 'sps',
    sigla: 'SPS',
    nome: 'Medidas sanitarias e fitossanitarias',
    quandoUsar: 'Produtos sujeitos a risco sanitario, fitossanitario, animal, vegetal ou alimentar.',
    decisao: 'Checar certificado, autoridade anuente, base cientifica e equivalencia de controles.',
    exemplos: ['carne', 'frutas', 'sementes', 'alimentos', 'certificado sanitario'],
  },
  {
    id: 'tbt',
    sigla: 'TBT',
    nome: 'Barreiras tecnicas ao comercio',
    quandoUsar: 'Produtos com padrao tecnico, rotulagem, desempenho, seguranca, qualidade ou ensaio.',
    decisao: 'Confirmar regulamento tecnico, organismo certificador, ensaios aceitos e rotulagem exigida.',
    exemplos: ['eletronicos', 'maquinas', 'brinquedos', 'cosmeticos', 'etiquetagem energetica'],
  },
  {
    id: 'gats',
    sigla: 'GATS',
    nome: 'Comercio de servicos',
    quandoUsar: 'Servicos transfronteiricos, presenca comercial, profissionais, tecnologia e logistica.',
    decisao: 'Identificar modo de prestacao, lista de compromissos e restricoes de mercado.',
    exemplos: ['consultoria', 'software como servico', 'logistica', 'financeiro', 'telecomunicacoes'],
  },
  {
    id: 'trips',
    sigla: 'TRIPS',
    nome: 'Propriedade intelectual',
    quandoUsar: 'Marcas, patentes, tecnologia, medicamentos, licenciamento e transferencia de know-how.',
    decisao: 'Checar titularidade, licenca, protecao no destino e risco de violacao ou copia.',
    exemplos: ['marca internacional', 'patente farmaceutica', 'software', 'design industrial'],
  },
  {
    id: 'valoracao',
    sigla: 'CVA',
    nome: 'Valoracao aduaneira',
    quandoUsar: 'Importacao com partes relacionadas, royalties, assistencias ou ajustes ao valor declarado.',
    decisao: 'Validar metodo de valoracao, ajustes obrigatorios e lastro documental do preco.',
    exemplos: ['royalties', 'ferramental', 'comissao', 'parte relacionada', 'preco subfaturado'],
  },
  {
    id: 'facilitacao',
    sigla: 'TFA',
    nome: 'Facilitacao de comercio',
    quandoUsar: 'Fluxos aduaneiros, janela unica, gestao de risco, publicacao de regras e cooperacao.',
    decisao: 'Projetar operacao com dados consistentes, menos redundancia documental e foco em risco.',
    exemplos: ['Portal Unico', 'DU-E', 'DUIMP', 'LPCO', 'publicacao antecipada de regras'],
  },
];

export const CENARIOS_REGULATORIOS = [
  {
    id: 'agro-exportacao',
    titulo: 'Exportacao agroalimentar',
    gatilhos: ['carne', 'fruta', 'soja', 'milho', 'acucar', 'cafe', 'alimento', 'sementes'],
    acordos: ['gatt', 'agricultura', 'sps', 'tbt', 'facilitacao'],
    checklist: [
      'Confirmar exigencia sanitaria ou fitossanitaria do pais de destino.',
      'Validar NCM, certificado aplicavel e autoridade anuente.',
      'Mapear tarifa, quota ou preferencia por acordo comercial.',
      'Preparar evidencia de origem, qualidade, rotulagem e rastreabilidade.',
    ],
  },
  {
    id: 'industrial-importacao',
    titulo: 'Importacao industrial',
    gatilhos: ['maquina', 'equipamento', 'eletronico', 'pneu', 'auto', 'peca', 'quimico'],
    acordos: ['gatt', 'tbt', 'valoracao', 'facilitacao'],
    checklist: [
      'Verificar NCM, TEC, ex-tarifario e tratamento administrativo.',
      'Checar regulamento tecnico, ensaio, certificacao e rotulagem.',
      'Investigar antidumping, medida compensatoria ou salvaguarda.',
      'Revisar valor aduaneiro, partes relacionadas e documentos comerciais.',
    ],
  },
  {
    id: 'tecnologia-servicos',
    titulo: 'Tecnologia, servicos e propriedade intelectual',
    gatilhos: ['software', 'servico', 'marca', 'patente', 'licenca', 'royalty', 'dados'],
    acordos: ['gats', 'trips', 'tbt', 'facilitacao'],
    checklist: [
      'Classificar se ha mercadoria, servico, licenca ou combinacao contratual.',
      'Definir titularidade de marca, software, patente ou know-how.',
      'Avaliar tributacao, cambio, remessa e contrato internacional.',
      'Checar se o pais de destino impoe restricao regulatoria ou de dados.',
    ],
  },
  {
    id: 'origem-preferencial',
    titulo: 'Acordo preferencial e origem',
    gatilhos: ['mercosul', 'aladi', 'ue', 'preferencia', 'origem', 'certificado'],
    acordos: ['gatt', 'facilitacao'],
    checklist: [
      'Identificar acordo comercial aplicavel e regra de origem especifica.',
      'Calcular ganho tarifario versus custo documental de comprovar origem.',
      'Emitir certificado de origem simulado e guardar lastro produtivo.',
      'Checar risco de acumulacao, triangulacao ou origem indevida.',
    ],
  },
];

export const PLAYBOOK_REGULACAO = [
  {
    etapa: '1. Enquadrar',
    objetivo: 'Definir produto, NCM, origem, destino, tipo de operacao e modelo de negocio.',
    entrega: 'Ficha regulatoria inicial com dados minimos da operacao.',
  },
  {
    etapa: '2. Mapear regras',
    objetivo: 'Conectar a operacao aos principios, acordos e autoridades aplicaveis.',
    entrega: 'Matriz OMC: acordo, risco, evidencia e acao preventiva.',
  },
  {
    etapa: '3. Simular impacto',
    objetivo: 'Transformar risco juridico-regulatorio em prazo, custo, documento e decisao comercial.',
    entrega: 'Recomendacao operacional com custo, prazo, barreira e alternativa.',
  },
  {
    etapa: '4. Defender criterio',
    objetivo: 'Explicar a decisao como profissional: fundamentos, limites, controles e proximos passos.',
    entrega: 'Parecer curto para diretoria, despachante, cliente ou comprador.',
  },
];

export const FONTES_REGULACAO = [
  {
    label: 'WTO - Principles of the trading system',
    url: 'https://www.wto.org/english/thewto_e/whatis_e/tif_e/fact2_e.htm',
  },
  {
    label: 'Siscomex - Organizacao Mundial do Comercio (OMC)',
    url: 'https://www.gov.br/siscomex/pt-br/acordos-comerciais/omc',
  },
  {
    label: 'MAPA - Orgaos de Solucao de Controversias',
    url: 'https://www.gov.br/agricultura/pt-br/assuntos/relacoes-internacionais/negociacoes-comerciais/omc-organizacao-mundial-do-comercio/orgaos-de-solucao-de-controversias',
  },
];
