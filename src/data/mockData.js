// ============================================================
// SIMULADOR COMEX — DADOS MOCK
// Dados fictícios para simulação educacional
// ============================================================

// ---------- NCMs ----------
export const ncmList = [
  { code: '0901.21.00', desc: 'Café torrado, não descafeinado, em grão', unit: 'KG', tec: 10, ipi: 0, pis: 2.10, cofins: 9.65, lpco: false },
  { code: '0901.11.10', desc: 'Café não torrado, não descafeinado, em grão, cru', unit: 'KG', tec: 10, ipi: 0, pis: 2.10, cofins: 9.65, lpco: false },
  { code: '1201.90.00', desc: 'Soja, mesmo triturada, exceto para semeadura', unit: 'KG', tec: 0, ipi: 0, pis: 0, cofins: 0, lpco: true },
  { code: '1701.14.00', desc: 'Outros açúcares de cana', unit: 'KG', tec: 16, ipi: 0, pis: 2.10, cofins: 9.65, lpco: false },
  { code: '2009.11.00', desc: 'Suco de laranja, congelado, não fermentado', unit: 'KG', tec: 14, ipi: 0, pis: 2.10, cofins: 9.65, lpco: true },
  { code: '2601.11.00', desc: 'Minérios de ferro não aglomerados e seus concentrados', unit: 'KG', tec: 0, ipi: 0, pis: 2.10, cofins: 9.65, lpco: false },
  { code: '2709.00.10', desc: 'Óleos brutos de petróleo', unit: 'KG', tec: 0, ipi: 0, pis: 2.10, cofins: 9.65, lpco: true },
  { code: '4703.21.00', desc: 'Pasta química de madeira para dissolução (celulose)', unit: 'KG', tec: 4, ipi: 0, pis: 2.10, cofins: 9.65, lpco: false },
  { code: '7108.12.10', desc: 'Ouro em barras, fios e perfis de seção maciça', unit: 'G', tec: 0, ipi: 0, pis: 0, cofins: 0, lpco: true },
  { code: '8471.30.19', desc: 'Máquinas automáticas para processamento de dados (notebooks)', unit: 'UN', tec: 16, ipi: 15, pis: 2.10, cofins: 9.65, lpco: false },
  { code: '8517.12.31', desc: 'Telefones celulares portáteis', unit: 'UN', tec: 16, ipi: 15, pis: 2.10, cofins: 9.65, lpco: false },
  { code: '8703.23.10', desc: 'Automóveis de passageiros, motor 1500-3000cm³', unit: 'UN', tec: 35, ipi: 25, pis: 2.10, cofins: 9.65, lpco: false },
  { code: '6110.20.00', desc: 'Suéteres, pulôveres de algodão', unit: 'UN', tec: 35, ipi: 0, pis: 2.10, cofins: 9.65, lpco: false },
  { code: '3004.90.99', desc: 'Outros medicamentos dosados, para venda a retalho', unit: 'KG', tec: 0, ipi: 0, pis: 2.10, cofins: 9.65, lpco: true },
  { code: '8802.40.10', desc: 'Aviões a turbojato, peso > 15.000 kg', unit: 'UN', tec: 0, ipi: 0, pis: 0.65, cofins: 3.00, lpco: true },
  { code: '0202.30.00', desc: 'Carnes desossadas de bovino, congeladas', unit: 'KG', tec: 10, ipi: 0, pis: 2.10, cofins: 9.65, lpco: true },
  { code: '0207.14.00', desc: 'Pedaços e miudezas de galos/galinhas, congelados', unit: 'KG', tec: 10, ipi: 0, pis: 2.10, cofins: 9.65, lpco: true },
  { code: '4407.11.00', desc: 'Madeira de coníferas serrada', unit: 'M3', tec: 8, ipi: 0, pis: 2.10, cofins: 9.65, lpco: true },
  { code: '7207.11.00', desc: 'Produtos semimanufaturados de ferro/aço', unit: 'KG', tec: 12, ipi: 5, pis: 2.10, cofins: 9.65, lpco: false },
  { code: '2304.00.10', desc: 'Farinhas e pellets de soja (farelo)', unit: 'KG', tec: 8, ipi: 0, pis: 0, cofins: 0, lpco: false },
  { code: '1005.90.10', desc: 'Milho em grãos, exceto para semeadura', unit: 'KG', tec: 8, ipi: 0, pis: 0, cofins: 0, lpco: false },
  { code: '9403.60.00', desc: 'Outros móveis de madeira', unit: 'UN', tec: 18, ipi: 5, pis: 2.10, cofins: 9.65, lpco: false },
  { code: '6403.99.90', desc: 'Outros calçados de couro natural', unit: 'PAR', tec: 35, ipi: 10, pis: 2.10, cofins: 9.65, lpco: false },
  { code: '8544.49.00', desc: 'Outros condutores elétricos', unit: 'KG', tec: 18, ipi: 5, pis: 2.10, cofins: 9.65, lpco: false },
  // Novas NCMs adicionadas
  { code: '8704.21.90', desc: 'Veículos para transporte de mercadorias (Caminhonetes)', unit: 'UN', tec: 35, ipi: 15, pis: 2.10, cofins: 9.65, lpco: false },
  { code: '3901.10.10', desc: 'Polietileno de densidade inferior a 0,94', unit: 'KG', tec: 14, ipi: 0, pis: 2.10, cofins: 9.65, lpco: false },
  { code: '3105.20.00', desc: 'Adubos (fertilizantes) minerais ou químicos', unit: 'KG', tec: 6, ipi: 0, pis: 2.10, cofins: 9.65, lpco: true },
  { code: '8429.52.19', desc: 'Escavadeiras mecânicas, com superestrutura', unit: 'UN', tec: 14, ipi: 5, pis: 2.10, cofins: 9.65, lpco: false },
  { code: '2204.21.00', desc: 'Vinhos de uvas frescas, em recipientes <= 2l', unit: 'L', tec: 20, ipi: 10, pis: 2.10, cofins: 9.65, lpco: true },
  { code: '9018.90.99', desc: 'Outros instrumentos e aparelhos para medicina', unit: 'UN', tec: 14, ipi: 0, pis: 2.10, cofins: 9.65, lpco: true },
  { code: '0803.90.00', desc: 'Bananas frescas ou secas', unit: 'KG', tec: 10, ipi: 0, pis: 2.10, cofins: 9.65, lpco: true },
  { code: '8504.40.90', desc: 'Conversores estáticos (Inversores solares)', unit: 'UN', tec: 14, ipi: 15, pis: 2.10, cofins: 9.65, lpco: false },
  { code: '4011.10.00', desc: 'Pneus novos de borracha para automóveis de passageiros', unit: 'UN', tec: 16, ipi: 15, pis: 2.10, cofins: 9.65, lpco: true },
  { code: '0304.49.90', desc: 'Filés de outros peixes frescos ou refrigerados', unit: 'KG', tec: 10, ipi: 0, pis: 2.10, cofins: 9.65, lpco: true },
  { code: '3304.99.90', desc: 'Outros produtos de beleza ou de maquiagem', unit: 'KG', tec: 18, ipi: 22, pis: 2.10, cofins: 9.65, lpco: true },
  { code: '5201.00.20', desc: 'Algodão não cardado nem penteado', unit: 'KG', tec: 6, ipi: 0, pis: 2.10, cofins: 9.65, lpco: true },
];

