export const CRITERIOS_MERCADO = [
  {
    id: 'demanda',
    nome: 'Demanda e tamanho do mercado',
    peso: 0.25,
    pergunta: 'Existe volume, crescimento ou nicho suficiente para justificar entrada?',
    evidencias: ['Comex Stat', 'Trade Map', 'pesquisa secundaria', 'tendencia setorial'],
  },
  {
    id: 'acesso',
    nome: 'Acesso tarifario e nao tarifario',
    peso: 0.20,
    pergunta: 'A tarifa, o tratamento administrativo e as barreiras tecnicas permitem competir?',
    evidencias: ['NCM', 'tarifa', 'LPCO', 'SPS/TBT', 'certificacao'],
  },
  {
    id: 'canal',
    nome: 'Canais e distribuicao',
    peso: 0.20,
    pergunta: 'Ha canais viaveis para vender, entregar, atender e receber?',
    evidencias: ['distribuidor', 'representante', 'marketplace B2B', 'feira', 'parceiro logistico'],
  },
  {
    id: 'competicao',
    nome: 'Competicao e posicionamento',
    peso: 0.20,
    pergunta: 'O produto brasileiro tem proposta de valor clara contra concorrentes locais e internacionais?',
    evidencias: ['preco comparado', 'diferencial', 'marca', 'certificacao', 'origem Brasil'],
  },
  {
    id: 'risco',
    nome: 'Risco pais e risco operacional',
    peso: 0.15,
    pergunta: 'Risco politico, cambial, logistico, contratual ou cultural cabe no apetite da empresa?',
    evidencias: ['risco cambial', 'prazo logistico', 'pagamento', 'cultura negocial', 'compliance'],
  },
];

export const MERCADOS_MODELO = [
  {
    id: 'eua',
    pais: 'Estados Unidos',
    perfil: 'mercado grande, competitivo e exigente em compliance, qualidade e consistencia comercial',
    notas: { demanda: 9, acesso: 6, canal: 8, competicao: 6, risco: 7 },
    recomendacao: 'Entrar por nicho, distribuidor especializado, certificacoes e narrativa de valor clara.',
  },
  {
    id: 'ue',
    pais: 'Uniao Europeia',
    perfil: 'mercado de alto poder aquisitivo, regulacao sofisticada e sensibilidade a sustentabilidade',
    notas: { demanda: 8, acesso: 6, canal: 7, competicao: 7, risco: 7 },
    recomendacao: 'Priorizar conformidade tecnica, rastreabilidade, rotulagem e agenda ESG.',
  },
  {
    id: 'mercosul',
    pais: 'MERCOSUL',
    perfil: 'proximidade regional, familiaridade cultural e potencial de preferencia tarifaria',
    notas: { demanda: 6, acesso: 8, canal: 7, competicao: 7, risco: 6 },
    recomendacao: 'Usar proximidade, regras de origem, rede comercial regional e menor complexidade logistica.',
  },
  {
    id: 'china',
    pais: 'China',
    perfil: 'mercado massivo, complexo, competitivo e dependente de parceiro local forte',
    notas: { demanda: 10, acesso: 5, canal: 5, competicao: 5, risco: 5 },
    recomendacao: 'Entrar com pesquisa profunda, parceiro validado, protecao de marca e paciencia comercial.',
  },
  {
    id: 'oriente-medio',
    pais: 'Oriente Medio',
    perfil: 'mercados com oportunidades em alimentos, beleza, construcao e produtos premium',
    notas: { demanda: 7, acesso: 6, canal: 6, competicao: 6, risco: 6 },
    recomendacao: 'Checar certificacao halal, parceiro local, feiras setoriais e requisitos documentais.',
  },
];

