// ============================================================
// SIMULADOR COMEX - Amostras e utilitarios de declaracoes
// Extraido de mockData.js para reduzir acoplamento entre modulos.
// ============================================================

// ---------- Amostras de DU-Es registradas (para lista) ----------
export const sampleDUEs = [
  {
    numero: '24BR0000001234-5',
    data: '2024-11-15',
    exportador: 'AGRIBRASIL EXPORTADORA LTDA',
    cnpj: '12.345.678/0001-90',
    paisDestino: 'China',
    ncm: '1201.90.00',
    descMerc: 'Soja em grãos, não triturada',
    pesoLiq: 50000,
    valorFOB: 25000.00,
    moeda: 'USD',
    situacao: 'AVERBADA',
    urf: 'Porto de Santos (Santos/SP)',
  },
  {
    numero: '24BR0000002345-3',
    data: '2024-12-02',
    exportador: 'CAFÉ PREMIUM DO BRASIL S/A',
    cnpj: '98.765.432/0001-10',
    paisDestino: 'Estados Unidos',
    ncm: '0901.21.00',
    descMerc: 'Café torrado, não descafeinado, em grão',
    pesoLiq: 12000,
    valorFOB: 84000.00,
    moeda: 'USD',
    situacao: 'DESEMBARACADA',
    urf: 'Porto de Santos (Santos/SP)',
  },
  {
    numero: '25BR0000000122-8',
    data: '2025-01-10',
    exportador: 'VALE MINERAÇÃO S/A',
    cnpj: '33.592.510/0001-54',
    paisDestino: 'Japão',
    ncm: '2601.11.00',
    descMerc: 'Minérios de ferro não aglomerados',
    pesoLiq: 200000,
    valorFOB: 180000.00,
    moeda: 'USD',
    situacao: 'REGISTRADA',
    urf: 'Porto de Vitória (Vitória/ES)',
  },
  {
    numero: '25BR0000000456-7',
    data: '2025-02-20',
    exportador: 'CITRUS BRASIL IND. COM. LTDA',
    cnpj: '45.123.789/0001-22',
    paisDestino: 'Alemanha',
    ncm: '2009.11.00',
    descMerc: 'Suco de laranja concentrado congelado',
    pesoLiq: 8500,
    valorFOB: 34000.00,
    moeda: 'EUR',
    situacao: 'EM_ELABORACAO',
    urf: 'Porto de Santos (Santos/SP)',
  },
];

// ---------- Amostras de DUIMPs registradas (para lista) ----------
export const sampleDUIMPs = [
  {
    numero: '25/0001234-5',
    data: '2025-01-05',
    importador: 'TECH IMPORTAÇÕES BRASIL LTDA',
    cnpj: '11.222.333/0001-44',
    paisOrigem: 'China',
    ncm: '8517.12.31',
    descMerc: 'Telefones celulares portáteis com tela > 6"',
    pesoLiq: 2500,
    valorCIF: 150000.00,
    moeda: 'USD',
    situacao: 'DESEMBARACADA',
    urf: 'Aeroporto de Guarulhos (Guarulhos/SP)',
    viaTransporte: 'Aérea',
  },
  {
    numero: '25/0002456-1',
    data: '2025-02-12',
    importador: 'AUTO MOTORS IMPORT S/A',
    cnpj: '55.666.777/0001-88',
    paisOrigem: 'Alemanha',
    ncm: '8703.23.10',
    descMerc: 'Automóveis de passageiros, motor 2.0L turbo',
    pesoLiq: 45000,
    valorCIF: 2500000.00,
    moeda: 'EUR',
    situacao: 'EM_ANALISE',
    urf: 'Porto de Vitória (Vitória/ES)',
    viaTransporte: 'Marítima',
  },
  {
    numero: '25/0003012-9',
    data: '2025-03-01',
    importador: 'FARMACÊUTICA SAÚDE LTDA',
    cnpj: '22.333.444/0001-55',
    paisOrigem: 'Índia',
    ncm: '3004.90.99',
    descMerc: 'Medicamentos dosados para venda a retalho',
    pesoLiq: 800,
    valorCIF: 95000.00,
    moeda: 'USD',
    situacao: 'REGISTRADA',
    urf: 'Aeroporto de Guarulhos (Guarulhos/SP)',
    viaTransporte: 'Aérea',
  },
];