// ---------- Países ----------
export const paises = [
  { code: 'BR', name: 'Brasil', moeda: 'BRL' },
  { code: 'AR', name: 'Argentina', moeda: 'ARS' },
  { code: 'US', name: 'Estados Unidos', moeda: 'USD' },
  { code: 'CN', name: 'China', moeda: 'CNY' },
  { code: 'DE', name: 'Alemanha', moeda: 'EUR' },
  { code: 'JP', name: 'Japão', moeda: 'JPY' },
  { code: 'GB', name: 'Reino Unido', moeda: 'GBP' },
  { code: 'FR', name: 'França', moeda: 'EUR' },
  { code: 'IT', name: 'Itália', moeda: 'EUR' },
  { code: 'ES', name: 'Espanha', moeda: 'EUR' },
  { code: 'PT', name: 'Portugal', moeda: 'EUR' },
  { code: 'CL', name: 'Chile', moeda: 'CLP' },
  { code: 'PY', name: 'Paraguai', moeda: 'PYG' },
  { code: 'UY', name: 'Uruguai', moeda: 'UYU' },
  { code: 'CO', name: 'Colômbia', moeda: 'COP' },
  { code: 'PE', name: 'Peru', moeda: 'PEN' },
  { code: 'MX', name: 'México', moeda: 'MXN' },
  { code: 'IN', name: 'Índia', moeda: 'INR' },
  { code: 'KR', name: 'Coreia do Sul', moeda: 'KRW' },
  { code: 'RU', name: 'Rússia', moeda: 'RUB' },
  { code: 'ZA', name: 'África do Sul', moeda: 'ZAR' },
  { code: 'AU', name: 'Austrália', moeda: 'AUD' },
  { code: 'CA', name: 'Canadá', moeda: 'CAD' },
  { code: 'AE', name: 'Emirados Árabes Unidos', moeda: 'AED' },
  { code: 'SA', name: 'Arábia Saudita', moeda: 'SAR' },
  { code: 'EG', name: 'Egito', moeda: 'EGP' },
  { code: 'NG', name: 'Nigéria', moeda: 'NGN' },
  { code: 'TR', name: 'Turquia', moeda: 'TRY' },
  { code: 'TH', name: 'Tailândia', moeda: 'THB' },
  { code: 'VN', name: 'Vietnã', moeda: 'VND' },
  { code: 'ID', name: 'Indonésia', moeda: 'IDR' },
  { code: 'NL', name: 'Países Baixos', moeda: 'EUR' },
  { code: 'BE', name: 'Bélgica', moeda: 'EUR' },
  { code: 'SE', name: 'Suécia', moeda: 'SEK' },
  { code: 'NO', name: 'Noruega', moeda: 'NOK' },
  { code: 'CH', name: 'Suíça', moeda: 'CHF' },
  { code: 'PL', name: 'Polônia', moeda: 'PLN' },
  { code: 'IL', name: 'Israel', moeda: 'ILS' },
  { code: 'SG', name: 'Singapura', moeda: 'SGD' },
  { code: 'HK', name: 'Hong Kong', moeda: 'HKD' },
  { code: 'TW', name: 'Taiwan', moeda: 'TWD' },
  { code: 'BO', name: 'Bolívia', moeda: 'BOB' },
  { code: 'EC', name: 'Equador', moeda: 'USD' },
  { code: 'VE', name: 'Venezuela', moeda: 'VES' },
  { code: 'CU', name: 'Cuba', moeda: 'CUP' },
].sort((a, b) => a.name.localeCompare(b.name));

