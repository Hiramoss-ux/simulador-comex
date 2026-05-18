// ============================================================
// SIMULADOR COMEX — DADOS DE LOGÍSTICA INTERNACIONAL
// Transportadoras, rotas, contêineres, portos internacionais
// ============================================================

export const armadores = [
  { id: 'arm_01', nome: 'Maersk Line', pais: 'DK', tipo: 'Marítimo', scac: 'MAEU' },
  { id: 'arm_02', nome: 'MSC Mediterranean Shipping', pais: 'CH', tipo: 'Marítimo', scac: 'MSCU' },
  { id: 'arm_03', nome: 'CMA CGM', pais: 'FR', tipo: 'Marítimo', scac: 'CMDU' },
  { id: 'arm_04', nome: 'COSCO Shipping', pais: 'CN', tipo: 'Marítimo', scac: 'COSU' },
  { id: 'arm_05', nome: 'Hapag-Lloyd', pais: 'DE', tipo: 'Marítimo', scac: 'HLCU' },
  { id: 'arm_06', nome: 'Evergreen Marine', pais: 'TW', tipo: 'Marítimo', scac: 'EGLV' },
  { id: 'arm_07', nome: 'ONE (Ocean Network Express)', pais: 'JP', tipo: 'Marítimo', scac: 'ONEY' },
  { id: 'arm_08', nome: 'ZIM Integrated Shipping', pais: 'IL', tipo: 'Marítimo', scac: 'ZIMU' },
];

export const ciasAereas = [
  { id: 'air_01', nome: 'LATAM Cargo', pais: 'BR', iata: 'LA', prefix: '045' },
  { id: 'air_02', nome: 'Emirates SkyCargo', pais: 'AE', iata: 'EK', prefix: '176' },
  { id: 'air_03', nome: 'Lufthansa Cargo', pais: 'DE', iata: 'LH', prefix: '020' },
  { id: 'air_04', nome: 'Korean Air Cargo', pais: 'KR', iata: 'KE', prefix: '180' },
  { id: 'air_05', nome: 'Cargolux', pais: 'LU', iata: 'CV', prefix: '172' },
  { id: 'air_06', nome: 'Qatar Airways Cargo', pais: 'QA', iata: 'QR', prefix: '157' },
  { id: 'air_07', nome: 'FedEx Express', pais: 'US', iata: 'FX', prefix: '023' },
  { id: 'air_08', nome: 'UPS Airlines', pais: 'US', iata: '5X', prefix: '406' },
];

export const transportadorasRodoviarias = [
  { id: 'road_01', nome: 'Braspress Internacional', pais: 'BR', registro: 'BR-CRT-1029' },
  { id: 'road_02', nome: 'Jadlog Mercosul Cargo', pais: 'BR', registro: 'BR-CRT-2044' },
  { id: 'road_03', nome: 'Andes Logistics', pais: 'CL', registro: 'CL-CRT-1187' },
  { id: 'road_04', nome: 'Rio de la Plata Cargo', pais: 'AR', registro: 'AR-CRT-3310' },
  { id: 'road_05', nome: 'Trans Paraguay Express', pais: 'PY', registro: 'PY-CRT-7721' },
  { id: 'road_06', nome: 'Montevideo Road Freight', pais: 'UY', registro: 'UY-CRT-6612' },
];

export const tiposConteiner = [
  { code: '20DRY', desc: "Container 20' Dry (Standard)", teu: 1, capacidadeKg: 21770, volumeM3: 33.1 },
  { code: '40DRY', desc: "Container 40' Dry (Standard)", teu: 2, capacidadeKg: 26680, volumeM3: 67.5 },
  { code: '40HC', desc: "Container 40' High Cube", teu: 2, capacidadeKg: 26460, volumeM3: 76.2 },
  { code: '20RF', desc: "Container 20' Reefer (Refrigerado)", teu: 1, capacidadeKg: 21500, volumeM3: 28.3 },
  { code: '40RF', desc: "Container 40' Reefer (Refrigerado)", teu: 2, capacidadeKg: 26280, volumeM3: 59.3 },
  { code: '20OT', desc: "Container 20' Open Top", teu: 1, capacidadeKg: 21600, volumeM3: 32.0 },
  { code: '40OT', desc: "Container 40' Open Top", teu: 2, capacidadeKg: 26350, volumeM3: 65.5 },
  { code: '20FR', desc: "Container 20' Flat Rack", teu: 1, capacidadeKg: 21800, volumeM3: 0 },
  { code: '40FR', desc: "Container 40' Flat Rack", teu: 2, capacidadeKg: 26500, volumeM3: 0 },
  { code: '20TK', desc: "Container 20' Tank (Tanque)", teu: 1, capacidadeKg: 21000, volumeM3: 24.0 },
];