export const MODOS_ENTRADA = [
  {
    id: 'exportacao-indireta',
    titulo: 'Exportacao indireta',
    controle: 'baixo',
    investimento: 'baixo',
    risco: 'baixo',
    quandoUsar: 'Empresa iniciante, sem equipe internacional ou testando mercado.',
    cuidado: 'Aprendizado de mercado fica limitado e margem pode ser menor.',
  },
  {
    id: 'exportacao-direta',
    titulo: 'Exportacao direta',
    controle: 'medio',
    investimento: 'medio',
    risco: 'medio',
    quandoUsar: 'Empresa quer aprender, negociar e controlar cliente/canal.',
    cuidado: 'Exige rotina comercial, documental, cambial e logistica propria.',
  },
  {
    id: 'distribuidor',
    titulo: 'Distribuidor internacional',
    controle: 'medio',
    investimento: 'medio',
    risco: 'medio',
    quandoUsar: 'Produto precisa de estoque local, capilaridade, assistencia ou venda recorrente.',
    cuidado: 'Contrato precisa regular metas, exclusividade, territorio e uso da marca.',
  },
  {
    id: 'representante',
    titulo: 'Representante/agente',
    controle: 'medio',
    investimento: 'baixo',
    risco: 'medio',
    quandoUsar: 'Venda consultiva, B2B, prospeccao e relacionamento local.',
    cuidado: 'Comissao, compliance, poderes de representacao e anticorrupcao precisam ser claros.',
  },
  {
    id: 'joint-venture',
    titulo: 'Joint venture ou filial',
    controle: 'alto',
    investimento: 'alto',
    risco: 'alto',
    quandoUsar: 'Mercado estrategico, necessidade de presenca local e horizonte de longo prazo.',
    cuidado: 'Exige governanca, capital, due diligence, tributacao e gestao intercultural.',
  },
];

export const MIX_INTERNACIONAL = [
  {
    id: 'produto',
    titulo: 'Produto',
    pergunta: 'O que precisa ser adaptado para o mercado alvo?',
    decisoes: ['embalagem', 'rotulagem', 'idioma', 'certificacao', 'padrao tecnico', 'pos-venda'],
  },
  {
    id: 'preco',
    titulo: 'Preco',
    pergunta: 'O preco internacional sustenta margem depois de Incoterm, tributos, cambio e canal?',
    decisoes: ['FOB/CIF/DDP', 'margem do distribuidor', 'hedge', 'desconto por volume', 'preco psicologico'],
  },
  {
    id: 'praca',
    titulo: 'Praca',
    pergunta: 'Como o produto chega ao cliente com prazo, custo e servico aceitaveis?',
    decisoes: ['canal direto', 'distribuidor', 'e-commerce B2B', 'armazem local', 'lead time'],
  },
  {
    id: 'promocao',
    titulo: 'Promocao',
    pergunta: 'Como gerar confianca antes de ter historico no mercado?',
    decisoes: ['feira internacional', 'rodada de negocios', 'catalogo', 'amostra', 'certificacoes', 'case'],
  },
];

export const ROTEIRO_PLANO_INTERNACIONALIZACAO = [
  'Definir produto, NCM, proposta de valor e capacidade produtiva exportavel.',
  'Selecionar 3 mercados candidatos e comparar dados de demanda, acesso, canal, competicao e risco.',
  'Escolher mercado prioritario e justificar com evidencia, nao com intuicao.',
  'Definir modo de entrada, parceiro/canal, Incoterm provavel e politica de preco.',
  'Adaptar produto, embalagem, rotulagem, certificacoes e materiais comerciais.',
  'Planejar promocao: feira, rodada, amostra, contato B2B, SECOM, ApexBrasil ou plataforma digital.',
  'Definir metas de 90 dias, documentos necessarios e criterio de abandono ou escala.',
];

export const FONTES_MARKETING_INTERNACIONAL = [
  {
    label: 'Siscomex - Pesquisa de Mercado',
    url: 'https://www.gov.br/siscomex/pt-br/servicos/aprendendo-a-exportar/2-identificacao-do-mercado-alvo/pesquisa-de-mercado',
  },
  {
    label: 'MDIC - Estatisticas de Comercio Exterior',
    url: 'https://www.gov.br/mdic/pt-br/assuntos/comercio-exterior/estatisticas',
  },
  {
    label: 'Comex Stat',
    url: 'https://comexstat.mdic.gov.br/pt/home',
  },
  {
    label: 'ApexBrasil',
    url: 'https://www.apexbrasil.com.br/',
  },
];