// ---------- Moedas ----------
export const moedas = [
  { code: 'USD', name: 'Dólar Americano', symbol: '$', taxaCambio: 5.80 },
  { code: 'EUR', name: 'Euro', symbol: '€', taxaCambio: 6.35 },
  { code: 'GBP', name: 'Libra Esterlina', symbol: '£', taxaCambio: 7.25 },
  { code: 'JPY', name: 'Iene Japonês', symbol: '¥', taxaCambio: 0.039 },
  { code: 'CNY', name: 'Yuan Chinês', symbol: '¥', taxaCambio: 0.80 },
  { code: 'ARS', name: 'Peso Argentino', symbol: '$', taxaCambio: 0.0058 },
  { code: 'CHF', name: 'Franco Suíço', symbol: 'CHF', taxaCambio: 6.50 },
  { code: 'CAD', name: 'Dólar Canadense', symbol: 'C$', taxaCambio: 4.25 },
  { code: 'AUD', name: 'Dólar Australiano', symbol: 'A$', taxaCambio: 3.85 },
  { code: 'KRW', name: 'Won Sul-Coreano', symbol: '₩', taxaCambio: 0.0043 },
  { code: 'MXN', name: 'Peso Mexicano', symbol: '$', taxaCambio: 0.33 },
  { code: 'INR', name: 'Rúpia Indiana', symbol: '₹', taxaCambio: 0.069 },
];