export const portosInternacionais = [
  // Ásia
  { code: 'CNSHA', nome: 'Shanghai', pais: 'CN', tipo: 'Marítimo' },
  { code: 'CNSZX', nome: 'Shenzhen (Yantian)', pais: 'CN', tipo: 'Marítimo' },
  { code: 'CNNGB', nome: 'Ningbo-Zhoushan', pais: 'CN', tipo: 'Marítimo' },
  { code: 'SGSIN', nome: 'Singapore', pais: 'SG', tipo: 'Marítimo' },
  { code: 'KRPUS', nome: 'Busan', pais: 'KR', tipo: 'Marítimo' },
  { code: 'JPYOK', nome: 'Yokohama', pais: 'JP', tipo: 'Marítimo' },
  { code: 'JPTYO', nome: 'Tokyo (Narita - aeroporto)', pais: 'JP', tipo: 'Aéreo' },
  { code: 'HKHKG', nome: 'Hong Kong', pais: 'HK', tipo: 'Marítimo' },
  { code: 'TWKHH', nome: 'Kaohsiung', pais: 'TW', tipo: 'Marítimo' },
  { code: 'INMUN', nome: 'Mundra (Nhava Sheva)', pais: 'IN', tipo: 'Marítimo' },
  // Europa
  { code: 'NLRTM', nome: 'Rotterdam', pais: 'NL', tipo: 'Marítimo' },
  { code: 'BEANR', nome: 'Antwerp', pais: 'BE', tipo: 'Marítimo' },
  { code: 'DEHAM', nome: 'Hamburg', pais: 'DE', tipo: 'Marítimo' },
  { code: 'DEFRA', nome: 'Frankfurt (aeroporto)', pais: 'DE', tipo: 'Aéreo' },
  { code: 'GBFXT', nome: 'Felixstowe', pais: 'GB', tipo: 'Marítimo' },
  { code: 'GBLHR', nome: 'London Heathrow (aeroporto)', pais: 'GB', tipo: 'Aéreo' },
  { code: 'ESALG', nome: 'Algeciras', pais: 'ES', tipo: 'Marítimo' },
  { code: 'ITGOA', nome: 'Genova', pais: 'IT', tipo: 'Marítimo' },
  { code: 'FRFOS', nome: 'Fos-sur-Mer (Marseille)', pais: 'FR', tipo: 'Marítimo' },
  // Américas
  { code: 'USLAX', nome: 'Los Angeles/Long Beach', pais: 'US', tipo: 'Marítimo' },
  { code: 'USNYC', nome: 'New York/New Jersey', pais: 'US', tipo: 'Marítimo' },
  { code: 'USJFK', nome: 'New York JFK (aeroporto)', pais: 'US', tipo: 'Aéreo' },
  { code: 'USMIA', nome: 'Miami', pais: 'US', tipo: 'Misto' },
  { code: 'ARBUE', nome: 'Buenos Aires', pais: 'AR', tipo: 'Marítimo' },
  { code: 'CLSAI', nome: 'San Antonio (Chile)', pais: 'CL', tipo: 'Marítimo' },
  { code: 'PAMIT', nome: 'Panama (Manzanillo)', pais: 'PA', tipo: 'Marítimo' },
  // Oriente Médio / África
  { code: 'AEJEA', nome: 'Jebel Ali (Dubai)', pais: 'AE', tipo: 'Marítimo' },
  { code: 'AEDXB', nome: 'Dubai (aeroporto)', pais: 'AE', tipo: 'Aéreo' },
  { code: 'ZADUR', nome: 'Durban', pais: 'ZA', tipo: 'Marítimo' },
  { code: 'EGPSD', nome: 'Port Said (Canal de Suez)', pais: 'EG', tipo: 'Marítimo' },
];

