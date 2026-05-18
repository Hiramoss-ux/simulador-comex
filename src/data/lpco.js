// ============================================================
// SIMULADOR COMEX — DADOS DE LPCO (Licenças, Permissões, Certificados e Outros Documentos)
// Órgãos anuentes e modelos de LPCO
// ============================================================

export const orgaosAnuentes = [
  { code: 'MAPA', nome: 'Ministério da Agricultura e Pecuária', desc: 'Anuência para produtos de origem animal, vegetal, bebidas e insumos agropecuários.' },
  { code: 'ANVISA', nome: 'Agência Nacional de Vigilância Sanitária', desc: 'Anuência para medicamentos, cosméticos, alimentos, equipamentos médicos e produtos para saúde.' },
  { code: 'SECEX', nome: 'Secretaria de Comércio Exterior', desc: 'Contingenciamento, cotas, material usado, drawback e licenças não automáticas em geral.' },
  { code: 'IBAMA', nome: 'Instituto Brasileiro do Meio Ambiente', desc: 'Anuência para madeira, produtos da fauna/flora, substâncias químicas controladas.' },
  { code: 'INMETRO', nome: 'Instituto Nacional de Metrologia', desc: 'Anuência para brinquedos, pneus, eletrodomésticos e produtos com certificação compulsória.' },
  { code: 'ANATEL', nome: 'Agência Nacional de Telecomunicações', desc: 'Anuência para equipamentos emissores de rádio frequência.' },
  { code: 'EXERCITO', nome: 'Comando do Exército (DFPC)', desc: 'Anuência para armas, munições, explosivos, blindagens e produtos controlados.' },
  { code: 'CNEN', nome: 'Comissão Nacional de Energia Nuclear', desc: 'Anuência para materiais radioativos e equipamentos emissores de radiação.' }
];

export const modelosLPCO = [
  // EXPORTAÇÃO
  { id: 'E001', orgao: 'MAPA', nome: 'Certificado Fitossanitário', operacao: 'Exportação', exigeVistoria: true },
  { id: 'E002', orgao: 'MAPA', nome: 'Certificado Zoossanitário Internacional (CZI)', operacao: 'Exportação', exigeVistoria: true },
  { id: 'E003', orgao: 'ANVISA', nome: 'Certificado de Livre Prática', operacao: 'Exportação', exigeVistoria: false },
  { id: 'E004', orgao: 'IBAMA', nome: 'Licença CITES (Exportação)', operacao: 'Exportação', exigeVistoria: false },
  // IMPORTAÇÃO
  { id: 'I001', orgao: 'SECEX', nome: 'Licença de Importação Não Automática', operacao: 'Importação', exigeVistoria: false },
  { id: 'I002', orgao: 'ANVISA', nome: 'Autorização de Embarque no Exterior', operacao: 'Importação', exigeVistoria: false },
  { id: 'I003', orgao: 'MAPA', nome: 'Requerimento para Fiscalização de Produtos Agropecuários', operacao: 'Importação', exigeVistoria: true },
  { id: 'I004', orgao: 'INMETRO', nome: 'Anuência para Importação de Produtos Certificados', operacao: 'Importação', exigeVistoria: false },
  { id: 'I005', orgao: 'EXERCITO', nome: 'Autorização Prévia de Importação (CII)', operacao: 'Importação', exigeVistoria: false },
];

let lpcoCounter = 1000;
export function gerarNumeroLPCO(orgao) {
  lpcoCounter++;
  const year = new Date().getFullYear();
  return `${orgao}-${year}-${String(lpcoCounter).padStart(5, '0')}`;
}

export const sampleLPCOs = [
  {
    numero: 'MAPA-2025-00100',
    modelo: 'E001',
    nome: 'Certificado Fitossanitário',
    orgao: 'MAPA',
    operacao: 'Exportação',
    dataRegistro: '2025-02-15',
    status: 'DEFERIDO',
    empresa: 'AGRIBRASIL EXPORTADORA DE GRÃOS LTDA',
    mercadoria: 'Soja em grãos (NCM 1201.90.00)',
    vinculo: '25BR0000000122-8'
  },
  {
    numero: 'ANVISA-2025-00245',
    modelo: 'I002',
    nome: 'Autorização de Embarque no Exterior',
    orgao: 'ANVISA',
    operacao: 'Importação',
    dataRegistro: '2025-03-01',
    status: 'EM_ANALISE',
    empresa: 'FARMA IMPORT LTDA',
    mercadoria: 'Medicamentos e insumos farmacêuticos',
    vinculo: null
  },
  {
    numero: 'SECEX-2025-00892',
    modelo: 'I001',
    nome: 'Licença de Importação Não Automática',
    orgao: 'SECEX',
    operacao: 'Importação',
    dataRegistro: '2024-12-10',
    status: 'INDEFERIDO',
    empresa: 'AUTO MOTORS INDUSTRIA BRASILEIRA S/A',
    mercadoria: 'Partes e peças usadas para motores',
    motivoIndeferimento: 'Falta de comprovação de inexistência de produção nacional para material usado (Portaria SECEX 23/2011).',
    vinculo: null
  }
];
