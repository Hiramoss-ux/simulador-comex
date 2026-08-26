import { describe, expect, it } from 'vitest';
import { TELAS_PORTAL, getTela, telasDaTrilha } from './telasPortalUnico';
import { TRILHAS } from './instrucaoAduaneira';

/**
 * As telas sao reproducao de capturas dos manuais. Estes testes travam o que
 * a extracao de texto perdia e so a imagem mostrava: obrigatoriedade, ordem
 * dos campos e estrutura de abas.
 */

describe('procedencia das telas', () => {
  it('toda tela declara a fonte com item do manual', () => {
    TELAS_PORTAL.forEach(tela => {
      expect(tela.fonte, `${tela.id} sem fonte`).toMatch(/Manual/);
      expect(tela.fonte, `${tela.id} sem item`).toMatch(/it(em|ens)|passo/i);
    });
  });

  it('toda tela aponta para uma trilha existente', () => {
    const ids = TRILHAS.map(t => t.id);
    TELAS_PORTAL.forEach(tela => {
      expect(ids, `${tela.id} aponta para trilha inexistente`).toContain(tela.trilha);
    });
  });

  it('toda tela tem titulo e nota explicativa', () => {
    TELAS_PORTAL.forEach(tela => {
      expect(tela.titulo.length).toBeGreaterThan(5);
      expect(tela.nota.length, `${tela.id} sem nota`).toBeGreaterThan(60);
    });
  });

  it('getTela e telasDaTrilha funcionam', () => {
    expect(getTela('lpco-inclusao')).toBeTruthy();
    expect(getTela('nao-existe')).toBeNull();
    expect(telasDaTrilha('operador').length).toBeGreaterThan(0);
    expect(telasDaTrilha('inexistente')).toHaveLength(0);
  });
});

describe('estrutura dos campos', () => {
  const campos = TELAS_PORTAL.flatMap(t => (t.secoes || []).flatMap(s => s.campos || []));

  it('todo campo tem rotulo e largura valida', () => {
    campos.forEach(campo => {
      expect(campo.label.length, 'campo sem rotulo').toBeGreaterThan(2);
      expect(campo.largura).toBeGreaterThan(0);
      expect(campo.largura).toBeLessThanOrEqual(12);
    });
  });

  it('campo de radio declara opcoes e qual esta marcada', () => {
    campos.filter(c => c.tipo === 'radio').forEach(campo => {
      expect(campo.opcoes.length).toBeGreaterThanOrEqual(2);
      expect(campo.opcoes).toContain(campo.marcada);
    });
  });

  it('a largura das linhas nunca estoura 12 colunas seguidas', () => {
    TELAS_PORTAL.forEach(tela => {
      (tela.secoes || []).forEach(secao => {
        (secao.campos || []).forEach(campo => {
          expect(campo.largura, `${tela.id}: ${campo.label}`).toBeLessThanOrEqual(12);
        });
      });
    });
  });
});

describe('Operador Estrangeiro — o que so a captura mostrava', () => {
  const tela = getTela('operador-estrangeiro');
  const campos = tela.secoes.flatMap(s => s.campos || []);
  const porRotulo = Object.fromEntries(campos.map(c => [c.label, c]));

  it('Logradouro e Cidade sao obrigatorios', () => {
    // O texto corrido do manual nao distinguia; o asterisco da tela sim.
    expect(porRotulo['Logradouro'].obrigatorio).toBe(true);
    expect(porRotulo['Cidade'].obrigatorio).toBe(true);
  });

  it('Nome e Pais sao obrigatorios, e-mail nao', () => {
    expect(porRotulo['Nome'].obrigatorio).toBe(true);
    expect(porRotulo['País do Operador Estrangeiro'].obrigatorio).toBe(true);
    expect(porRotulo['E-mail'].obrigatorio).toBeUndefined();
  });

  it('TIN nao e obrigatorio na inclusao comum, mas a ajuda avisa da retroativa', () => {
    const tin = porRotulo['Número de identificação (TIN)'];
    expect(tin.obrigatorio).toBeUndefined();
    expect(tin.ajuda).toMatch(/retroativa/i);
  });

  it('Codigo, Versao e Situacao sao atribuidos pelo sistema, nao preenchidos', () => {
    ['Código', 'Versão', 'Situação'].forEach(nome => {
      expect(porRotulo[nome].tipo).toBe('rotulo');
    });
  });

  it('tem as abas Dados Basicos e Historico, com a primeira ativa', () => {
    expect(tela.abas.map(a => a.nome)).toEqual(['Dados Básicos', 'Histórico']);
    expect(tela.abas[0].ativa).toBe(true);
  });

  it('Identificacao Adicional e expansivel e traz grade vazia', () => {
    const secao = tela.secoes.find(s => s.titulo === 'Identificação Adicional');
    expect(secao.expansivel).toBe(true);
    expect(secao.grade.vazia).toMatch(/Nenhum resultado/i);
  });
});

describe('LPCO — Inclusao de Pedido', () => {
  const tela = getTela('lpco-inclusao');

  it('abre em Formulario LPCO com Informacoes Gerais ao lado', () => {
    expect(tela.abas.map(a => a.nome)).toEqual(['Formulário LPCO', 'Informações Gerais']);
    expect(tela.abas[0].ativa).toBe(true);
  });

  it('o unico campo editavel do topo e a indicacao de importacao para terceiros', () => {
    const dadosGerais = tela.secoes.find(s => s.titulo === 'Dados Gerais');
    const editaveis = dadosGerais.campos.filter(c => !c.somenteLeitura);

    expect(editaveis).toHaveLength(1);
    expect(editaveis[0].label).toMatch(/importação para terceiros/i);
    expect(editaveis[0].obrigatorio).toBe(true);
  });

  it('o rodape traz Salvar Rascunho e Registrar, nessa ordem', () => {
    expect(tela.acoes.map(a => a.label)).toEqual(['Salvar Rascunho', 'Registrar']);
    expect(tela.acoes.at(-1).tipo).toBe('primario');
  });
});

describe('DU-E — Local de Despacho', () => {
  const tela = getTela('due-local-despacho');
  const despacho = tela.secoes.find(s => s.titulo === 'Local de Despacho');

  it('o radio de recinto aduaneiro comanda os campos condicionais', () => {
    const radio = despacho.campos.find(c => c.label === 'Em recinto aduaneiro');
    expect(radio.marcada).toBe('Não');

    const condicionais = despacho.campos.filter(c => c.condicional);
    expect(condicionais.map(c => c.label)).toContain('Latitude');
    expect(condicionais.map(c => c.label)).toContain('Longitude');
  });

  it('coordenadas e endereco sao obrigatorios fora de recinto', () => {
    ['Latitude', 'Longitude', 'Endereço'].forEach(nome => {
      expect(despacho.campos.find(c => c.label === nome).obrigatorio).toBe(true);
    });
  });

  it('tem tambem a secao de local de embarque', () => {
    expect(tela.secoes.map(s => s.titulo)).toContain('Local de Embarque / Transposição de Fronteira');
  });
});

describe('Historico de versoes', () => {
  const tela = getTela('historico-versoes');

  it('a grade ilustra a versao retificada 2.1', () => {
    const versoes = tela.grade.linhas.map(l => l[1]);
    expect(versoes).toContain('2.1');
  });

  it('mostra que a versao retificada nasce ativada e e desativada em seguida', () => {
    const linhas21 = tela.grade.linhas.filter(l => l[1] === '2.1').map(l => l[2]);
    expect(linhas21).toContain('Ativado');
    expect(linhas21).toContain('Desativado');
  });
});
