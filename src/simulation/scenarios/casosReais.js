import { CASO_AMENDOA_CANAL_VERMELHO } from '../../data/casosReais/casoAmendoaCanalVermelho';

/**
 * Adaptador de casos reais para o formato de cenario do simulador.
 *
 * Casos reais ficam em uma biblioteca propria, separada dos cenarios sinteticos:
 * eles nao entram na contagem por dificuldade da biblioteca offline, mas sao
 * jogaveis pelos mesmos fluxos (scorecard, acoes e campanhas).
 */

const CASOS_BRUTOS = [CASO_AMENDOA_CANAL_VERMELHO];

function montarIndicadores(caso) {
  const diasEmCanal = caso.controleAdministrativo?.canal === 'vermelho' ? 9 : 3;

  return {
    compliance: 82,
    custo: 68,
    prazo: Math.max(100 - diasEmCanal * 6, 30),
    risco: caso.controleAdministrativo?.canal === 'vermelho' ? 58 : 30,
    documentacao: 80,
    margem: 64,
  };
}

function montarEtapas(caso) {
  const etapas = [
    { ordem: 1, modulo: 'empresas', acao: 'Cadastrar importador, exportador e fabricante como partes distintas da operacao.' },
    { ordem: 2, modulo: 'ncm', acao: `Confirmar a NCM ${caso.mercadoria.ncm} e o regime de PIS/COFINS aplicavel.` },
    { ordem: 3, modulo: 'custos', acao: 'Calcular o custo de nacionalizacao com o regime correto e comparar com o numerario.' },
    { ordem: 4, modulo: 'duimp', acao: 'Preencher a DUIMP com origem, aquisicao, fabricante e valoracao coerentes.' },
    { ordem: 5, modulo: 'logistica', acao: 'Acompanhar conhecimento, container e prazos de free time no porto de despacho.' },
    { ordem: 6, modulo: 'exigenciasFiscais', acao: 'Responder a inspecao do anuente e registrar as evidencias da conferencia.' },
    { ordem: 7, modulo: 'cambio', acao: 'Conferir a contratacao de cambio contra o valor aduaneiro declarado.' },
  ];

  return etapas;
}

function converterCaso(caso) {
  return {
    id: caso.id,
    tipo: caso.tipo,
    dificuldade: caso.dificuldade,
    titulo: caso.titulo,
    descricao: caso.resumo,
    origemCaso: 'operacao-real-anonimizada',
    origemReal: `Operacao real ${caso.referencia} (dados anonimizados)`,
    referenciaCaso: caso.referencia,

    empresa_br: {
      razaoSocial: caso.partes.importador.razaoSocial,
      cnpj: caso.partes.importador.cnpj,
      cidade: caso.partes.importador.cidade,
      uf: caso.partes.importador.uf,
    },
    empresa_estrangeira: {
      nome: caso.partes.exportador.nome,
      pais: caso.partes.exportador.paisAquisicao,
      cidade: caso.partes.fabricante.cidade,
    },

    mercadoria: {
      ncm: caso.mercadoria.ncm,
      descricao: caso.mercadoria.descricaoComercial,
      quantidade: caso.mercadoria.quantidade,
      unidade: caso.mercadoria.unidade,
      valorUnitario: caso.mercadoria.valorUnitario,
      moeda: caso.mercadoria.moeda,
    },

    condicoesComerciais: {
      incoterm: `${caso.condicoesComerciais.incoterm} ${caso.condicoesComerciais.condicaoVenda}`,
      formaPagamento: 'Contratacao de cambio vinculada ao valor aduaneiro declarado',
      prazo: `Free time de ${caso.logistica.freeTime} no destino`,
    },

    logistica: {
      viaTransporte: caso.logistica.modal,
      portoOrigem: `${caso.partes.fabricante.cidade}, ${caso.partes.fabricante.pais}`,
      portoDestino: caso.logistica.unidadeDespacho,
      transitTime: 'Emissao do conhecimento em 27/04 e registro da DUIMP em 22/06',
    },

    indicadores: montarIndicadores(caso),

    eventos: caso.linhaDoTempo.map(item => `${item.data} ${item.hora} - ${item.marco}: ${item.detalhe}`),

    problemas_possiveis: caso.pontosDeAtencao,

    etapas: montarEtapas(caso),

    linhaDoTempo: caso.linhaDoTempo,
    licoes: caso.licoes,
    perguntas: caso.perguntas,
    documentosDaOperacao: caso.documentosDaOperacao,
    tributosReais: caso.tributos,
    valoresReais: caso.valores,
    controleAdministrativo: caso.controleAdministrativo,
  };
}

export const CASOS_REAIS = CASOS_BRUTOS.map(converterCaso);

export function getCasoRealById(id) {
  return CASOS_REAIS.find(caso => caso.id === id) || null;
}

export function getCasosReaisPorTipo(tipo) {
  const normalizado = String(tipo || '').toLowerCase();
  return CASOS_REAIS.filter(caso => caso.tipo === normalizado);
}
