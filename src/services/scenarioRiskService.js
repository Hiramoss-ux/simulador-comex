/**
 * Traduz os riscos que o cenário descreve em texto para consequências nos
 * módulos: exigência no LPCO, bloqueio no controle de carga, deslocamento dos
 * pesos do sorteio de canal e divergência na conferência da carga.
 *
 * Princípio: o simulador nunca inventa consequência. Risco cujo texto não bate
 * com nenhum padrão do catálogo não gera efeito — é melhor não encenar do que
 * encenar errado. E todo efeito aplicado carrega a origem, para o usuário
 * enxergar que veio do cenário e não achar que é bug.
 */

import { RISCOS_OPERACIONAIS } from '../simulation/rules/riscosOperacionais';

/** Classifica uma lista de textos livres nos riscos do catálogo. */
export function classificarRiscos(textos = []) {
  const lista = (Array.isArray(textos) ? textos : [textos]).filter(Boolean).map(String);
  if (lista.length === 0) return [];

  return RISCOS_OPERACIONAIS.filter(risco =>
    lista.some(texto => risco.padroes.some(padrao => padrao.test(texto))),
  );
}

/** Riscos da operação ativa, a partir dos problemas e eventos do cenário. */
export function riscosDaOperacao(activeOperation) {
  const cenario = activeOperation?.documentos?.simulacaoCenario;
  if (!cenario) return [];

  const textos = [
    ...(Array.isArray(cenario.problemasPossiveis) ? cenario.problemasPossiveis : []),
    ...(Array.isArray(cenario.eventosBase) ? cenario.eventosBase : []),
  ];

  return classificarRiscos(textos);
}

/**
 * Teto do deslocamento total sobre o sorteio de canal.
 *
 * Um cenário com muitos riscos listados somaria deltas até não sobrar chance
 * de canal verde, o que tornaria a parametrização determinística — justamente
 * o contrário do que ela é. Com o teto, muitos riscos deixam o verde
 * improvável, nunca impossível.
 */
export const TETO_AJUSTE_CANAL = 0.55;

/**
 * Deslocamento a aplicar sobre os pesos base do sorteio de canal.
 * Soma os deltas dos riscos e, se ultrapassar o teto, reduz proporcionalmente
 * preservando a proporção entre amarelo, vermelho e cinza.
 */
export function ajusteDeCanal(riscos = []) {
  const bruto = riscos.reduce(
    (acumulado, risco) => ({
      amarelo: acumulado.amarelo + (risco.efeitos.canal?.amarelo || 0),
      vermelho: acumulado.vermelho + (risco.efeitos.canal?.vermelho || 0),
      cinza: acumulado.cinza + (risco.efeitos.canal?.cinza || 0),
    }),
    { amarelo: 0, vermelho: 0, cinza: 0 },
  );

  const soma = bruto.amarelo + bruto.vermelho + bruto.cinza;
  if (soma <= TETO_AJUSTE_CANAL) return bruto;

  const fator = TETO_AJUSTE_CANAL / soma;
  return {
    amarelo: bruto.amarelo * fator,
    vermelho: bruto.vermelho * fator,
    cinza: bruto.cinza * fator,
  };
}

/**
 * Exigências que o cenário justifica abrir num LPCO daquele órgão.
 * Devolve os ids do CATALOGO_EXIGENCIAS, com o risco de origem.
 */
export function exigenciasDoCenario(riscos = [], orgaoId) {
  if (!orgaoId) return [];

  return riscos
    .map(risco => {
      const exigenciaId = risco.efeitos.exigenciaPorOrgao?.[orgaoId];
      return exigenciaId ? { exigenciaId, riscoId: risco.id, riscoLabel: risco.label } : null;
    })
    .filter(Boolean);
}

/** Bloqueios de carga que o cenário justifica, sem repetir o mesmo tipo. */
export function bloqueiosDoCenario(riscos = []) {
  const vistos = new Set();

  return riscos
    .map(risco => {
      const tipo = risco.efeitos.bloqueioCarga;
      if (!tipo || vistos.has(tipo)) return null;
      vistos.add(tipo);
      return { tipo, riscoId: risco.id, motivo: `${risco.label}. ${risco.comoResolver}` };
    })
    .filter(Boolean);
}

/** O cenário prevê divergência na conferência física da carga? */
export function preveDivergenciaConferencia(riscos = []) {
  return riscos.some(risco => risco.efeitos.divergenciaConferencia === true);
}

/**
 * Separa os riscos que travam despacho dos que não travam.
 * A distinção é didática: discrepância em L/C e quebra de cadeia fria são
 * riscos sérios que NÃO são trava aduaneira, e confundir isso é erro comum.
 */
export function separarPorEfeitoAduaneiro(riscos = []) {
  return {
    aduaneiros: riscos.filter(risco => !risco.efeitos.semEfeitoAduaneiro),
    naoAduaneiros: riscos.filter(risco => risco.efeitos.semEfeitoAduaneiro === true),
  };
}

/** Resumo pronto para a tela. */
export function resumirRiscos(activeOperation) {
  const riscos = riscosDaOperacao(activeOperation);
  const { aduaneiros, naoAduaneiros } = separarPorEfeitoAduaneiro(riscos);

  return {
    riscos,
    aduaneiros,
    naoAduaneiros,
    total: riscos.length,
    ajusteCanal: ajusteDeCanal(riscos),
    bloqueios: bloqueiosDoCenario(riscos),
    preveDivergencia: preveDivergenciaConferencia(riscos),
  };
}

export default {
  classificarRiscos,
  riscosDaOperacao,
  ajusteDeCanal,
  exigenciasDoCenario,
  bloqueiosDoCenario,
  preveDivergenciaConferencia,
  separarPorEfeitoAduaneiro,
  resumirRiscos,
};