// ---------- CFOPs Exportação ----------
export const cfopsExportacao = [
  { code: '7.101', desc: 'Venda de produção do estabelecimento' },
  { code: '7.102', desc: 'Venda de mercadoria adquirida ou recebida de terceiros' },
  { code: '7.127', desc: 'Venda de produção do estabelecimento sob o regime de Drawback' },
  { code: '7.501', desc: 'Exportação de mercadorias recebidas com fim específico de exportação' },
  { code: '7.504', desc: 'Exportação de mercadorias por conta e ordem de terceiros' },
  { code: '7.930', desc: 'Lançamento efetuado a título de devolução de bem recebido do exterior' },
  { code: '7.949', desc: 'Outras saídas de mercadorias não especificadas' },
];

// ---------- CFOPs Importação ----------
export const cfopsImportacao = [
  { code: '3.101', desc: 'Compra para industrialização' },
  { code: '3.102', desc: 'Compra para comercialização' },
  { code: '3.126', desc: 'Compra para utilização na prestação de serviço' },
  { code: '3.127', desc: 'Compra para industrialização sob o regime de Drawback' },
  { code: '3.201', desc: 'Devolução de venda de produção do estabelecimento' },
  { code: '3.211', desc: 'Devolução de venda de produção sob regime especial aduaneiro' },
  { code: '3.949', desc: 'Outra entrada de mercadoria ou prestação de serviço não especificada' },
];

