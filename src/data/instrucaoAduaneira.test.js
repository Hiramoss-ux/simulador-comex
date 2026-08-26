import { describe, expect, it } from 'vitest';
import { AMBIENTE_TREINAMENTO, TRILHAS, getTrilha, listarErrosComuns, listarFontes } from './instrucaoAduaneira';

/**
 * Guarda de procedencia: o valor desta trilha esta em ela vir dos manuais
 * oficiais, e nao de inferencia. Estes testes travam a estrutura que sustenta
 * essa promessa — toda trilha precisa declarar de onde veio e em que versao.
 */

describe('procedencia', () => {
  it('toda trilha declara manual, versao e link oficial', () => {
    TRILHAS.forEach(trilha => {
      expect(trilha.fonte.manual, `${trilha.id} sem manual`).toBeTruthy();
      expect(trilha.fonte.versao, `${trilha.id} sem versao`).toMatch(/\d{4}|\d+\.\d+/);
      expect(trilha.fonte.url, `${trilha.id} sem url`).toMatch(/^https:\/\/www\.gov\.br\/siscomex/);
    });
  });

  it('listarFontes devolve uma entrada por trilha', () => {
    expect(listarFontes()).toHaveLength(TRILHAS.length);
  });

  it('aponta o ambiente de treinamento oficial do Portal', () => {
    expect(AMBIENTE_TREINAMENTO).toBe('https://val.portalunico.siscomex.gov.br/portal/');
  });
});

describe('cobertura das quatro trilhas', () => {
  it('cobre DU-E, LPCO, Catalogo e Operador Estrangeiro', () => {
    expect(TRILHAS.map(t => t.id).sort()).toEqual(['catalogo', 'due', 'lpco', 'operador']);
  });

  it('toda trilha tem resumo, alerta principal e erros catalogados', () => {
    TRILHAS.forEach(trilha => {
      expect(trilha.resumo.length, `${trilha.id}`).toBeGreaterThan(80);
      expect(trilha.alertaPrincipal.titulo, `${trilha.id}`).toBeTruthy();
      expect(trilha.erros.length, `${trilha.id}`).toBeGreaterThan(0);
    });
  });

  it('getTrilha devolve null para id inexistente', () => {
    expect(getTrilha('nao-existe')).toBeNull();
  });
});

describe('DU-E (manual de 09/07/2026)', () => {
  const due = getTrilha('due');

  it('tem os quatro passos do manual, em ordem', () => {
    expect(due.passos.map(p => p.numero)).toEqual([1, 2, 3, 4]);
  });

  it('alerta que o despachante nao e o declarante', () => {
    expect(due.alertaPrincipal.texto).toMatch(/despachante aduaneiro atua como representante legal/i);
  });

  it('traz as cinco validacoes da NF-e', () => {
    const validacoes = due.passos.find(p => p.numero === 2).validacoes;
    expect(validacoes).toHaveLength(5);
    expect(validacoes.join(' ')).toMatch(/CFOP/);
    expect(validacoes.join(' ')).toMatch(/autorizada/);
  });

  it('documenta o formato da RUC com os cinco componentes', () => {
    const ruc = due.regras.find(r => r.titulo.includes('RUC'));
    expect(ruc.texto).toMatch(/35 caracteres/);
    expect(ruc.texto).toMatch(/OMA/);
  });

  it('registra que a DU-E pode ser registrada com LPCO nao deferido', () => {
    const regra = due.regras.find(r => r.titulo.includes('LPCO'));
    expect(regra.texto).toMatch(/ainda não deferido|não deferido/i);
  });

  it('cataloga os codigos de enquadramento citados', () => {
    const codigos = due.enquadramentos.map(e => e.codigo).join(' ');
    expect(codigos).toMatch(/81101/);
    expect(codigos).toMatch(/99999951/);
  });
});

