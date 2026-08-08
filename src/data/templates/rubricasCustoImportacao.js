/**
 * Taxonomia de despesas de uma operacao de importacao.
 *
 * A lista veio da planilha de custo efetivamente usada na rotina de um analista
 * de importacao de alimentos. Cada rubrica traz o criterio de rateio que faz
 * sentido para ela e se compoe ou nao o custo da mercadoria.
 *
 * Por que o criterio de rateio importa: despesa rateada por valor encarece o
 * item caro, despesa rateada por peso encarece o item pesado. Escolher errado
 * distorce o CMV de cada SKU e, na ponta, o preco de venda.
 */

export const CRITERIOS_RATEIO = {
  valor: { id: 'valor', rotulo: 'Por valor aduaneiro', descricao: 'Proporcional ao valor de cada item.' },
  peso: { id: 'peso', rotulo: 'Por peso liquido', descricao: 'Proporcional ao peso de cada item.' },
  quantidade: { id: 'quantidade', rotulo: 'Por quantidade', descricao: 'Proporcional ao numero de unidades.' },
};

export const GRUPOS_DESPESA = {
  financeiro: 'Financeiro e cambio',
  frete: 'Frete e seguro',
  portuario: 'Portuario e terminal',
  aduaneiro: 'Aduaneiro e anuentes',
  armazenagem: 'Armazenagem e permanencia',
  outros: 'Outros',
};

export const RUBRICAS_DESPESA = [
  { id: 'despesasBanco', rotulo: 'Despesas banco', grupo: 'financeiro', rateio: 'valor' },
  { id: 'taxaSiscomex', rotulo: 'Taxa Siscomex', grupo: 'aduaneiro', rateio: 'valor' },

  { id: 'freteInternacional', rotulo: 'Frete internacional', grupo: 'frete', rateio: 'peso' },
  { id: 'advaloremFreteInt', rotulo: 'Ad valorem frete internacional', grupo: 'frete', rateio: 'valor' },
  { id: 'freteRodoviario', rotulo: 'Frete rodoviario', grupo: 'frete', rateio: 'peso' },
  { id: 'advaloremFreteRod', rotulo: 'Ad valorem frete rodoviario', grupo: 'frete', rateio: 'valor' },
  { id: 'freteNacional', rotulo: 'Frete nacional', grupo: 'frete', rateio: 'peso' },
  { id: 'advaloremFreteNac', rotulo: 'Ad valorem frete nacional', grupo: 'frete', rateio: 'valor' },
  { id: 'seguroTransporte', rotulo: 'Seguro de transporte', grupo: 'frete', rateio: 'valor' },

  { id: 'afrmm', rotulo: 'AFRMM (Marinha Mercante)', grupo: 'portuario', rateio: 'peso' },
  { id: 'taxaLiberacaoBL', rotulo: 'Taxa de liberacao do BL', grupo: 'portuario', rateio: 'valor' },
  { id: 'agenteCarga', rotulo: 'Agente de carga', grupo: 'portuario', rateio: 'valor' },
  { id: 'capatazia', rotulo: 'Capatazia / handling', grupo: 'portuario', rateio: 'peso' },
  { id: 'damage', rotulo: 'Damage / protecao de avaria', grupo: 'portuario', rateio: 'quantidade' },
  { id: 'lavagemContainer', rotulo: 'Lavagem de container', grupo: 'portuario', rateio: 'quantidade' },
  { id: 'levante', rotulo: 'Levante', grupo: 'portuario', rateio: 'quantidade' },
  { id: 'pesagem', rotulo: 'Pesagem', grupo: 'portuario', rateio: 'peso' },
  { id: 'posContainer', rotulo: 'Posicionamento de container', grupo: 'portuario', rateio: 'quantidade' },
  { id: 'posCargaSolta', rotulo: 'Posicionamento de carga solta', grupo: 'portuario', rateio: 'quantidade' },
  { id: 'lacre', rotulo: 'Lacre', grupo: 'portuario', rateio: 'quantidade' },

  { id: 'despDesembaraco', rotulo: 'Despesas de desembaraco', grupo: 'aduaneiro', rateio: 'valor' },
  { id: 'sda', rotulo: 'SDA', grupo: 'aduaneiro', rateio: 'valor' },
  { id: 'anvisaDarf', rotulo: 'Anvisa (DARF)', grupo: 'aduaneiro', rateio: 'valor' },
  { id: 'senasa', rotulo: 'Senasa', grupo: 'aduaneiro', rateio: 'valor' },
  { id: 'envioAmostra', rotulo: 'Envio de amostra', grupo: 'aduaneiro', rateio: 'quantidade' },

  { id: 'demurrage', rotulo: 'Demurrage', grupo: 'armazenagem', rateio: 'quantidade' },
  { id: 'diariasFronteira', rotulo: 'Diarias de fronteira', grupo: 'armazenagem', rateio: 'quantidade' },
  { id: 'armazenagem', rotulo: 'Armazenagem', grupo: 'armazenagem', rateio: 'peso' },
  { id: 'armazSeguro', rotulo: 'Seguro de armazenagem', grupo: 'armazenagem', rateio: 'valor' },

  { id: 'correios', rotulo: 'Correios', grupo: 'outros', rateio: 'valor' },
  { id: 'outrasDespesas', rotulo: 'Outras despesas', grupo: 'outros', rateio: 'valor' },
];

/**
 * Rubricas que sinalizam falha operacional. Nao sao custo normal de importar:
 * sao o preco de um erro de planejamento e devem ser olhadas separadamente.
 */
export const RUBRICAS_DE_INEFICIENCIA = ['demurrage', 'diariasFronteira', 'armazenagem'];

export function getRubrica(id) {
  return RUBRICAS_DESPESA.find(rubrica => rubrica.id === id) || null;
}

export default { RUBRICAS_DESPESA, CRITERIOS_RATEIO, GRUPOS_DESPESA, RUBRICAS_DE_INEFICIENCIA, getRubrica };