// ---------- Incoterms 2020 ----------
export const incoterms = [
  { sigla: 'EXW', nome: 'Ex Works', tipo: 'Todos', desc: 'O vendedor disponibiliza a mercadoria em suas instalações. O comprador assume todos os custos e riscos do transporte.', compradorResp: 'Frete interno origem, despacho exportação, frete internacional, seguro, despacho importação, frete interno destino', vendedorResp: 'Apenas embalar a mercadoria', grupo: 'E' },
  { sigla: 'FCA', nome: 'Free Carrier', tipo: 'Todos', desc: 'O vendedor entrega a mercadoria ao transportador indicado pelo comprador, no local designado.', compradorResp: 'Frete internacional, seguro, despacho importação, frete interno destino', vendedorResp: 'Frete interno origem, despacho exportação', grupo: 'F' },
  { sigla: 'FAS', nome: 'Free Alongside Ship', tipo: 'Marítimo', desc: 'O vendedor entrega a mercadoria ao lado do navio no porto de embarque.', compradorResp: 'Embarque, frete internacional, seguro, despacho importação', vendedorResp: 'Frete interno origem, despacho exportação, entrega ao lado do navio', grupo: 'F' },
  { sigla: 'FOB', nome: 'Free On Board', tipo: 'Marítimo', desc: 'O vendedor entrega a mercadoria a bordo do navio. O risco transfere-se ao comprador quando a mercadoria está a bordo.', compradorResp: 'Frete internacional, seguro, despacho importação, frete interno destino', vendedorResp: 'Frete interno origem, despacho exportação, embarque', grupo: 'F' },
  { sigla: 'CFR', nome: 'Cost and Freight', tipo: 'Marítimo', desc: 'O vendedor paga o frete até o porto de destino, mas o risco transfere-se na entrega a bordo do navio na origem.', compradorResp: 'Seguro, despacho importação, frete interno destino', vendedorResp: 'Frete interno origem, despacho exportação, embarque, frete internacional', grupo: 'C' },
  { sigla: 'CIF', nome: 'Cost, Insurance and Freight', tipo: 'Marítimo', desc: 'Como CFR, mas o vendedor também contrata o seguro marítimo internacional (cobertura mínima).', compradorResp: 'Despacho importação, frete interno destino', vendedorResp: 'Frete interno origem, despacho exportação, embarque, frete internacional, seguro', grupo: 'C' },
  { sigla: 'CPT', nome: 'Carriage Paid To', tipo: 'Todos', desc: 'O vendedor paga o frete até o local de destino designado. O risco transfere-se ao entregar ao primeiro transportador.', compradorResp: 'Seguro, despacho importação, frete interno destino', vendedorResp: 'Frete interno origem, despacho exportação, frete internacional', grupo: 'C' },
  { sigla: 'CIP', nome: 'Carriage and Insurance Paid To', tipo: 'Todos', desc: 'Como CPT, mas o vendedor também contrata seguro (cobertura máxima ICC A).', compradorResp: 'Despacho importação, frete interno destino', vendedorResp: 'Frete interno origem, despacho exportação, frete internacional, seguro', grupo: 'C' },
  { sigla: 'DAP', nome: 'Delivered at Place', tipo: 'Todos', desc: 'O vendedor entrega a mercadoria no local de destino designado, pronta para descarregamento, não desembaraçada.', compradorResp: 'Despacho importação, descarregamento', vendedorResp: 'Frete interno origem, despacho exportação, frete internacional, seguro, entrega no destino', grupo: 'D' },
  { sigla: 'DPU', nome: 'Delivered at Place Unloaded', tipo: 'Todos', desc: 'O vendedor entrega e descarrega a mercadoria no local de destino designado. Único incoterm com obrigação de descarregamento.', compradorResp: 'Despacho importação', vendedorResp: 'Frete interno origem, despacho exportação, frete internacional, seguro, descarregamento', grupo: 'D' },
  { sigla: 'DDP', nome: 'Delivered Duty Paid', tipo: 'Todos', desc: 'O vendedor assume todos os custos e riscos, incluindo despacho na importação e pagamento de tributos no destino.', compradorResp: 'Nenhuma (apenas receber)', vendedorResp: 'Todos os custos: frete, seguro, despacho exportação e importação, tributos', grupo: 'D' },
];

// ---------- Vias de Transporte ----------
export const viasTransporte = [
  { code: '01', name: 'Marítima' },
  { code: '04', name: 'Aérea' },
  { code: '06', name: 'Rodoviária' },
  { code: '07', name: 'Ferroviária' },
  { code: '08', name: 'Lacustre' },
  { code: '09', name: 'Fluvial' },
  { code: '10', name: 'Cabotagem' },
  { code: '11', name: 'Meios Próprios' },
  { code: '12', name: 'Entrada/Saída Ficta' },
  { code: '13', name: 'Courier/Postal' },
  { code: '14', name: 'Dutos' },
];

