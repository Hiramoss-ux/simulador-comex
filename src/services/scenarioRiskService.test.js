import { describe, expect, it } from 'vitest';
import {
  ajusteDeCanal,
  bloqueiosDoCenario,
  classificarRiscos,
  exigenciasDoCenario,
  preveDivergenciaConferencia,
  resumirRiscos,
  riscosDaOperacao,
  separarPorEfeitoAduaneiro,
  TETO_AJUSTE_CANAL,
} from './scenarioRiskService';
import { RISCOS_OPERACIONAIS } from '../simulation/rules/riscosOperacionais';
import { CATALOGO_EXIGENCIAS } from './lpcoService';
import { TIPOS_BLOQUEIO } from './siscargaService';
import { BASE_COMEX_SCENARIOS } from '../simulation/scenarios/comexScenarios';

/**
 * O catalogo classifica texto livre. Estes testes garantem duas coisas:
 * que os textos reais dos cenarios do projeto sao reconhecidos, e que todo
 * efeito declarado aponta para algo que existe nos motores de LPCO e carga.
 */

function operacaoComRiscos(problemas, eventos = []) {
  return {
    id: 'OP-0001',
    documentos: { simulacaoCenario: { problemasPossiveis: problemas, eventosBase: eventos } },
  };
}

describe('integridade do catalogo', () => {
  it('toda exigencia declarada existe no catalogo do LPCO', () => {
    RISCOS_OPERACIONAIS.forEach(risco => {
      const mapa = risco.efeitos.exigenciaPorOrgao;
      if (!mapa) return;

      Object.entries(mapa).forEach(([orgaoId, exigenciaId]) => {
        const doOrgao = CATALOGO_EXIGENCIAS[orgaoId];
        expect(doOrgao, `orgao ${orgaoId} nao existe`).toBeDefined();
        expect(
          doOrgao.some(e => e.id === exigenciaId),
          `exigencia ${exigenciaId} nao existe em ${orgaoId}`,
        ).toBe(true);
      });
    });
  });

  it('todo bloqueio declarado existe no motor de carga', () => {
    RISCOS_OPERACIONAIS.forEach(risco => {
      const tipo = risco.efeitos.bloqueioCarga;
      if (!tipo) return;
      expect(TIPOS_BLOQUEIO[tipo], `bloqueio ${tipo} inexistente`).toBeDefined();
    });
  });

  it('todo risco tem padroes, explicacao e como resolver', () => {
    RISCOS_OPERACIONAIS.forEach(risco => {
      expect(risco.padroes.length, `${risco.id} sem padroes`).toBeGreaterThan(0);
      expect(risco.explicacao.length, `${risco.id} sem explicacao`).toBeGreaterThan(30);
      expect(risco.comoResolver.length, `${risco.id} sem solucao`).toBeGreaterThan(30);
    });
  });

  it('nenhum delta de canal e negativo', () => {
    RISCOS_OPERACIONAIS.forEach(risco => {
      const c = risco.efeitos.canal;
      expect(c.amarelo).toBeGreaterThanOrEqual(0);
      expect(c.vermelho).toBeGreaterThanOrEqual(0);
      expect(c.cinza).toBeGreaterThanOrEqual(0);
    });
  });
});

