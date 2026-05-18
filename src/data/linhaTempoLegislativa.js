export const CATEGORIAS_LEGISLATIVAS = [
  { id: 'base', label: 'Base aduaneira', cor: '#1351B4', bg: '#E0EDFF' },
  { id: 'digital', label: 'Digitalizacao', cor: '#155E75', bg: '#E0F2FE' },
  { id: 'facilitacao', label: 'Facilitacao', cor: '#0C5621', bg: '#DCEFD8' },
  { id: 'logistica', label: 'Portos e logistica', cor: '#92400E', bg: '#FDE68A' },
  { id: 'compliance', label: 'Compliance e risco', cor: '#7F1D1D', bg: '#FEE2E2' },
  { id: 'sustentabilidade', label: 'Sustentabilidade', cor: '#4D7C0F', bg: '#ECFCCB' },
];

export const LINHA_TEMPO_LEGISLATIVA = [
  {
    id: 'dl-37-1966',
    ano: '1966',
    titulo: 'Decreto-Lei 37/1966 - estrutura aduaneira moderna',
    categoria: 'base',
    orgao: 'Presidencia da Republica',
    tipo: 'Norma estruturante',
    resumo:
      'Marco historico da legislacao aduaneira brasileira, base para conceitos de controle aduaneiro, tributos e regimes depois consolidados no Regulamento Aduaneiro.',
    impacto:
      'Ajuda a entender por que despacho, jurisdicao, regimes e penalidades seguem uma logica administrativa propria.',
    antesDepois: {
      antes: 'Procedimentos mais dispersos e menos integrados.',
      depois: 'Base normativa para consolidar controle, fiscalizacao e tributacao aduaneira.',
    },
    modulos: ['duimp', 'due', 'regimesCompliance'],
    perguntas: [
      'Qual e o papel da autoridade aduaneira no controle de mercadorias?',
      'Que diferenca existe entre norma de base e procedimento operacional?',
    ],
    fonte: {
      label: 'Planalto - Decreto-Lei 37/1966',
      url: 'https://www.planalto.gov.br/ccivil_03/decreto-lei/del0037.htm',
    },
  },
  {
    id: 'decreto-660-1992',
    ano: '1992',
    titulo: 'Decreto 660/1992 - criacao do Siscomex',
    categoria: 'digital',
    orgao: 'Presidencia da Republica',
    tipo: 'Sistema integrado',
    resumo:
      'Institui o Siscomex como instrumento administrativo para integrar registro, acompanhamento e controle das operacoes de comercio exterior.',
    impacto:
      'Marca a passagem de processos baseados em papel para fluxos computadorizados de informacao governamental.',
    antesDepois: {
      antes: 'Declaracoes, carimbos e assinaturas com baixa integracao entre orgaos.',
      depois: 'Registro e controle por fluxo unico computadorizado de informacoes.',
    },
    modulos: ['timeline', 'duimp', 'due'],
    perguntas: [
      'Por que o Siscomex foi uma ruptura operacional?',
      'Que riscos surgem quando dados de orgaos diferentes nao conversam?',
    ],
    fonte: {
      label: 'Receita Federal - Sistema Integrado de Comercio Exterior',
      url: 'https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/importacao-e-exportacao/sistema-integrado-de-comercio-exterior-siscomex',
    },
  },
  {
    id: 'decreto-6759-2009',
    ano: '2009',
    titulo: 'Decreto 6.759/2009 - Regulamento Aduaneiro',
    categoria: 'base',
    orgao: 'Presidencia da Republica',
    tipo: 'Regulamento',
    resumo:
      'Regulamenta administracao aduaneira, fiscalizacao, controle e tributacao das operacoes de comercio exterior.',
    impacto:
      'E a espinha dorsal para entender despacho, regimes aduaneiros, tributos, controle de carga, infracoes e penalidades.',
    antesDepois: {
      antes: 'Regras espalhadas em varios diplomas e atos complementares.',
      depois: 'Consolidacao operacional em um regulamento de referencia para aduana.',
    },
    modulos: ['duimp', 'due', 'li', 'regimesCompliance', 'exigenciasFiscais'],
    perguntas: [
      'Onde termina a logica comercial e comeca a logica aduaneira?',
      'Quais partes de uma operacao precisam de lastro documental?',
    ],
    fonte: {
      label: 'Planalto - Decreto 6.759/2009',
      url: 'https://www.planalto.gov.br/ccivil_03/_ato2007-2010/2009/decreto/d6759.htm',
    },
  },
  {
    id: 'lei-portos-2013',
    ano: '2013',
    titulo: 'Lei 12.815/2013 - marco legal dos portos',
    categoria: 'logistica',
    orgao: 'Presidencia da Republica',
    tipo: 'Lei setorial',
    resumo:
      'Organiza exploracao de portos e instalacoes portuarias e reforca a necessidade de alfandegamento para entrada e saida de mercadorias do exterior.',
    impacto:
      'Conecta infraestrutura portuaria, alfandegamento, operadores e logistica internacional.',
    antesDepois: {
      antes: 'Discussao portuaria mais fragmentada entre concessoes, terminais e operacao.',
      depois: 'Marco setorial para organizacao de exploracao portuaria e terminais.',
    },
    modulos: ['logistica', 'due', 'duimp'],
    perguntas: [
      'Por que alfandegamento e essencial para COMEX?',
      'Como porto, terminal e operador afetam prazo e custo?',
    ],
    fonte: {
      label: 'Planalto - Lei 12.815/2013',
      url: 'https://www.planalto.gov.br/ccivil_03/_Ato2011-2014/2013/Lei/L12815.htm',
    },
  },
  {
    id: 'portal-unico',
    ano: '2014+',
    titulo: 'Programa Portal Unico de Comercio Exterior',
    categoria: 'digital',
    orgao: 'Receita Federal / SECEX',
    tipo: 'Programa de modernizacao',
    resumo:
      'Programa de janela unica para reduzir burocracia, tempo e custos nas exportacoes e importacoes brasileiras.',
    impacto:
      'Base conceitual para DU-E, DUIMP, LPCO, anexacao eletronica e integracao de orgaos anuentes.',
    antesDepois: {
      antes: 'Sistemas e etapas dispersas entre diferentes orgaos e documentos.',
      depois: 'Interface unica e dados compartilhados para operadores e governo.',
    },
    modulos: ['timeline', 'due', 'duimp', 'lpco', 'li'],
    perguntas: [
      'Que informacoes deveriam ser prestadas uma unica vez?',
      'Qual modulo do simulador representa melhor o conceito de janela unica?',
    ],
    fonte: {
      label: 'Siscomex - Programa Portal Unico',
      url: 'https://www.gov.br/siscomex/pt-br/programa-portal-unico',
    },
  },
  {
    id: 'acordo-facilitacao-2017',
    ano: '2017',
    titulo: 'Acordo de Facilitacao de Comercio da OMC',
    categoria: 'facilitacao',
    orgao: 'OMC / Governo brasileiro',
    tipo: 'Acordo internacional',
    resumo:
      'Acordo internacional que impulsiona publicidade de informacoes, guiche unico, gestao de risco, cooperacao aduaneira e simplificacao de procedimentos.',
    impacto:
      'Explica a pressao por transparencia, reducao de redundancia documental e foco em gerenciamento de risco.',
    antesDepois: {
      antes: 'Facilitacao dependia mais de iniciativas internas isoladas.',
      depois: 'Facilitacao passa a ser compromisso internacional com medidas concretas.',
    },
    modulos: ['timeline', 'duimp', 'due', 'exigenciasFiscais'],
    perguntas: [
      'Como transparencia reduz custo operacional?',
      'Por que gestao de risco e melhor que fiscalizacao integral de todos os casos?',
    ],
    fonte: {
      label: 'MDIC - Acordo de Facilitacao de Comercio da OMC',
      url: 'https://www.gov.br/mdic/pt-br/assuntos/noticias/mdic/entra-em-vigor-em-ambito-internacional-o-acordo-sobre-facilitacao-de-comercio-da-omc',
    },
  },
  {
    id: 'due-cct',
    ano: '2017+',
    titulo: 'DU-E e CCT - novo processo de exportacao',
    categoria: 'digital',
    orgao: 'Siscomex',
    tipo: 'Processo digital',
    resumo:
      'DU-E e Controle de Carga e Transito de Exportacao consolidam dados da declaracao e movimentacao da carga no Portal Siscomex.',
    impacto:
      'Liga nota fiscal, declaracao, recepcao de carga, embarque e controle logistico em fluxo digital.',
    antesDepois: {
      antes: 'Declaracao e controle fisico/logistico com mais etapas apartadas.',
      depois: 'Dados da exportacao e da carga trafegam no ecossistema do Portal Unico.',
    },
    modulos: ['due', 'logistica', 'timeline'],
    perguntas: [
      'Onde a NF-e entra no fluxo de exportacao?',
      'Por que controle de carga e tao importante quanto a declaracao?',
    ],
    fonte: {
      label: 'Siscomex - Perguntas frequentes exportacao',
      url: 'https://www.gov.br/siscomex/pt-br/informacoes/perguntas-frequentes/perguntas-frequentes-exportacao',
    },
  },
  {
    id: 'duimp',
    ano: '2018+',
    titulo: 'DUIMP - Declaracao Unica de Importacao',
    categoria: 'digital',
    orgao: 'Receita Federal / SECEX',
    tipo: 'Processo digital',
    resumo:
      'A DUIMP e formulada pelo importador no Portal Unico e substitui gradualmente a logica tradicional da DI em fluxos de importacao.',
    impacto:
      'Organiza dados da importacao em modelo mais integrado, com catalogo, LPCO e potencial de reducao de redundancias.',
    antesDepois: {
      antes: 'DI e licenciamentos mais separados, com repeticao de informacoes.',
      depois: 'Declaracao e dados do produto caminham para modelo integrado no Portal Unico.',
    },
    modulos: ['duimp', 'di', 'li', 'lpco', 'catalogo'],
    perguntas: [
      'Que informacoes da mercadoria deveriam nascer no catalogo?',
      'Quando faz sentido comparar DI legacy com DUIMP?',
    ],
    fonte: {
      label: 'Receita Federal - Portal Unico Siscomex / DUIMP',
      url: 'https://www.gov.br/receitafederal./pt-br/assuntos/aduana-e-comercio-exterior/manuais/despacho-de-importacao/sistemas/duimp/sistema-pucomex/sistema-portal-unico-de-comercio-exterior-pucomex',
    },
  },
  {
    id: 'oea',
    ano: '2014+',
    titulo: 'Programa OEA - Operador Economico Autorizado',
    categoria: 'compliance',
    orgao: 'Receita Federal',
    tipo: 'Certificacao',
    resumo:
      'Reconhece intervenientes que atendem criterios e requisitos de seguranca, conformidade e confiabilidade nas operacoes de comercio exterior.',
    impacto:
      'Introduz a ideia de parceiro confiavel, tratamento baseado em risco e ganhos de previsibilidade para operadores certificados.',
    antesDepois: {
      antes: 'Controle aduaneiro com pouca diferenciacao por maturidade de compliance.',
      depois: 'Operadores de menor risco podem obter beneficios e reconhecimento formal.',
    },
    modulos: ['regimesCompliance', 'exigenciasFiscais', 'timeline'],
    perguntas: [
      'Que controles internos uma empresa precisa provar para ser confiavel?',
      'Como OEA muda a relacao entre empresa e aduana?',
    ],
    fonte: {
      label: 'Receita Federal - Programa OEA',
      url: 'https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/importacao-e-exportacao/oea',
    },
  },
  {
    id: 'decreto-11577-2023',
    ano: '2023',
    titulo: 'Decreto 11.577/2023 - guiche unico eletronico',
    categoria: 'facilitacao',
    orgao: 'Presidencia da Republica',
    tipo: 'Decreto de modernizacao',
    resumo:
      'Altera o Decreto 660/1992 e explicita o guiche unico eletronico para comercio exterior por meio do Portal Unico do Siscomex.',
    impacto:
      'Reforca juridicamente o papel do Portal Unico como infraestrutura central de modernizacao e simplificacao.',
    antesDepois: {
      antes: 'Portal Unico ja existia como programa e pratica de modernizacao.',
      depois: 'Guiche unico eletronico ganha previsao normativa expressa no Decreto 660.',
    },
    modulos: ['timeline', 'duimp', 'due', 'lpco'],
    perguntas: [
      'Por que conceito de guiche unico precisa de base normativa?',
      'Que dados deveriam ser reaproveitados entre orgaos anuentes?',
    ],
    fonte: {
      label: 'Planalto - Decreto 11.577/2023',
      url: 'https://www.planalto.gov.br/ccivil_03/_Ato2023-2026/2023/Decreto/D11577.htm',
    },
  },
  {
    id: 'oea-integrado-2024',
    ano: '2024',
    titulo: 'OEA-Integrado - participacao de orgaos anuentes',
    categoria: 'compliance',
    orgao: 'Receita Federal',
    tipo: 'Integracao institucional',
    resumo:
      'Aprimora regras para participacao de orgaos e entidades da administracao publica no Programa OEA-Integrado.',
    impacto:
      'Mostra a evolucao do compliance de uma relacao empresa-aduana para um ecossistema com anuentes e outros controles.',
    antesDepois: {
      antes: 'Beneficios e controles concentrados na esfera aduaneira.',
      depois: 'Modelo integrado busca envolver orgaos anuentes no tratamento diferenciado.',
    },
    modulos: ['regimesCompliance', 'li', 'lpco'],
    perguntas: [
      'Como anuentes mudam o valor pratico de uma certificacao OEA?',
      'Que controles internos servem para mais de um orgao?',
    ],
    fonte: {
      label: 'Receita Federal - OEA-Integrado',
      url: 'https://www.gov.br/receitafederal/pt-br/assuntos/noticias/2024/julho/receita-federal-aprimora-programa-oea-integrado-para-facilitar-operacoes-internacionais',
    },
  },
  {
    id: 'cbam-2026',
    ano: '2026',
    titulo: 'CBAM - regime definitivo da Uniao Europeia',
    categoria: 'sustentabilidade',
    orgao: 'Comissao Europeia',
    tipo: 'Regulacao ambiental/comercial',
    resumo:
      'O mecanismo europeu de ajuste de carbono na fronteira entra no regime definitivo em 2026 apos fase transitoria de 2023 a 2025.',
    impacto:
      'Eleva dados de carbono, verificacao de emissoes e custo ambiental ao mesmo nivel de documentos comerciais e aduaneiros.',
    antesDepois: {
      antes: 'Fase transitoria focada em reporte e aprendizagem.',
      depois: 'Regime definitivo com declarantes autorizados, certificados e custo associado a emissoes incorporadas.',
    },
    modulos: ['estudosCaso', 'proforma', 'financeiro'],
    perguntas: [
      'Como precificar carbono em uma Proforma para a UE?',
      'Quem deve assumir risco por dado ambiental incorreto?',
    ],
    fonte: {
      label: 'European Commission - CBAM',
      url: 'https://taxation-customs.ec.europa.eu/carbon-border-adjustment-mechanism_en',
    },
  },
];
