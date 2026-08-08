import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Guarda de anonimizacao.
 *
 * O simulador usa operacoes reais como material de treino, mas nenhuma
 * identidade real pode chegar ao codigo: nem razao social, nem CNPJ, nem
 * numero de declaracao, conhecimento ou container de operacao efetiva.
 *
 * Este teste falha se alguem reintroduzir esses dados. E proposital que ele
 * varra o diretorio inteiro, inclusive arquivos criados depois.
 */

const RAIZ = new URL('.', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');

const ARQUIVOS_IGNORADOS = ['anonimizacao.test.js'];

const TERMOS_PROIBIDOS = [
  'polico',
  'kenkko',
  'del mar packing',
  'iacigua',
  'wendy wu',
  'palestine gardens',
  'delighto',
  'agroprune',
  'al barakah',
  'unimercosul',
  'pampeana',
];

const PADROES_PROIBIDOS = [
  { nome: 'CNPJ real do importador', regex: /05\.?426\.?493/ },
  { nome: 'numero de DUIMP de operacao real', regex: /26BR0{4}8317837|26BR0{5}927427|26BR0{4}687439/ },
  { nome: 'conhecimento de embarque real', regex: /0108507101|269249048|269105240/ },
  { nome: 'container de operacao real', regex: /MSMU7760824|MRSU5925041|TCNU1840330/ },
];

function listarArquivosFonte(diretorio) {
  const encontrados = [];

  for (const entrada of readdirSync(diretorio)) {
    if (entrada === 'node_modules' || entrada.startsWith('.')) continue;

    const caminho = join(diretorio, entrada);
    if (statSync(caminho).isDirectory()) {
      encontrados.push(...listarArquivosFonte(caminho));
      continue;
    }

    if (!/\.(js|jsx)$/.test(entrada)) continue;
    if (ARQUIVOS_IGNORADOS.includes(entrada)) continue;

    encontrados.push(caminho);
  }

  return encontrados;
}

describe('anonimizacao do material de treino', () => {
  const arquivos = listarArquivosFonte(RAIZ);

  it('encontra os arquivos fonte para varrer', () => {
    expect(arquivos.length).toBeGreaterThan(50);
  });

  it('nao expoe razao social de empresa real', () => {
    const vazamentos = [];

    arquivos.forEach((arquivo) => {
      const conteudo = readFileSync(arquivo, 'utf8').toLowerCase();
      TERMOS_PROIBIDOS.forEach((termo) => {
        if (conteudo.includes(termo)) {
          vazamentos.push(`${arquivo.split(/[\\/]/).pop()} contem "${termo}"`);
        }
      });
    });

    expect(vazamentos, vazamentos.join(' | ')).toHaveLength(0);
  });

  it('nao expoe CNPJ, DUIMP, conhecimento ou container de operacao real', () => {
    const vazamentos = [];

    arquivos.forEach((arquivo) => {
      const conteudo = readFileSync(arquivo, 'utf8');
      PADROES_PROIBIDOS.forEach((padrao) => {
        if (padrao.regex.test(conteudo)) {
          vazamentos.push(`${arquivo.split(/[\\/]/).pop()}: ${padrao.nome}`);
        }
      });
    });

    expect(vazamentos, vazamentos.join(' | ')).toHaveLength(0);
  });

  it('nao expoe nome de servidor publico envolvido em conferencia', () => {
    // Nomes de auditores e fiscais aparecem no extrato de DUIMP e sao dado pessoal.
    const padraoServidor = /\b\d{7}-\d\s*-\s*[A-Z][A-Z\s]{10,}/;
    const vazamentos = arquivos.filter(arquivo => padraoServidor.test(readFileSync(arquivo, 'utf8')));

    expect(vazamentos.map(a => a.split(/[\\/]/).pop()), 'matricula e nome de servidor no codigo').toHaveLength(0);
  });
});
