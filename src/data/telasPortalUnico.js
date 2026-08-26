/**
 * ANATOMIA DAS TELAS DO PORTAL ÚNICO
 *
 * Recriação fiel das telas reproduzidas nos manuais oficiais: ordem dos
 * campos, agrupamento em seções, abas, quais campos são obrigatórios e onde
 * ficam os botões.
 *
 * POR QUE ISTO EXISTE
 * A extração de texto dos manuais perde exatamente o que mais importa numa
 * tela: o asterisco de obrigatoriedade, a disposição em colunas e a ordem dos
 * campos. Duas coisas foram corrigidas por causa das capturas — em Operador
 * Estrangeiro, "Logradouro" e "Cidade" são obrigatórios, o que o texto corrido
 * não deixava ver.
 *
 * As telas são REPRODUZIDAS em HTML, não copiadas como imagem: o simulador já
 * replica o design gov.br, e assim a tela acompanha tema e largura.
 *
 * Fontes por tela no campo `fonte`.
 */

export const TIPOS_CAMPO = Object.freeze({
  TEXTO: 'texto',
  SELECT: 'select',
  DATA: 'data',
  RADIO: 'radio',
  ROTULO: 'rotulo',
});

export const TELAS_PORTAL = Object.freeze([
  // ============================================================
  {
    id: 'lpco-inclusao',
    trilha: 'lpco',
    titulo: 'Inclusão de Pedido de LPCO',
    subtitulo: 'Cota Desabastecimento — Peso Líquido — única operação',
    fonte: 'Manual TA/LPCO — Visão Importador, item 2.2',
    nota:
      'O título da tela traz o nome do modelo escolhido. Os dados do importador vêm preenchidos do cadastro; ' +
      'o único campo do topo que o requerente decide é a indicação de importação para terceiros.',
    abas: [
      { nome: 'Formulário LPCO', ativa: true },
      { nome: 'Informações Gerais' },
    ],
    secoes: [
      {
        titulo: 'Dados Gerais',
        campos: [
          { label: 'CPF/CNPJ do importador', tipo: 'texto', largura: 6, somenteLeitura: true, valor: '••.•••.•••/••••-••' },
          { label: 'Nome do Importador', tipo: 'texto', largura: 6, somenteLeitura: true, valor: 'IMPORTADORA •••••••' },
          { label: 'Endereço do Importador', tipo: 'texto', largura: 8, somenteLeitura: true, valor: 'AV. ••••••••' },
          { label: 'Bairro', tipo: 'texto', largura: 4, somenteLeitura: true, valor: 'OCT•••' },
          {
            label: 'Indicação de importação para terceiros',
            tipo: 'select',
            largura: 6,
            obrigatorio: true,
            valor: 'Importação Direta',
            ajuda: 'Escolhendo conta e ordem ou encomenda, o sistema abre o campo de CNPJ do adquirente ou do encomendante.',
          },
        ],
      },
      {
        titulo: 'Lista de itens',
        botoes: [{ label: 'Adicionar novo item', tipo: 'escuro' }],
        nota: 'Cada item do LPCO comporta um código de catálogo e um único fabricante ou produtor.',
      },
    ],
    acoes: [
      { label: 'Salvar Rascunho', tipo: 'secundario' },
      { label: 'Registrar', tipo: 'primario' },
    ],
  },

  // ============================================================
  {
    id: 'operador-estrangeiro',
    trilha: 'operador',
    titulo: 'Inclusão de Operador Estrangeiro',
    fonte: 'Manual do Importador, Operador Estrangeiro, Catálogo e Classif, item 2.2',
    nota:
      'Código, Versão e Situação aparecem à direita mas não são preenchidos pelo usuário: o sistema atribui ao salvar. ' +
      'Diferentemente do Catálogo de Produtos, o operador não recebe um código visível.',
    abas: [
      { nome: 'Dados Básicos', ativa: true },
      { nome: 'Histórico' },
    ],
    secoes: [
      {
        campos: [
          { label: 'CPF/CNPJ raiz da empresa responsável', tipo: 'select', largura: 4, obrigatorio: true, valor: 'Selecione...' },
          { label: 'País do Operador Estrangeiro', tipo: 'select', largura: 4, obrigatorio: true, valor: 'Selecione...' },
          { label: 'Número de identificação (TIN)', tipo: 'texto', largura: 4, ajuda: 'Opcional na inclusão comum, obrigatório na inclusão com data retroativa. É a chave para diversos benefícios.' },

          { label: 'Código', tipo: 'rotulo', largura: 4, valor: 'atribuído pelo sistema' },
          { label: 'Versão', tipo: 'rotulo', largura: 4, valor: 'atribuída pelo sistema' },
          { label: 'Situação', tipo: 'rotulo', largura: 4, valor: 'Ativado ao salvar' },

          { label: 'Nome', tipo: 'texto', largura: 6, obrigatorio: true },
          { label: 'E-mail', tipo: 'texto', largura: 6 },

          { label: 'Código interno', tipo: 'texto', largura: 4 },
          { label: 'Código postal', tipo: 'texto', largura: 4, ajuda: 'Somente números, sem hífen.' },
          { label: 'Logradouro', tipo: 'texto', largura: 4, obrigatorio: true },

          { label: 'Cidade', tipo: 'texto', largura: 4, obrigatorio: true },
          { label: 'Subdivisão (Estado, província)', tipo: 'select', largura: 4, valor: 'Selecione...', ajuda: 'A lista depende da cidade selecionada.' },
        ],
      },
      {
        titulo: 'Identificação Adicional',
        expansivel: true,
        campos: [
          { label: 'Número', tipo: 'texto', largura: 4, obrigatorio: true },
          { label: 'Agência emissora', tipo: 'select', largura: 4, obrigatorio: true, valor: 'Selecione' },
        ],
        botoes: [{ label: 'Incluir', tipo: 'escuro' }],
        grade: {
          colunas: ['Número', 'Agência emissora'],
          vazia: 'Nenhum resultado encontrado',
        },
      },
    ],
    acoes: [{ label: 'Salvar', tipo: 'primario' }],
  },

  // ============================================================
  {
    id: 'due-local-despacho',
    trilha: 'due',
    titulo: 'DU-E — Local de Despacho e Embarque',
    subtitulo: 'Passo 1, variante fora de recinto aduaneiro',
    fonte: 'Manual de Preenchimento da DU-E, item 1.1, passo 1',
    nota:
      'O radio "Em recinto aduaneiro" comanda a tela: marcando Não, o sistema abre responsável, coordenadas ' +
      'geográficas e endereço. Em despacho domiciliar, o responsável pelo local é sempre o exportador.',
    secoes: [
      {
        titulo: 'Local de Despacho',
        campos: [
          { label: 'Unidade da RFB', tipo: 'select', largura: 12, obrigatorio: true, valor: 'Selecione...' },
          { label: 'Em recinto aduaneiro', tipo: 'radio', largura: 12, obrigatorio: true, opcoes: ['Sim', 'Não'], marcada: 'Não' },
          { label: 'CNPJ/CPF do responsável pelo local de despacho', tipo: 'texto', largura: 6, obrigatorio: true, condicional: true },
          { label: 'Latitude', tipo: 'texto', largura: 4, obrigatorio: true, condicional: true },
          { label: 'Longitude', tipo: 'texto', largura: 4, obrigatorio: true, condicional: true },
          { label: 'Endereço', tipo: 'texto', largura: 12, obrigatorio: true, condicional: true },
          { label: 'Despacho domiciliar', tipo: 'radio', largura: 12, obrigatorio: true, opcoes: ['Sim', 'Não'], marcada: 'Sim', condicional: true },
        ],
      },
      {
        titulo: 'Local de Embarque / Transposição de Fronteira',
        campos: [
          { label: 'Unidade da RFB', tipo: 'select', largura: 12, obrigatorio: true, valor: 'Selecione...' },
          { label: 'Em recinto aduaneiro', tipo: 'radio', largura: 12, obrigatorio: true, opcoes: ['Sim', 'Não'], marcada: 'Não' },
          { label: 'Referência de endereço', tipo: 'texto', largura: 12, condicional: true },
        ],
      },
    ],
  },

  // ============================================================
  {
    id: 'historico-versoes',
    trilha: 'catalogo',
    titulo: 'Histórico de Alterações',
    subtitulo: 'Catálogo de Produtos e Operador Estrangeiro',
    fonte: 'Manual do Importador, Operador Estrangeiro, Catálogo e Classif, itens 2.6 e 3.2.4',
    nota:
      'A grade mostra a mecânica de versionamento na prática. Repare na versão 2.1: ela nasce ativada pela ' +
      'retificação e é desativada em seguida — versão retificada vale para operações já registradas, não para novas. ' +
      'E veja que criar versão com data retroativa desativa a versão anterior.',
    grade: {
      colunas: ['Data/Hora', 'Versão', 'Situação', 'Observação'],
      linhas: [
        ['13/07/2021 09:35', '4', 'Ativado', 'Criação de novo operador estrangeiro com data retroativa'],
        ['13/07/2021 09:35', '3', 'Desativado', 'Desativação da versão 3'],
        ['17/09/2020 10:17', '3', 'Ativado', 'Ativação da versão 3'],
        ['16/09/2020 19:38', '2.1', 'Desativado', 'Retificação da versão do Operador Estrangeiro'],
        ['16/09/2020 18:49', '2.1', 'Ativado', 'Retificação da versão do Operador Estrangeiro'],
        ['16/09/2020 19:18', '2', 'Desativado', 'Desativação da versão 2'],
        ['16/09/2020 18:49', '2', 'Ativado', 'Ativação da versão 2'],
        ['16/09/2020 18:49', '1', 'Desativado', 'Desativação da versão 1'],
        ['16/09/2020 18:25', '1', 'Ativado', 'Ativação da versão 1'],
      ],
    },
  },

  // ============================================================
  {
    id: 'classif-arvore',
    trilha: 'lpco',
    titulo: 'Classif — consulta da NCM',
    subtitulo: 'Onde se descobre se a operação exige LPCO',
    fonte: 'Manual TA/LPCO — Visão Importador, item 1.1.2',
    nota:
      'A consulta é por data: o tratamento administrativo muda com o tempo, e o Classif mostra o que valia na data ' +
      'escolhida. Ao chegar no subitem, a ação IMP abre tratamento administrativo, tributos, acordos comerciais e os ' +
      'atributos exigidos no Catálogo de Produtos.',
    secoes: [
      {
        campos: [
          { label: 'Selecione a Data', tipo: 'data', largura: 3, obrigatorio: true, valor: '15/07/2026' },
          { label: 'Pesquisa', tipo: 'texto', largura: 9, obrigatorio: true, valor: 'Digite o código NCM ou descrição da mercadoria' },
        ],
      },
    ],
    arvore: [
      { nivel: 0, codigo: 'SEÇÃO XVI', texto: 'Máquinas e aparelhos, material elétrico e suas partes' },
      { nivel: 1, codigo: '84', texto: 'Reatores nucleares, caldeiras, máquinas, aparelhos e instrumentos mecânicos' },
      { nivel: 2, codigo: '84.01', texto: 'Reatores nucleares; elementos combustíveis não irradiados' },
      { nivel: 3, codigo: '8401.40.00', texto: '- Partes de reatores nucleares', folha: true },
    ],
    grade: {
      colunas: ['Código', 'Descrição', 'II', 'Ações'],
      linhas: [['8401.40.00', '- Partes de reatores nucleares', '0,00', 'IMP · EXP · D']],
    },
  },
]);

export function getTela(id) {
  return TELAS_PORTAL.find(tela => tela.id === id) || null;
}

export function telasDaTrilha(trilhaId) {
  return TELAS_PORTAL.filter(tela => tela.trilha === trilhaId);
}

export default { TELAS_PORTAL, TIPOS_CAMPO, getTela, telasDaTrilha };
