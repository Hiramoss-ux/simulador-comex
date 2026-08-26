import { describe, expect, it } from 'vitest';
import {
  extrairLocalIncoterm,
  extrairSementeCenario,
  formatarNCM,
  montarItemDaSemente,
  normalizarIncoterm,
  normalizarViaTransporte,
  somenteDigitosNCM,
} from './scenarioSeedService';
import { BASE_COMEX_SCENARIOS } from '../simulation/scenarios/comexScenarios';

/**
 * O cenario descreve a operacao em linguagem de caso; os modulos esperam
 * codigo. Estes testes travam essa traducao contra os cenarios reais do
 * projeto — se um cenario novo trouxer um formato diferente, quebra aqui e
 * nao silenciosamente no formulario.
 */

function operacaoComCenario(cenario) {
  return {
    id: 'OP-0001',
    documentos: {
      simulacaoCenario: {
        scenarioId: cenario.id,
        titulo: cenario.titulo,
        tipo: cenario.tipo,
        mercadoria: cenario.mercadoria,
        condicoesComerciais: cenario.condicoesComerciais,
        logistica: cenario.logistica,
        problemasPossiveis: cenario.problemas_possiveis || [],
      },
    },
  };
}

describe('normalizarIncoterm', () => {
  it('extrai o termo de textos com local junto', () => {
    expect(normalizarIncoterm('FOB Santos')).toBe('FOB');
    expect(normalizarIncoterm('CIP Itajaí')).toBe('CIP');
    expect(normalizarIncoterm('CFR Navegantes')).toBe('CFR');
  });

  it('nao confunde termo dentro de outra palavra', () => {
    expect(normalizarIncoterm('DDPX qualquer')).toBeNull();
  });

  it('devolve null sem entrada', () => {
    expect(normalizarIncoterm('')).toBeNull();
    expect(normalizarIncoterm(null)).toBeNull();
  });

  it('separa o local do termo', () => {
    expect(extrairLocalIncoterm('FOB Santos')).toBe('Santos');
    expect(extrairLocalIncoterm('FOB')).toBeNull();
  });
});

describe('normalizarViaTransporte', () => {
  it('mapeia as vias escritas por extenso, com e sem acento', () => {
    expect(normalizarViaTransporte('marítima')).toBe('01');
    expect(normalizarViaTransporte('maritima')).toBe('01');
    expect(normalizarViaTransporte('aérea')).toBe('04');
    expect(normalizarViaTransporte('rodoviária')).toBe('06');
  });

  it('devolve null para via desconhecida', () => {
    expect(normalizarViaTransporte('teletransporte')).toBeNull();
    expect(normalizarViaTransporte(null)).toBeNull();
  });
});

describe('NCM', () => {
  it('aceita 8 digitos, com ou sem pontuacao', () => {
    expect(somenteDigitosNCM('09012100')).toBe('09012100');
    expect(somenteDigitosNCM('0901.21.00')).toBe('09012100');
  });

  it('recusa NCM incompleta', () => {
    expect(somenteDigitosNCM('0901')).toBeNull();
    expect(somenteDigitosNCM('')).toBeNull();
  });

  it('formata para exibicao', () => {
    expect(formatarNCM('09012100')).toBe('0901.21.00');
    expect(formatarNCM('0901')).toBeNull();
  });
});

describe('extrairSementeCenario', () => {
  it('devolve null quando a operacao nao veio de cenario', () => {
    expect(extrairSementeCenario(null)).toBeNull();
    expect(extrairSementeCenario({ documentos: {} })).toBeNull();
  });

  it('devolve null quando o cenario nao tem mercadoria nem logistica', () => {
    const operacao = { documentos: { simulacaoCenario: { titulo: 'Sem dados' } } };
    expect(extrairSementeCenario(operacao)).toBeNull();
  });

  it('traduz o cenario de cafe para os campos dos modulos', () => {
    const cafe = BASE_COMEX_SCENARIOS.find(c => c.id === 'exp-cafe-eua-basico');
    const semente = extrairSementeCenario(operacaoComCenario(cafe));

    expect(semente.ncm).toBe('09012100');
    expect(semente.ncmFormatado).toBe('0901.21.00');
    expect(semente.incoterm).toBe('FOB');
    expect(semente.localIncoterm).toBe('Santos');
    expect(semente.viaTransporte).toBe('01');
    expect(semente.moeda).toBe('USD');
    expect(semente.quantidade).toBe(1200);
  });

  it('calcula o valor total a partir de quantidade e valor unitario', () => {
    const cafe = BASE_COMEX_SCENARIOS.find(c => c.id === 'exp-cafe-eua-basico');
    const semente = extrairSementeCenario(operacaoComCenario(cafe));

    // 1200 kg x 8,40 USD
    expect(semente.valorTotal).toBe(10080);
  });

  it('nao inventa valor total quando falta um dos fatores', () => {
    const operacao = {
      documentos: { simulacaoCenario: { mercadoria: { ncm: '09012100', quantidade: 100 } } },
    };
    expect(extrairSementeCenario(operacao).valorTotal).toBeNull();
  });

  it('funciona para todos os cenarios base sem lancar', () => {
    BASE_COMEX_SCENARIOS.forEach(cenario => {
      const semente = extrairSementeCenario(operacaoComCenario(cenario));
      expect(semente, `cenario ${cenario.id}`).not.toBeNull();
      expect(semente.ncm, `cenario ${cenario.id} sem NCM valida`).toMatch(/^\d{8}$/);
    });
  });
});

describe('montarItemDaSemente', () => {
  it('monta item de declaracao com NCM formatada', () => {
    const cafe = BASE_COMEX_SCENARIOS.find(c => c.id === 'exp-cafe-eua-basico');
    const item = montarItemDaSemente(extrairSementeCenario(operacaoComCenario(cafe)));

    expect(item.ncm).toBe('0901.21.00');
    expect(item.descricao).toMatch(/Café/i);
    expect(item.quantidade).toBe(1200);
    expect(item.valorVMLE).toBe(10080);
    expect(item.origemCenario).toBe(true);
  });

  it('nao monta item sem NCM', () => {
    expect(montarItemDaSemente(null)).toBeNull();
    expect(montarItemDaSemente({ descricao: 'x' })).toBeNull();
  });
});