describe('LPCO (manual de 23/07/2026)', () => {
  const lpco = getTrilha('lpco');

  it('documenta as tres numeracoes', () => {
    expect(lpco.numeracao).toHaveLength(3);
    expect(lpco.numeracao.find(n => n.exemplo.startsWith('R'))).toBeTruthy();
  });

  it('lista as seis abas do modulo', () => {
    expect(lpco.abas).toHaveLength(6);
    expect(lpco.abas.map(a => a.nome)).toContain('Informações Gerais');
  });

  it('registra o cancelamento automatico de 90 dias', () => {
    const regra = lpco.regras.find(r => r.titulo.includes('90 dias'));
    expect(regra.texto).toMatch(/diariamente/i);
  });

  it('registra que o canal do anuente nao e o da RFB', () => {
    const regra = lpco.regras.find(r => r.titulo.includes('Canal'));
    expect(regra.texto).toMatch(/não se relaciona com a parametrização da RFB/i);
  });

  it('exige coincidencia de produto e versao na vinculacao', () => {
    const regra = lpco.regras.find(r => r.titulo.includes('Vinculação'));
    expect(regra.texto).toMatch(/versão do produto/i);
  });

  it('enumera os metadados do modelo', () => {
    expect(lpco.metadadosModelo.join(' ')).toMatch(/Impede o desembaraço/);
    expect(lpco.metadadosModelo.join(' ')).toMatch(/prévio ao embarque/);
  });
});

describe('Catalogo de Produtos (manual de 02/07/2026)', () => {
  const catalogo = getTrilha('catalogo');

  it('registra que sem catalogo nao ha Duimp', () => {
    expect(catalogo.alertaPrincipal.texto).toMatch(/é obrigatório que um item da Duimp corresponda/i);
  });

  it('deixa claro que o catalogo nao classifica', () => {
    expect(catalogo.alertaPrincipal.texto).toMatch(/classificação fiscal continua sendo responsabilidade do importador/i);
  });

  it('descreve as tres situacoes do produto', () => {
    expect(catalogo.situacoes.map(s => s.nome)).toEqual(['Ativado', 'Desativado', 'Rascunho']);
  });

  it('documenta os tres tipos de atributo', () => {
    expect(catalogo.atributos.tipos.map(t => t.nome)).toEqual(['Condicionado', 'Multivalorado', 'Composto']);
  });

  it('nomeia o erro de gerar nova versao em vez de retificar', () => {
    expect(catalogo.versionamento.texto).toMatch(/não será aceita/i);
    expect(catalogo.versionamento.texto).toMatch(/retificar/i);
  });

  it('separa produto identico de semelhante', () => {
    expect(catalogo.identicoSemelhante.identico).toMatch(/NÃO permite/);
    expect(catalogo.identicoSemelhante.semelhante).toMatch(/aviso/);
  });

  it('registra a restricao do perfil por representacao de terceiros', () => {
    expect(catalogo.perfilGestor).toMatch(/terceiros[\s\S]*NÃO permite/i);
  });
});

describe('Operador Estrangeiro', () => {
  const operador = getTrilha('operador');

  it('destaca o TIN como chave', () => {
    expect(operador.alertaPrincipal.texto).toMatch(/chave para diversos benefícios/i);
  });

  it('marca pais e nome como obrigatorios e TIN como opcional', () => {
    const porNome = Object.fromEntries(operador.campos.map(c => [c.nome, c.obrigatorio]));
    expect(porNome['País']).toBe(true);
    expect(porNome['Nome']).toBe(true);
    expect(porNome['Número de identificação (TIN)']).toBe(false);
  });

  it('avisa que desativar desvincula todos os produtos', () => {
    const regra = operador.regras.find(r => r.titulo.includes('Desativar'));
    expect(regra.texto).toMatch(/exclui em todos os produtos/i);
  });
});

describe('listarErrosComuns', () => {
  it('agrega os erros de todas as trilhas com a origem', () => {
    const erros = listarErrosComuns();
    const total = TRILHAS.reduce((soma, t) => soma + t.erros.length, 0);

    expect(erros).toHaveLength(total);
    expect(new Set(erros.map(e => e.trilha)).size).toBe(TRILHAS.length);
  });
});
