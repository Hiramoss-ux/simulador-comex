import { describe, expect, it } from 'vitest';
import { TRILHA_TREINAMENTO } from './treinamentoGuiado';

function allLessons() {
  return TRILHA_TREINAMENTO.flatMap(stage => stage.aulas.map(aula => ({
    ...aula,
    stageId: stage.id,
  })));
}

function bibliografiaByStage(stageId) {
  const stage = TRILHA_TREINAMENTO.find(item => item.id === stageId);
  return stage?.aulas?.[0]?.bibliografia || [];
}

describe('treinamentoGuiado curriculum', () => {
  it('keeps the mandatory 9 by 4 curriculum structure', () => {
    expect(TRILHA_TREINAMENTO).toHaveLength(9);
    expect(allLessons()).toHaveLength(36);
    expect(TRILHA_TREINAMENTO.every(stage => stage.aulas.length === 4)).toBe(true);
  });

  it('keeps every lesson actionable with topics, missions, bibliography and rubric', () => {
    for (const aula of allLessons()) {
      expect(aula.topicos?.length, aula.id).toBeGreaterThan(0);
      expect(aula.missoes?.length, aula.id).toBeGreaterThan(0);
      expect(aula.bibliografia?.length, aula.id).toBeGreaterThan(0);
      expect(aula.rubrica?.criterios?.length, aula.id).toBeGreaterThan(0);
    }
  });

  it('matches key bibliography from the user grade for the remaining audited disciplines', () => {
    expect(bibliografiaByStage('disc-02-marketing')).toContain(
      'KOTLER, Philip; KELLER, Kevin. Administração de Marketing. 15ª ed. São Paulo: Pearson, 2018.',
    );
    expect(bibliografiaByStage('disc-05-aduaneiro')).toContain(
      'MEIRA, Liziane Angelotti. Tributos sobre o Comércio Exterior. São Paulo: Saraiva, 2012.',
    );
    expect(bibliografiaByStage('disc-06-logistica')).toContain(
      'RODRIGUES, Paulo Roberto Ambrosio. Introdução aos Sistemas de Transporte no Brasil e à Logística Internacional. 5ª ed. São Paulo: Aduaneiras, 2014.',
    );
    expect(bibliografiaByStage('disc-07-cambio')).toContain(
      'ROSSETTI, José Paschoal. Introdução à Economia. 20ª ed. São Paulo: Atlas, 2016.',
    );
    expect(bibliografiaByStage('disc-08-importacao')).toContain(
      'WERNECK, Paulo. Comércio Exterior e Despacho Aduaneiro. 5ª ed. Curitiba: Juruá, 2015.',
    );
    expect(bibliografiaByStage('disc-09-exportacao')).toContain(
      'VAZQUEZ, José Lopes. Comércio Exterior Brasileiro. 11ª ed. São Paulo: Atlas, 2015.',
    );
  });
});