describe('classificarRiscos', () => {
  it('reconhece antidumping', () => {
    const r = classificarRiscos(['NCM pode estar sujeita a direito antidumping conforme origem e fabricante.']);
    expect(r.map(x => x.id)).toContain('antidumping');
  });

  it('reconhece descricao generica', () => {
    const r = classificarRiscos(['Descrição genérica pode dificultar a conferência da NCM.']);
    expect(r.map(x => x.id)).toContain('descricao-generica');
  });

  it('reconhece divergencia de peso', () => {
    const r = classificarRiscos(['Peso e quantidade divergentes entre invoice e packing list geram retrabalho.']);
    expect(r.map(x => x.id)).toContain('divergencia-peso');
  });

  it('reconhece exigencia fitossanitaria em embalagem de madeira', () => {
    const r = classificarRiscos(['Embalagem de madeira precisa atender tratamento fitossanitário.']);
    expect(r.map(x => x.id)).toContain('fitossanitario');
  });

  it('reconhece discrepancia bancaria', () => {
    const r = classificarRiscos(['L/C com cláusulas incompatíveis com documentos logísticos gera discrepância bancária.']);
    expect(r.map(x => x.id)).toContain('discrepancia-bancaria');
  });

  it('nao classifica texto fora do catalogo', () => {
    expect(classificarRiscos(['O gato subiu no telhado.'])).toHaveLength(0);
  });

  it('lida com entrada vazia', () => {
    expect(classificarRiscos([])).toHaveLength(0);
    expect(classificarRiscos()).toHaveLength(0);
    expect(classificarRiscos([null, undefined, ''])).toHaveLength(0);
  });

  it('nao duplica risco quando varios textos batem no mesmo padrao', () => {
    const r = classificarRiscos([
      'Descrição genérica pode dificultar a conferência da NCM.',
      'Fornecedor usa descrição comercial abreviada na invoice.',
    ]);
    expect(r.filter(x => x.id === 'descricao-generica')).toHaveLength(1);
  });
});

describe('cobertura sobre os cenarios reais do projeto', () => {
  it('a maioria dos cenarios base tem ao menos um risco reconhecido', () => {
    const comRisco = BASE_COMEX_SCENARIOS.filter(cenario => {
      const op = operacaoComRiscos(cenario.problemas_possiveis || [], cenario.eventos || []);
      return riscosDaOperacao(op).length > 0;
    });

    // O catalogo foi construido a partir destes textos; se cair muito abaixo
    // disso, algum cenario novo entrou com vocabulario nao coberto.
    expect(comRisco.length / BASE_COMEX_SCENARIOS.length).toBeGreaterThan(0.8);
  });

  it('o cenario de pneus aciona antidumping', () => {
    const pneus = BASE_COMEX_SCENARIOS.find(c => c.id === 'imp-pneus-antidumping-avancado');
    const riscos = riscosDaOperacao(operacaoComRiscos(pneus.problemas_possiveis, pneus.eventos));
    expect(riscos.map(r => r.id)).toContain('antidumping');
  });
});

describe('ajusteDeCanal', () => {
  it('soma os deltas dos riscos identificados', () => {
    const riscos = classificarRiscos([
      'NCM pode estar sujeita a direito antidumping conforme origem e fabricante.',
      'Descrição genérica pode dificultar a conferência da NCM.',
    ]);
    const ajuste = ajusteDeCanal(riscos);

    expect(ajuste.cinza).toBeGreaterThan(0);
    expect(ajuste.vermelho).toBeGreaterThan(0.2);
  });

  it('sem riscos, nao desloca nada', () => {
    expect(ajusteDeCanal([])).toEqual({ amarelo: 0, vermelho: 0, cinza: 0 });
  });

  it('risco sem efeito aduaneiro nao mexe no canal', () => {
    const riscos = classificarRiscos(['Quebra de cadeia fria compromete carga e seguro.']);
    expect(ajusteDeCanal(riscos)).toEqual({ amarelo: 0, vermelho: 0, cinza: 0 });
  });

  it('respeita o teto: muitos riscos nao zeram a chance de canal verde', () => {
    const ajuste = ajusteDeCanal(RISCOS_OPERACIONAIS);
    const soma = ajuste.amarelo + ajuste.vermelho + ajuste.cinza;

    expect(soma).toBeLessThanOrEqual(TETO_AJUSTE_CANAL + 1e-9);
    expect(1 - soma).toBeGreaterThan(0.4);
  });

  it('ao aplicar o teto, preserva a proporcao entre os canais', () => {
    const bruto = RISCOS_OPERACIONAIS.reduce(
      (a, r) => ({
        amarelo: a.amarelo + r.efeitos.canal.amarelo,
        vermelho: a.vermelho + r.efeitos.canal.vermelho,
        cinza: a.cinza + r.efeitos.canal.cinza,
      }),
      { amarelo: 0, vermelho: 0, cinza: 0 },
    );
    const ajuste = ajusteDeCanal(RISCOS_OPERACIONAIS);

    expect(ajuste.vermelho / ajuste.amarelo).toBeCloseTo(bruto.vermelho / bruto.amarelo, 5);
  });
});