// ---------- URFs (Unidades da Receita Federal) ----------
export const urfs = [
  { code: '0817600', name: 'Porto de Santos (Santos/SP)' },
  { code: '0717600', name: 'Porto de Paranaguá (Paranaguá/PR)' },
  { code: '0917800', name: 'Aeroporto de Guarulhos (Guarulhos/SP)' },
  { code: '1017700', name: 'Porto do Rio de Janeiro (Rio de Janeiro/RJ)' },
  { code: '0417600', name: 'Porto de Itajaí (Itajaí/SC)' },
  { code: '0217800', name: 'Porto de Rio Grande (Rio Grande/RS)' },
  { code: '1517700', name: 'Aeroporto do Galeão (Rio de Janeiro/RJ)' },
  { code: '0917900', name: 'Porto Seco de Barueri (Barueri/SP)' },
  { code: '0517800', name: 'Porto de Vitória (Vitória/ES)' },
  { code: '2617600', name: 'Porto de Suape (Ipojuca/PE)' },
  { code: '3017600', name: 'Porto de Salvador (Salvador/BA)' },
  { code: '2917700', name: 'Aeroporto de Confins (Confins/MG)' },
  { code: '0517600', name: 'Porto de Navegantes (Navegantes/SC)' },
  { code: '0817700', name: 'Aeroporto de Viracopos (Campinas/SP)' },
  { code: '0117600', name: 'Porto de Imbituba (Imbituba/SC)' },
];

// ---------- Formas de Exportação ----------
export const formasExportacao = [
  { code: '1', name: 'Exportação Definitiva' },
  { code: '2', name: 'Exportação Temporária' },
  { code: '3', name: 'Exportação sem cobertura cambial' },
  { code: '4', name: 'Reexportação' },
];

// ---------- Enquadramentos de Operação ----------
export const enquadramentos = [
  { code: '80000', desc: 'Exportação normal' },
  { code: '80100', desc: 'Exportação com Drawback - Isenção' },
  { code: '80200', desc: 'Exportação com Drawback - Suspensão' },
  { code: '81100', desc: 'Exportação em consignação' },
  { code: '89999', desc: 'Outras exportações' },
  { code: '90000', desc: 'Importação normal' },
  { code: '90100', desc: 'Importação com Drawback' },
  { code: '91000', desc: 'Importação por conta e ordem de terceiros' },
  { code: '91100', desc: 'Importação por encomenda' },
  { code: '99999', desc: 'Outras importações' },
];

// ---------- Tipos de Documento ----------
export const tiposDocumento = [
  { code: 'NF', name: 'Nota Fiscal Eletrônica (NF-e)' },
  { code: 'CI', name: 'Commercial Invoice (Fatura Comercial)' },
  { code: 'PL', name: 'Packing List (Romaneio)' },
  { code: 'BL', name: 'Bill of Lading (Conhecimento de Embarque)' },
  { code: 'AWB', name: 'Air Waybill (Conhecimento Aéreo)' },
  { code: 'CO', name: 'Certificado de Origem' },
  { code: 'CF', name: 'Certificado Fitossanitário' },
  { code: 'LI', name: 'Licença de Importação' },
  { code: 'LPCO', name: 'LPCO – Licenças, Permissões, Certificados' },
  { code: 'OUT', name: 'Outros' },
];

// ---------- Situações de DU-E ----------
export const situacoesDUE = [
  { code: 'EM_ELABORACAO', label: 'Em Elaboração', color: '#f59e0b' },
  { code: 'REGISTRADA', label: 'Registrada', color: '#3b82f6' },
  { code: 'DESEMBARACADA', label: 'Desembaraçada', color: '#10b981' },
  { code: 'AVERBADA', label: 'Averbada', color: '#059669' },
  { code: 'CANCELADA', label: 'Cancelada', color: '#ef4444' },
];

// ---------- Situações de DUIMP ----------
export const situacoesDUIMP = [
  { code: 'EM_ELABORACAO', label: 'Em Elaboração', color: '#f59e0b' },
  { code: 'REGISTRADA', label: 'Registrada', color: '#3b82f6' },
  { code: 'EM_ANALISE', label: 'Em Análise Fiscal', color: '#8b5cf6' },
  { code: 'DESEMBARACADA', label: 'Desembaraçada', color: '#10b981' },
  { code: 'ENTREGUE', label: 'Entregue ao Importador', color: '#059669' },
  { code: 'CANCELADA', label: 'Cancelada', color: '#ef4444' },
];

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