// ---------- Órgãos Anuentes (para LPCO) ----------
export const orgaosAnuentes = [
  { sigla: 'ANVISA', nome: 'Agência Nacional de Vigilância Sanitária' },
  { sigla: 'MAPA', nome: 'Ministério da Agricultura, Pecuária e Abastecimento' },
  { sigla: 'IBAMA', nome: 'Instituto Brasileiro do Meio Ambiente' },
  { sigla: 'ANP', nome: 'Agência Nacional do Petróleo' },
  { sigla: 'INMETRO', nome: 'Instituto Nacional de Metrologia' },
  { sigla: 'ANATEL', nome: 'Agência Nacional de Telecomunicações' },
  { sigla: 'MD', nome: 'Ministério da Defesa (Comexe)' },
  { sigla: 'CNEN', nome: 'Comissão Nacional de Energia Nuclear' },
  { sigla: 'DECEX', nome: 'Departamento de Operações de Comércio Exterior' },
  { sigla: 'SUFRAMA', nome: 'Superintendência da Zona Franca de Manaus' },
];

// ---------- Estados Brasileiros ----------
export const estados = [
  { uf: 'AC', nome: 'Acre' }, { uf: 'AL', nome: 'Alagoas' }, { uf: 'AP', nome: 'Amapá' },
  { uf: 'AM', nome: 'Amazonas' }, { uf: 'BA', nome: 'Bahia' }, { uf: 'CE', nome: 'Ceará' },
  { uf: 'DF', nome: 'Distrito Federal' }, { uf: 'ES', nome: 'Espírito Santo' },
  { uf: 'GO', nome: 'Goiás' }, { uf: 'MA', nome: 'Maranhão' }, { uf: 'MT', nome: 'Mato Grosso' },
  { uf: 'MS', nome: 'Mato Grosso do Sul' }, { uf: 'MG', nome: 'Minas Gerais' },
  { uf: 'PA', nome: 'Pará' }, { uf: 'PB', nome: 'Paraíba' }, { uf: 'PR', nome: 'Paraná' },
  { uf: 'PE', nome: 'Pernambuco' }, { uf: 'PI', nome: 'Piauí' },
  { uf: 'RJ', nome: 'Rio de Janeiro' }, { uf: 'RN', nome: 'Rio Grande do Norte' },
  { uf: 'RS', nome: 'Rio Grande do Sul' }, { uf: 'RO', nome: 'Rondônia' },
  { uf: 'RR', nome: 'Roraima' }, { uf: 'SC', nome: 'Santa Catarina' },
  { uf: 'SP', nome: 'São Paulo' }, { uf: 'SE', nome: 'Sergipe' }, { uf: 'TO', nome: 'Tocantins' },
];

// ---------- Helper: gerar número de DU-E fictício ----------
let dueCounter = 500;
export function gerarNumeroDUE() {
  dueCounter++;
  const year = new Date().getFullYear().toString().slice(-2);
  const seq = String(dueCounter).padStart(10, '0');
  const dv = (dueCounter % 9) + 1;
  return year + 'BR' + seq + '-' + dv;
}

// ---------- Helper: gerar número de DUIMP fictício ----------
let duimpCounter = 3100;
export function gerarNumeroDUIMP() {
  duimpCounter++;
  const year = new Date().getFullYear().toString().slice(-2);
  const seq = String(duimpCounter).padStart(7, '0');
  const dv = (duimpCounter % 9) + 1;
  return year + '/' + seq + '-' + dv;
}

// ---------- Taxa Siscomex ----------
export const TAXA_SISCOMEX_FIXA = 214.50; // Valor base
export const TAXA_SISCOMEX_ADICAO = 107.25; // Valor por adição

// ---------- Alíquota ICMS padrão ----------
export const ICMS_PADRAO = 18; // %