export const rotasMaritimas = [
  { origem: 'Santos', destino: 'CNSHA', transitDays: 35, armadorRef: 'arm_01' },
  { origem: 'Santos', destino: 'CNSZX', transitDays: 32, armadorRef: 'arm_04' },
  { origem: 'Santos', destino: 'NLRTM', transitDays: 18, armadorRef: 'arm_02' },
  { origem: 'Santos', destino: 'DEHAM', transitDays: 20, armadorRef: 'arm_05' },
  { origem: 'Santos', destino: 'USLAX', transitDays: 22, armadorRef: 'arm_01' },
  { origem: 'Santos', destino: 'USNYC', transitDays: 14, armadorRef: 'arm_03' },
  { origem: 'Santos', destino: 'USMIA', transitDays: 12, armadorRef: 'arm_02' },
  { origem: 'Santos', destino: 'ARBUE', transitDays: 5, armadorRef: 'arm_02' },
  { origem: 'Santos', destino: 'AEJEA', transitDays: 25, armadorRef: 'arm_08' },
  { origem: 'Santos', destino: 'JPYOK', transitDays: 38, armadorRef: 'arm_07' },
  { origem: 'Paranaguá', destino: 'CNSHA', transitDays: 37, armadorRef: 'arm_04' },
  { origem: 'Paranaguá', destino: 'NLRTM', transitDays: 19, armadorRef: 'arm_05' },
  { origem: 'Itajaí', destino: 'GBFXT', transitDays: 21, armadorRef: 'arm_03' },
  { origem: 'Rio Grande', destino: 'ARBUE', transitDays: 3, armadorRef: 'arm_02' },
  { origem: 'Vitória', destino: 'CNSHA', transitDays: 33, armadorRef: 'arm_01' },
];

// Gerador de números de documentos
let blCounter = 1000;
let awbCounter = 50000000;
let invoiceCounter = 2024100;
let crtCounter = 260000;
let cteCounter = 26000;

export function gerarNumeroBL(armadorScac) {
  blCounter++;
  return armadorScac + String(blCounter).padStart(9, '0');
}

export function gerarNumeroAWB(airlinePrefix) {
  awbCounter++;
  const serial = String(awbCounter).slice(-8);
  const digits = serial.split('').map(Number);
  // Simplified check digit calc
  const checkDigit = digits.reduce((a, b) => a + b, 0) % 7;
  return airlinePrefix + '-' + serial.slice(0, 4) + ' ' + serial.slice(4) + checkDigit;
}

export function gerarNumeroCRT(countryCode = 'BR') {
  crtCounter++;
  return `CRT-${countryCode}-${String(crtCounter).padStart(6, '0')}`;
}

export function gerarNumeroCTe() {
  cteCounter++;
  return String(cteCounter).padStart(9, '0');
}

export function gerarChaveCTe(numero = gerarNumeroCTe()) {
  const uf = '35';
  const aamm = new Date().toISOString().slice(2, 7).replace('-', '');
  const cnpj = '12345678000190';
  const modelo = '57';
  const serie = '001';
  const numeroNf = String(numero).replace(/\D/g, '').padStart(9, '0').slice(-9);
  const formaEmissao = '1';
  const codigo = String(Math.floor(Math.random() * 99999999)).padStart(8, '0');
  const base = `${uf}${aamm}${cnpj}${modelo}${serie}${numeroNf}${formaEmissao}${codigo}`;
  const checkDigit = base.split('').reduce((sum, digit) => sum + Number(digit), 0) % 10;
  return `${base}${checkDigit}`;
}

export function gerarNumeroInvoice() {
  invoiceCounter++;
  return 'INV-' + invoiceCounter;
}

export function gerarNumeroPackingList() {
  return 'PL-' + invoiceCounter;
}

export function gerarNumeroConteiner() {
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const owner = Array.from({ length: 3 }, () => letters[Math.floor(Math.random() * letters.length)]).join('');
  const serial = String(Math.floor(Math.random() * 999999)).padStart(6, '0');
  const check = Math.floor(Math.random() * 10);
  return owner + 'U' + serial + check;
}

export function gerarNumeroSeal() {
  return 'SL' + String(Math.floor(Math.random() * 9999999)).padStart(7, '0');
}