describe('exigenciasDoCenario', () => {
  it('devolve exigencia do orgao correspondente', () => {
    const riscos = classificarRiscos(['Embalagem de madeira precisa atender tratamento fitossanitário.']);
    const exigencias = exigenciasDoCenario(riscos, 'mapa');

    expect(exigencias).toHaveLength(1);
    expect(exigencias[0].exigenciaId).toBe('mapa-nome-cientifico');
    expect(exigencias[0].riscoId).toBe('fitossanitario');
  });

  it('nao devolve exigencia de outro orgao', () => {
    const riscos = classificarRiscos(['Embalagem de madeira precisa atender tratamento fitossanitário.']);
    expect(exigenciasDoCenario(riscos, 'inmetro')).toHaveLength(0);
  });

  it('sem orgao, nao devolve nada', () => {
    const riscos = classificarRiscos(['Embalagem de madeira precisa atender tratamento fitossanitário.']);
    expect(exigenciasDoCenario(riscos, null)).toHaveLength(0);
  });
});

describe('bloqueiosDoCenario', () => {
  it('deriva bloqueio de anuente', () => {
    const riscos = classificarRiscos(['Ausência de licença ou registro sanitário pode travar o despacho.']);
    const bloqueios = bloqueiosDoCenario(riscos);

    expect(bloqueios.map(b => b.tipo)).toContain('ANUENTE');
  });

  it('deriva bloqueio do depositario por demurrage', () => {
    const riscos = classificarRiscos(['Atraso documental gera armazenagem, demurrage e risco comercial.']);
    expect(bloqueiosDoCenario(riscos).map(b => b.tipo)).toContain('DEPOSITARIO');
  });

  it('nao repete o mesmo tipo de bloqueio', () => {
    const riscos = classificarRiscos([
      'Ausência de licença ou registro sanitário pode travar o despacho.',
      'Embalagem de madeira precisa atender tratamento fitossanitário.',
    ]);
    const tipos = bloqueiosDoCenario(riscos).map(b => b.tipo);
    expect(new Set(tipos).size).toBe(tipos.length);
  });
});

describe('separacao por efeito aduaneiro', () => {
  it('L/C e cadeia fria nao sao trava aduaneira', () => {
    const riscos = classificarRiscos([
      'L/C com cláusulas incompatíveis com documentos logísticos gera discrepância bancária.',
      'Quebra de cadeia fria compromete carga e seguro.',
      'Descrição genérica pode dificultar a conferência da NCM.',
    ]);
    const { aduaneiros, naoAduaneiros } = separarPorEfeitoAduaneiro(riscos);

    expect(naoAduaneiros.map(r => r.id).sort()).toEqual(['cadeia-fria', 'discrepancia-bancaria']);
    expect(aduaneiros.map(r => r.id)).toContain('descricao-generica');
  });
});

describe('preveDivergenciaConferencia', () => {
  it('acusa quando o cenario fala de peso divergente', () => {
    const riscos = classificarRiscos(['Divergência de peso entre invoice, packing list e carga física.']);
    expect(preveDivergenciaConferencia(riscos)).toBe(true);
  });

  it('nao acusa em risco sem relacao com conferencia fisica', () => {
    const riscos = classificarRiscos(['NCM pode estar sujeita a direito antidumping.']);
    expect(preveDivergenciaConferencia(riscos)).toBe(false);
  });
});

describe('resumirRiscos', () => {
  it('devolve resumo vazio para operacao sem cenario', () => {
    const resumo = resumirRiscos({ id: 'OP-0001', documentos: {} });
    expect(resumo.total).toBe(0);
    expect(resumo.bloqueios).toHaveLength(0);
  });

  it('monta resumo completo a partir do cenario', () => {
    const op = operacaoComRiscos([
      'Ausência de licença ou registro sanitário pode travar o despacho.',
      'NCM pode estar sujeita a direito antidumping conforme origem e fabricante.',
    ]);
    const resumo = resumirRiscos(op);

    expect(resumo.total).toBe(2);
    expect(resumo.ajusteCanal.cinza).toBeGreaterThan(0);
    expect(resumo.bloqueios.map(b => b.tipo)).toContain('ANUENTE');
  });
});
