function normalizeFilename(value) {
  return String(value || 'documento-logistico')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();
}

function money(value, currency = '') {
  const number = Number(value || 0);
  const formatted = number.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return currency ? `${currency} ${formatted}` : formatted;
}

function date(value) {
  if (!value) return '';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleDateString('pt-BR');
}

function logisticsDocumentTitle(type) {
  if (type === 'BL') return 'Bill of Lading';
  if (type === 'AWB') return 'Air Waybill';
  if (type === 'CRT') return 'Carta de Porte Internacional';
  if (type === 'CTE') return 'Conhecimento de Transporte Eletronico';
  if (type === 'CERT_TECNICO') return 'Certificado Tecnico';
  if (type === 'PACKING_LIST') return 'Packing List';
  return 'Commercial Invoice';
}

function baseDefinition(doc) {
  const title = logisticsDocumentTitle(doc?.type);
  const number = doc?.number || doc?.numero || doc?.plNumber || 'sem-numero';
  return {
    filename: `${normalizeFilename(title)}-${normalizeFilename(number)}.pdf`,
    title,
    subtitle: `Documento logistico gerado no Simulador COMEX - ${number}`,
    metadata: [
      { label: 'Numero', value: number },
      { label: 'Data', value: date(doc?.date) },
      { label: 'Tipo', value: doc?.type || 'INVOICE' },
    ],
    sections: [],
    tables: [],
    notes: [],
  };
}

