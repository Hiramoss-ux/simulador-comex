import { describe, expect, it } from 'vitest';
import { buildSearchUrl, getBibliografiaSearchUrl, getLessonStudyResources, getTopicResources } from './learningResources';

describe('learningResources', () => {
  it('matches official resources for a concrete import topic', () => {
    const resources = getTopicResources('DUIMP, despacho aduaneiro, parametrizacao e exigencias na Receita Federal');
    const ids = resources.map(resource => resource.id);

    expect(ids).toContain('receita-aduana');
    expect(ids).toContain('portal-unico-siscomex');
  });

  it('deduplicates and ranks lesson resources by matched terms', () => {
    const resources = getLessonStudyResources({
      titulo: 'Despacho aduaneiro de importacao',
      topicos: [
        'DUIMP, DI, NCM, canais verde/amarelo/vermelho/cinza e desembaraco.',
        'Consulta no Portal Unico Siscomex e Receita Federal.',
      ],
      objetivos: ['Montar rotina operacional de nacionalizacao.'],
      missoes: [],
      evidencia: 'Operacao nacionalizada com DUIMP e analise de canal.',
    }, { limit: 4 });

    expect(resources).toHaveLength(4);
    expect(new Set(resources.map(resource => resource.id)).size).toBe(resources.length);
    expect(resources[0].score).toBeGreaterThanOrEqual(resources[1].score);
  });

  it('builds scoped search urls with encoded portuguese text', () => {
    expect(buildSearchUrl('licenciamento não automático', { scope: 'gov' }))
      .toBe('https://www.gov.br/pt-br/search?SearchableText=licenciamento%20n%C3%A3o%20autom%C3%A1tico');
  });

  it('creates a books search url for bibliography references', () => {
    const url = getBibliografiaSearchUrl('MINERVINI, Nicola. O Exportador.');

    expect(url).toContain('tbm=bks');
    expect(url).toContain('MINERVINI');
  });
});
