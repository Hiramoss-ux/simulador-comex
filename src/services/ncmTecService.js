/**
 * Procedência da alíquota do Imposto de Importação por NCM.
 *
 * O PROBLEMA QUE ISTO RESOLVE
 * A TIPI embarcada no projeto traz código, descrição e IPI — não traz a TEC.
 * A montagem da lista preenchia `tec: 0` para as 11.103 entradas, o que não é
 * "desconhecido": é zero afirmado. O simulador exibia extrato de tributos com
 * II de R$ 0,00 e cara de cálculo concluído para quase toda NCM.
 *
 * A correção não é inventar alíquota plausível — seria pior, porque um 12%
 * inventado é acreditado enquanto um zero suspeito ao menos levanta dúvida.
 * A correção é o motor admitir que não sabe, e a tela dizer isso.
 *
 * Quando a TEC oficial (Gecex/MDIC) for carregada, cada NCM ganha origem
 * `oficial` e o aviso desaparece sozinho.
 */

export const ORIGEM_TEC = Object.freeze({
  /** Alíquota conferida à mão contra a TEC vigente. */
  CURADA: 'curada',
  /** Carregada da tabela oficial. */
  OFICIAL: 'oficial',
  /** NCM criada pelo próprio usuário no simulador. */
  PERSONALIZADA: 'personalizada',
  /** A TIPI embarcada não traz TEC para esta NCM. */
  DESCONHECIDA: 'desconhecida',
});

export const AVISO_TEC_DESCONHECIDA =
  'A TIPI embarcada no simulador não traz a alíquota do Imposto de Importação. ' +
  'Para esta NCM a TEC não foi conferida, então o II não é apurado e o total fica parcial. ' +
  'Confirme a alíquota na Tarifa Externa Comum vigente antes de usar o número.';

/** A NCM tem alíquota de II conhecida? */
export function temTEC(ncmData) {
  const tec = ncmData?.tec;
  return typeof tec === 'number' && Number.isFinite(tec);
}

export function origemTEC(ncmData) {
  if (!ncmData) return ORIGEM_TEC.DESCONHECIDA;
  if (ncmData._custom) return ORIGEM_TEC.PERSONALIZADA;
  if (!temTEC(ncmData)) return ORIGEM_TEC.DESCONHECIDA;
  return ncmData.tecOrigem || ORIGEM_TEC.CURADA;
}

/**
 * Alíquota a usar no cálculo e se ela é apurada.
 *
 * Devolve sempre um número para o motor não quebrar, mas separa em
 * `apurado` se aquele número pode ser apresentado como resultado.
 */
export function aliquotaII(ncmData) {
  if (temTEC(ncmData)) {
    return { aliquota: ncmData.tec, apurado: true, origem: origemTEC(ncmData) };
  }
  return { aliquota: 0, apurado: false, origem: ORIGEM_TEC.DESCONHECIDA };
}

/** Rótulo curto para tabela e combobox. */
export function rotularTEC(ncmData) {
  return temTEC(ncmData) ? `${ncmData.tec}%` : 'n/d';
}

/**
 * Resumo do que é confiável num cálculo de tributos.
 * O total só é final quando o II foi apurado.
 */
export function avaliarApuracao(ncmData) {
  const { apurado, origem } = aliquotaII(ncmData);

  return {
    iiApurado: apurado,
    origem,
    totalParcial: !apurado,
    aviso: apurado ? null : AVISO_TEC_DESCONHECIDA,
  };
}

/** Quantas NCMs da lista têm TEC conhecida. */
export function cobertura(lista = []) {
  const total = lista.length;
  const comTEC = lista.filter(temTEC).length;

  return {
    total,
    comTEC,
    semTEC: total - comTEC,
    percentual: total > 0 ? Math.round((comTEC / total) * 1000) / 10 : 0,
  };
}

export default {
  ORIGEM_TEC,
  AVISO_TEC_DESCONHECIDA,
  temTEC,
  origemTEC,
  aliquotaII,
  rotularTEC,
  avaliarApuracao,
  cobertura,
};