export function buildLogisticsPdfDefinition(doc) {
  const definition = baseDefinition(doc || {});

  if (doc?.type === 'BL') {
    definition.sections.push(
      {
        title: 'Partes',
        rows: [
          { label: 'Shipper', value: doc.shipper },
          { label: 'Consignee', value: doc.consignee },
          { label: 'Notify party', value: doc.notifyParty },
        ],
      },
      {
        title: 'Transporte',
        rows: [
          { label: 'Armador', value: doc.armadorNome },
          { label: 'Porto de embarque', value: doc.portOfLoading },
          { label: 'Porto de descarga', value: doc.portOfDischarge },
          { label: 'Navio / viagem', value: [doc.vesselName, doc.voyageNo].filter(Boolean).join(' / ') },
          { label: 'Container / lacre', value: [doc.containerNo, doc.sealNo].filter(Boolean).join(' / ') },
          { label: 'Frete', value: doc.freightTerms },
        ],
      },
      {
        title: 'Mercadoria',
        rows: [
          { label: 'Descricao', value: doc.descGoods },
          { label: 'Peso bruto', value: doc.grossWeight ? `${doc.grossWeight} kg` : '' },
          { label: 'Cubagem', value: doc.measurement ? `${doc.measurement} m3` : '' },
        ],
      },
    );
    return definition;
  }

  if (doc?.type === 'AWB') {
    definition.sections.push(
      {
        title: 'Partes',
        rows: [
          { label: 'Shipper', value: doc.shipper },
          { label: 'Consignee', value: doc.consignee },
        ],
      },
      {
        title: 'Transporte aereo',
        rows: [
          { label: 'Companhia aerea', value: doc.airlineNome },
          { label: 'Aeroporto origem', value: doc.airportOrigin },
          { label: 'Aeroporto destino', value: doc.airportDest },
          { label: 'Voo / data', value: [doc.flightNo, date(doc.flightDate)].filter(Boolean).join(' / ') },
          { label: 'Volumes / peso bruto', value: `${doc.numPieces || 0} pcs / ${doc.grossWeight || 0} kg` },
          { label: 'Peso tarifavel', value: doc.chargeableWeight ? `${doc.chargeableWeight} kg` : '' },
        ],
      },
      {
        title: 'Mercadoria',
        rows: [{ label: 'Natureza e quantidade', value: doc.natureGoods }],
      },
    );
    return definition;
  }

  if (doc?.type === 'CRT') {
    definition.sections.push(
      {
        title: 'Transportadora',
        rows: [
          { label: 'Nome', value: doc.carrierName },
          { label: 'Registro', value: doc.carrierRegistry },
          { label: 'Veiculo', value: doc.vehiclePlate },
          { label: 'Motorista', value: [doc.driverName, doc.driverDocument].filter(Boolean).join(' - ') },
        ],
      },
      {
        title: 'Rota e partes',
        rows: [
          { label: 'Remetente', value: doc.shipper },
          { label: 'Destinatario', value: doc.consignee },
          { label: 'Carregamento', value: doc.placeOfLoading },
          { label: 'Entrega', value: doc.placeOfDelivery },
          { label: 'Aduana saida', value: doc.customsOfficeExit },
          { label: 'Aduana entrada', value: doc.customsOfficeEntry },
        ],
      },
      {
        title: 'Carga e frete',
        rows: [
          { label: 'Descricao', value: doc.description },
          { label: 'Volumes / peso bruto', value: `${doc.packages || 0} vol. / ${doc.grossWeight || 0} kg` },
          { label: 'Frete', value: money(doc.freightValue, doc.currency) },
          { label: 'Incoterm', value: doc.incoterm },
        ],
      },
    );
    return definition;
  }

  if (doc?.type === 'CTE') {
    definition.sections.push(
      {
        title: 'Identificacao',
        rows: [
          { label: 'Chave CT-e', value: doc.chave },
          { label: 'Emitente', value: doc.emitente },
          { label: 'Tomador', value: doc.tomador },
          { label: 'Documento anterior', value: doc.documentoAnterior },
        ],
      },
      {
        title: 'Transporte nacional',
        rows: [
          { label: 'Remetente', value: doc.remetente },
          { label: 'Destinatario', value: doc.destinatario },
          { label: 'Origem', value: doc.municipioOrigem },
          { label: 'Destino', value: doc.municipioDestino },
          { label: 'Modal / CFOP', value: [doc.modal, doc.cfop].filter(Boolean).join(' / ') },
          { label: 'Placa', value: doc.placaVeiculo },
        ],
      },
      {
        title: 'Valores e carga',
        rows: [
          { label: 'Volumes / peso bruto', value: `${doc.volumes || 0} vol. / ${doc.pesoBruto || 0} kg` },
          { label: 'Valor da carga', value: money(doc.valorCarga, 'R$') },
          { label: 'Valor da prestacao', value: money(doc.valorPrestacao, 'R$') },
          { label: 'Observacoes', value: doc.observacoes },
        ],
      },
    );
    return definition;
  }

  if (doc?.type === 'CERT_TECNICO') {
    definition.sections.push(
      {
        title: 'Certificacao',
        rows: [
          { label: 'Tipo', value: doc.tipo },
          { label: 'Status', value: doc.status },
          { label: 'Orgao', value: doc.orgao },
          { label: 'Entidade', value: doc.entidade },
          { label: 'Validade', value: date(doc.validade) },
          { label: 'Laudo', value: doc.laudoNumero },
        ],
      },
      {
        title: 'Produto',
        rows: [
          { label: 'Produto', value: doc.produto },
          { label: 'NCM', value: doc.ncm },
          { label: 'Lote', value: doc.lote },
          { label: 'Pais de destino', value: doc.paisDestino },
          { label: 'Requisito', value: doc.requisito },
          { label: 'Observacoes', value: doc.observacoes },
        ],
      },
    );
    return definition;
  }

  if (doc?.type === 'PACKING_LIST') {
    definition.sections.push({
      title: 'Partes e totais',
      rows: [
        { label: 'Exporter', value: doc.exporter },
        { label: 'Consignee', value: doc.consignee },
        { label: 'Referencia', value: doc.reference },
        { label: 'Volumes', value: doc.totalPackages },
        { label: 'Peso liquido', value: doc.totalNetWeight ? `${money(doc.totalNetWeight)} kg` : '' },
        { label: 'Peso bruto', value: doc.totalGrossWeight ? `${money(doc.totalGrossWeight)} kg` : '' },
        { label: 'Cubagem', value: doc.totalVolumeM3 ? `${Number(doc.totalVolumeM3).toFixed(3)} m3` : '' },
      ],
    });
    definition.tables.push({
      title: 'Volumes',
      columns: [
        { key: 'desc', label: 'Descricao', width: 22 },
        { key: 'quantity', label: 'Qtd', width: 8 },
        { key: 'packageType', label: 'Embalagem', width: 14 },
        { key: 'marks', label: 'Marcas', width: 14 },
        { key: 'grossWeight', label: 'Peso kg', width: 10 },
        { key: 'volumeM3', label: 'm3', width: 8 },
      ],
      rows: (doc.volumes || []).map(volume => ({
        ...volume,
        grossWeight: money(volume.grossWeight),
        volumeM3: Number(volume.volumeM3 || 0).toFixed(3),
      })),
    });
    return definition;
  }

  definition.sections.push({
    title: 'Fatura comercial',
    rows: [
      { label: 'Seller', value: doc?.seller },
      { label: 'Buyer', value: doc?.buyer },
      { label: 'Incoterm', value: doc?.incoterm },
      { label: 'Payment terms', value: doc?.paymentTerms },
      { label: 'Packing List', value: doc?.plNumber },
    ],
  });
  definition.tables.push({
    title: 'Itens',
    columns: [
      { key: 'desc', label: 'Descricao', width: 34 },
      { key: 'qty', label: 'Qtd', width: 8 },
      { key: 'unitPrice', label: 'Unit.', width: 12 },
      { key: 'total', label: 'Total', width: 12 },
    ],
    rows: (doc?.items || []).map(item => ({
      ...item,
      unitPrice: money(item.unitPrice),
      total: money(item.total),
    })),
  });
  definition.notes.push(`Total da fatura: ${money((doc?.items || []).reduce((sum, item) => sum + Number(item.total || 0), 0))}`);
  return definition;
}
