import React, { useEffect, useState } from 'react';
import {
  Ship, Plane, FileText, Plus, Eye, Truck,
  Anchor, Package, MapPin, Calendar, Hash, X, CheckCircle2, Download
} from 'lucide-react';
import {
  armadores, ciasAereas, transportadorasRodoviarias, tiposConteiner, portosInternacionais,
  gerarNumeroBL, gerarNumeroAWB, gerarNumeroInvoice, gerarNumeroPackingList,
  gerarNumeroConteiner, gerarNumeroSeal, gerarNumeroCRT, gerarNumeroCTe, gerarChaveCTe
} from '../data/logistica';
import { paises } from '../data/comexReferenceData';
import { empresasEstrangeiras } from '../data/empresas';
import { exportSimplePdf } from '../utils/pdfExport';
import { buildLogisticsPdfDefinition } from '../services/logisticsPdfService';

function mapOperationItemsToInvoiceItems(activeOperation) {
  const documentos = activeOperation?.documentos || {};
  const invoiceItems = documentos.invoice?.items;
  if (Array.isArray(invoiceItems) && invoiceItems.some(item => item?.desc || item?.descricao)) {
    return invoiceItems.map(item => ({
      desc: item.desc || item.descricao || '',
      qty: item.qty || item.quantidade || '',
      unitPrice: item.unitPrice || '',
      total: item.total || item.valorFOB || item.valorVMLE || '',
    }));
  }

  const sourceItems = documentos.due?.itens || documentos.duimp?.itens || [];
  if (!Array.isArray(sourceItems)) return [];

  return sourceItems.map(item => {
    const qty = Number(item.quantidade || item.qty || 0);
    const total = Number(item.valorFOB || item.valorVMLE || item.total || 0);
    const unitPrice = qty > 0 && total > 0 ? (total / qty).toFixed(2) : '';

    return {
      desc: item.descricao || item.desc || '',
      qty: item.quantidade || item.qty || '',
      unitPrice,
      total: total || '',
    };
  }).filter(item => item.desc || item.total);
}

function describeOperationGoods(activeOperation) {
  const documentos = activeOperation?.documentos || {};
  if (documentos.due?.descMerc) return documentos.due.descMerc;
  if (documentos.duimp?.descMerc) return documentos.duimp.descMerc;

  const items = mapOperationItemsToInvoiceItems(activeOperation);
  return items
    .filter(item => item.desc)
    .map(item => `${item.desc} - ${item.qty || 0} unidades`)
    .join('\n');
}

function uniqueDocuments(docs) {
  const seen = new Set();
  return docs.filter((doc, index) => {
    if (!doc) return false;
    const key = `${doc.type || 'DOC'}:${doc.number || doc.numero || doc.plNumber || doc.date || index}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function getOperationDocuments(activeOperation) {
  const documentos = activeOperation?.documentos || {};
  return uniqueDocuments([
    documentos.bl,
    documentos.awb,
    documentos.crt,
    documentos.cte,
    documentos.certificadoTecnico,
    documentos.invoice,
    documentos.packingList,
  ]);
}

function hasMeaningfulInvoiceItems(items) {
  return Array.isArray(items) && items.some(item => item.desc || item.total);
}

function createPackingVolume(item = {}) {
  return {
    desc: item.desc || item.descricao || '',
    quantity: item.qty || item.quantidade || '',
    packageType: item.packageType || 'Caixa',
    marks: item.marks || '',
    netWeight: item.netWeight || '',
    grossWeight: item.grossWeight || '',
    lengthCm: item.lengthCm || '',
    widthCm: item.widthCm || '',
    heightCm: item.heightCm || '',
  };
}

function toNumber(value) {
  const parsed = Number(String(value ?? '').replace(',', '.'));
  return Number.isFinite(parsed) ? parsed : 0;
}

function calculateVolumeM3(volume) {
  const length = toNumber(volume.lengthCm);
  const width = toNumber(volume.widthCm);
  const height = toNumber(volume.heightCm);
  if (!length || !width || !height) return 0;
  return (length * width * height) / 1000000;
}

function sumField(items, field) {
  return items.reduce((sum, item) => sum + toNumber(item[field]), 0);
}

function getLogisticsDocumentTitle(type) {
  if (type === 'BL') return 'Bill of Lading';
  if (type === 'AWB') return 'Air Waybill';
  if (type === 'CRT') return 'Carta de Porte Internacional';
  if (type === 'CTE') return 'Conhecimento de Transporte Eletrônico';
  if (type === 'CERT_TECNICO') return 'Certificado Técnico';
  if (type === 'PACKING_LIST') return 'Packing List';
  return 'Commercial Invoice';
}

function getLogisticsDocumentBadge(type) {
  if (type === 'BL') return 'gov-badge-info';
  if (type === 'AWB') return 'gov-badge-purple';
  if (type === 'CRT') return 'gov-badge-neutral';
  if (type === 'CTE') return 'gov-badge-info';
  if (type === 'CERT_TECNICO') return 'gov-badge-purple';
  if (type === 'PACKING_LIST') return 'gov-badge-warning';
  return 'gov-badge-success';
}

export default function LogisticaModule({
  activeEmpresa,
  activeEmpresaExterior,
  activeOperation,
  saveDocument,
  addOperationEvent,
}) {
  const [tab, setTab] = useState('bl');
  const [documents, setDocuments] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [viewDoc, setViewDoc] = useState(null);

  // BL Form
  const [blForm, setBlForm] = useState({
    armador: 'arm_01', shipper: '', consignee: '', notifyParty: '',
    portOfLoading: 'Santos', portOfDischarge: '', vesselName: '',
    voyageNo: '', containerType: '40DRY', containerNo: '',
    sealNo: '', descGoods: '', grossWeight: '', measurement: '',
    freightTerms: 'PREPAID', numOriginals: '3',
  });

  // AWB Form
  const [awbForm, setAwbForm] = useState({
    airline: 'air_01', shipper: '', consignee: '',
    airportOrigin: 'GRU - Guarulhos', airportDest: '',
    flightNo: '', flightDate: '', numPieces: '', grossWeight: '',
    chargeableWeight: '', natureGoods: '', declaredValue: '',
  });

  const [crtForm, setCrtForm] = useState({
    carrier: 'road_01',
    shipper: '',
    consignee: '',
    notifyParty: '',
    placeOfLoading: 'Sao Paulo - BR',
    placeOfDelivery: '',
    vehiclePlate: '',
    driverName: '',
    driverDocument: '',
    customsOfficeExit: '',
    customsOfficeEntry: '',
    description: '',
    packages: '',
    grossWeight: '',
    freightValue: '',
    currency: 'USD',
    incoterm: 'FCA',
  });

  const [cteForm, setCteForm] = useState({
    emitente: 'Transportadora Nacional Ltda.',
    tomador: '',
    remetente: '',
    destinatario: '',
    municipioOrigem: 'Santos - SP',
    municipioDestino: '',
    modal: 'RODOVIARIO',
    cfop: '5353',
    valorPrestacao: '',
    valorCarga: '',
    volumes: '',
    pesoBruto: '',
    placaVeiculo: '',
    documentoAnterior: '',
    observacoes: '',
  });

  const [certForm, setCertForm] = useState({
    tipo: 'FITOSSANITARIO',
    orgao: 'MAPA',
    entidade: 'Unidade Vigiagro / órgão anuente',
    produto: '',
    ncm: '',
    lote: '',
    paisDestino: '',
    validade: '',
    laudoNumero: '',
    requisito: 'Certificação para controle sanitário, fitossanitário ou conformidade técnica.',
    status: 'EMITIDO',
    observacoes: '',
  });

  // Invoice Form
  const [invForm, setInvForm] = useState({
    seller: '', buyer: '', invoiceDate: new Date().toISOString().slice(0, 10),
    incoterm: 'FOB', paymentTerms: '', items: [{ desc: '', qty: '', unitPrice: '', total: '' }],
  });

  const [packingForm, setPackingForm] = useState({
    exporter: '',
    consignee: '',
    date: new Date().toISOString().slice(0, 10),
    reference: '',
    volumes: [createPackingVolume()],
  });

  const addInvItem = () => {
    setInvForm(p => ({ ...p, items: [...p.items, { desc: '', qty: '', unitPrice: '', total: '' }] }));
  };

  const updateInvItem = (idx, field, val) => {
    setInvForm(p => {
      const items = [...p.items];
      items[idx] = { ...items[idx], [field]: val };
      if (field === 'qty' || field === 'unitPrice') {
        const qty = parseFloat(items[idx].qty) || 0;
        const up = parseFloat(items[idx].unitPrice) || 0;
        items[idx].total = (qty * up).toFixed(2);
      }
      return { ...p, items };
    });
  };

  const addPackingVolume = () => {
    setPackingForm(p => ({ ...p, volumes: [...p.volumes, createPackingVolume()] }));
  };

  const updatePackingVolume = (idx, field, value) => {
    setPackingForm(p => {
      const volumes = [...p.volumes];
      volumes[idx] = { ...volumes[idx], [field]: value };
      return { ...p, volumes };
    });
  };

  const removePackingVolume = (idx) => {
    setPackingForm(p => ({
      ...p,
      volumes: p.volumes.length > 1 ? p.volumes.filter((_, itemIndex) => itemIndex !== idx) : p.volumes,
    }));
  };

  const generateBL = () => {
    const arm = armadores.find(a => a.id === blForm.armador);
    const doc = {
      type: 'BL',
      number: gerarNumeroBL(arm?.scac || 'MAEU'),
      date: new Date().toISOString().slice(0, 10),
      ...blForm,
      armadorNome: arm?.nome,
      containerNo: blForm.containerNo || gerarNumeroConteiner(),
      sealNo: blForm.sealNo || gerarNumeroSeal(),
    };
    setDocuments(prev => [doc, ...prev]);
    saveDocument?.('bl', doc);
    addOperationEvent?.({
      tipo: 'LOGISTICA',
      descricao: `BL ${doc.number} gerado para a operação ${activeOperation?.id || 'atual'}.`,
    });
    setShowForm(false);
    setViewDoc(doc);
  };

  const generateAWB = () => {
    const air = ciasAereas.find(a => a.id === awbForm.airline);
    const doc = {
      type: 'AWB',
      number: gerarNumeroAWB(air?.prefix || '045'),
      date: new Date().toISOString().slice(0, 10),
      ...awbForm,
      airlineNome: air?.nome,
    };
    setDocuments(prev => [doc, ...prev]);
    saveDocument?.('awb', doc);
    addOperationEvent?.({
      tipo: 'LOGISTICA',
      descricao: `AWB ${doc.number} gerado para a operação ${activeOperation?.id || 'atual'}.`,
    });
    setShowForm(false);
    setViewDoc(doc);
  };

  const generateInvoice = () => {
    const num = gerarNumeroInvoice();
    const doc = {
      type: 'INVOICE',
      number: num,
      plNumber: gerarNumeroPackingList(),
      date: invForm.invoiceDate,
      ...invForm,
    };
    setDocuments(prev => [doc, ...prev]);
    saveDocument?.('invoice', doc);
    addOperationEvent?.({
      tipo: 'LOGISTICA',
      descricao: `Fatura comercial ${doc.number} emitida para a operação ${activeOperation?.id || 'atual'}.`,
    });
    setShowForm(false);
    setViewDoc(doc);
  };

  const generateCRT = () => {
    const carrier = transportadorasRodoviarias.find(item => item.id === crtForm.carrier);
    const doc = {
      type: 'CRT',
      number: gerarNumeroCRT(carrier?.pais || 'BR'),
      date: new Date().toISOString().slice(0, 10),
      ...crtForm,
      carrierName: carrier?.nome,
      carrierRegistry: carrier?.registro,
    };
    setDocuments(prev => [doc, ...prev]);
    saveDocument?.('crt', doc);
    addOperationEvent?.({
      tipo: 'LOGISTICA',
      descricao: `CRT ${doc.number} emitido para transporte rodoviário internacional da operação ${activeOperation?.id || 'atual'}.`,
    });
    setShowForm(false);
    setViewDoc(doc);
  };

  const generateCTE = () => {
    const number = gerarNumeroCTe();
    const doc = {
      type: 'CTE',
      number,
      chave: gerarChaveCTe(number),
      date: new Date().toISOString().slice(0, 10),
      ...cteForm,
      documentoAnterior: cteForm.documentoAnterior || activeOperation?.documentos?.bl?.number || activeOperation?.documentos?.awb?.number || activeOperation?.documentos?.crt?.number || '',
    };
    setDocuments(prev => [doc, ...prev]);
    saveDocument?.('cte', doc);
    addOperationEvent?.({
      tipo: 'LOGISTICA',
      descricao: `CT-e ${doc.number} emitido para transporte nacional da operação ${activeOperation?.id || 'atual'}.`,
    });
    setShowForm(false);
    setViewDoc(doc);
  };

  const generateCertificadoTecnico = () => {
    const sanitizedType = String(certForm.tipo || 'CERT').replace(/[^A-Z0-9]/gi, '').toUpperCase();
    const doc = {
      type: 'CERT_TECNICO',
      number: `${sanitizedType}-${Date.now().toString().slice(-6)}`,
      date: new Date().toISOString().slice(0, 10),
      ...certForm,
      produto: certForm.produto || operationGoodsDescription || 'Mercadoria da operação',
      paisDestino: certForm.paisDestino || activeOperation?.empresaExterior?.pais || '',
    };
    setDocuments(prev => [doc, ...prev]);
    saveDocument?.('certificadoTecnico', doc);
    addOperationEvent?.({
      tipo: 'LOGISTICA',
      descricao: `Certificado técnico ${doc.number} emitido para a operação ${activeOperation?.id || 'atual'}.`,
    });
    setShowForm(false);
    setViewDoc(doc);
  };

  const generatePackingList = () => {
    const volumes = packingForm.volumes
      .map(volume => ({
        ...volume,
        volumeM3: calculateVolumeM3(volume),
      }))
      .filter(volume => volume.desc || volume.quantity || volume.packageType || volume.grossWeight || volume.marks);

    const doc = {
      type: 'PACKING_LIST',
      number: gerarNumeroPackingList(),
      date: packingForm.date,
      exporter: packingForm.exporter || getShipperName(),
      consignee: packingForm.consignee || getConsigneeName(),
      reference: packingForm.reference || activeOperation?.id || '',
      volumes,
      totalPackages: sumField(volumes, 'quantity'),
      totalNetWeight: sumField(volumes, 'netWeight'),
      totalGrossWeight: sumField(volumes, 'grossWeight'),
      totalVolumeM3: volumes.reduce((sum, volume) => sum + calculateVolumeM3(volume), 0),
    };

    setDocuments(prev => [doc, ...prev]);
    saveDocument?.('packingList', doc);
    addOperationEvent?.({
      tipo: 'LOGISTICA',
      descricao: `Packing List ${doc.number} emitido com ${doc.totalPackages || volumes.length} volume(s) para a operação ${activeOperation?.id || 'atual'}.`,
    });
    setViewDoc(doc);
  };

  // Auto-fill from activeEmpresa
  const getShipperName = () => activeEmpresa?.razaoSocial || activeEmpresa?.nome || '';
  const getConsigneeName = () => {
    if (!activeEmpresaExterior) return '';
    const nome = activeEmpresaExterior.nome || '';
    const endereco = activeEmpresaExterior.endereco || '';
    return [nome, endereco].filter(Boolean).join('\n');
  };

  const operationGoodsDescription = describeOperationGoods(activeOperation);
  const operationInvoiceItems = mapOperationItemsToInvoiceItems(activeOperation);
  const allDocuments = uniqueDocuments([...getOperationDocuments(activeOperation), ...documents]);
  const handleExportPdf = (doc) => {
    exportSimplePdf(buildLogisticsPdfDefinition(doc));
  };
  const handlePrimaryDocumentAction = () => {
    if (tab === 'invoice') {
      generateInvoice();
      setTab('docs');
      return;
    }
    if (tab === 'packing') {
      generatePackingList();
      setTab('docs');
      return;
    }
    if (tab === 'docs') {
      setTab('bl');
    }
    setShowForm(true);
  };
  const primaryDocumentActionLabel = tab === 'invoice'
    ? 'Emitir Fatura Comercial'
    : tab === 'packing'
      ? 'Emitir Packing List'
      : 'Gerar Documento';

  useEffect(() => {
    if (!activeOperation) return;

    setBlForm(prev => ({
      ...prev,
      shipper: prev.shipper || getShipperName(),
      consignee: prev.consignee || getConsigneeName(),
      descGoods: prev.descGoods || operationGoodsDescription,
    }));
    setAwbForm(prev => ({
      ...prev,
      shipper: prev.shipper || getShipperName(),
      consignee: prev.consignee || getConsigneeName(),
      natureGoods: prev.natureGoods || operationGoodsDescription,
    }));
    setCrtForm(prev => ({
      ...prev,
      shipper: prev.shipper || getShipperName(),
      consignee: prev.consignee || getConsigneeName(),
      description: prev.description || operationGoodsDescription,
    }));
    setCteForm(prev => ({
      ...prev,
      tomador: prev.tomador || getShipperName(),
      remetente: prev.remetente || getShipperName(),
      destinatario: prev.destinatario || getConsigneeName(),
      documentoAnterior: prev.documentoAnterior || activeOperation.documentos?.bl?.number || activeOperation.documentos?.awb?.number || activeOperation.documentos?.crt?.number || '',
    }));
    setCertForm(prev => ({
      ...prev,
      produto: prev.produto || operationGoodsDescription,
      paisDestino: prev.paisDestino || activeOperation.empresaExterior?.pais || '',
      ncm: prev.ncm || activeOperation.documentos?.due?.ncm || activeOperation.documentos?.duimp?.ncm || '',
    }));
    setInvForm(prev => ({
      ...prev,
      seller: prev.seller || getShipperName(),
      buyer: prev.buyer || getConsigneeName(),
      items: hasMeaningfulInvoiceItems(prev.items) || operationInvoiceItems.length === 0
        ? prev.items
        : operationInvoiceItems,
    }));
    setPackingForm(prev => ({
      ...prev,
      exporter: prev.exporter || getShipperName(),
      consignee: prev.consignee || getConsigneeName(),
      reference: prev.reference || activeOperation.id,
      volumes: prev.volumes.some(volume => volume.desc || volume.quantity) || operationInvoiceItems.length === 0
        ? prev.volumes
        : operationInvoiceItems.map(createPackingVolume),
    }));
  }, [activeOperation, activeEmpresa, activeEmpresaExterior, operationGoodsDescription]);

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#071D41' }}>Logística Internacional</h2>
          <p style={{ fontSize: 13, color: '#888', marginTop: 4 }}>Documentos de transporte, fatura comercial e packing list</p>
          {activeOperation && (
            <div style={{ fontSize: 12, color: '#555', marginTop: 6 }}>
              Operação vinculada: <strong>{activeOperation.id}</strong>
            </div>
          )}
        </div>
        <button className="gov-btn gov-btn-primary" onClick={handlePrimaryDocumentAction}>
          <Plus size={16} /> {primaryDocumentActionLabel}
        </button>
      </div>

      <div className="gov-tabs" style={{ marginBottom: 16 }}>
        <button className={`gov-tab ${tab === 'bl' ? 'active' : ''}`} onClick={() => setTab('bl')}>
          <Ship size={16} /> Bill of Lading (BL)
        </button>
        <button className={`gov-tab ${tab === 'awb' ? 'active' : ''}`} onClick={() => setTab('awb')}>
          <Plane size={16} /> Air Waybill (AWB)
        </button>
        <button className={`gov-tab ${tab === 'crt' ? 'active' : ''}`} onClick={() => setTab('crt')}>
          <Truck size={16} /> CRT Rodoviário
        </button>
        <button className={`gov-tab ${tab === 'cte' ? 'active' : ''}`} onClick={() => setTab('cte')}>
          <FileText size={16} /> CT-e
        </button>
        <button className={`gov-tab ${tab === 'certificados' ? 'active' : ''}`} onClick={() => setTab('certificados')}>
          <FileText size={16} /> Certificados
        </button>
        <button className={`gov-tab ${tab === 'invoice' ? 'active' : ''}`} onClick={() => setTab('invoice')}>
          <FileText size={16} /> Fatura Comercial
        </button>
        <button className={`gov-tab ${tab === 'packing' ? 'active' : ''}`} onClick={() => setTab('packing')}>
          <Package size={16} /> Packing List
        </button>
        <button className={`gov-tab ${tab === 'docs' ? 'active' : ''}`} onClick={() => setTab('docs')}>
          <Package size={16} /> Documentos Gerados ({allDocuments.length})
        </button>
      </div>

      {/* INFO CARDS */}
      {(tab === 'bl' || tab === 'awb' || tab === 'crt' || tab === 'cte' || tab === 'certificados') && !showForm && (
        <div>
          {tab === 'bl' && (
            <div>
              <div className="gov-alert gov-alert-info" style={{ marginBottom: 16 }}>
                <span>O <strong>Bill of Lading (BL)</strong> é o documento mais importante do transporte marítimo. Ele é título de propriedade da mercadoria, evidência do contrato de transporte e recibo de embarque.</span>
              </div>
              <h3 style={{ fontSize: 15, fontWeight: 700, color: '#071D41', marginBottom: 12 }}>Armadores Disponíveis</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 10, marginBottom: 20 }}>
                {armadores.map(a => (
                  <div key={a.id} className="gov-card" style={{ padding: 12 }}>
                    <div style={{ fontWeight: 700, fontSize: 14, color: '#071D41' }}>{a.nome}</div>
                    <div style={{ fontSize: 12, color: '#888' }}>SCAC: {a.scac} | País: {a.pais}</div>
                  </div>
                ))}
              </div>
              <h3 style={{ fontSize: 15, fontWeight: 700, color: '#071D41', marginBottom: 12 }}>Tipos de Contêiner</h3>
              <div className="gov-card">
                <table className="gov-table">
                  <thead><tr><th>Código</th><th>Descrição</th><th>TEU</th><th>Capacidade (KG)</th><th>Volume (M³)</th></tr></thead>
                  <tbody>
                    {tiposConteiner.map(c => (
                      <tr key={c.code}>
                        <td style={{ fontWeight: 600, fontFamily: 'monospace' }}>{c.code}</td>
                        <td>{c.desc}</td>
                        <td>{c.teu}</td>
                        <td>{c.capacidadeKg.toLocaleString('pt-BR')}</td>
                        <td>{c.volumeM3 || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
          {tab === 'awb' && (
            <div>
              <div className="gov-alert gov-alert-info" style={{ marginBottom: 16 }}>
                <span>O <strong>Air Waybill (AWB)</strong> é o conhecimento de transporte aéreo. Diferente do BL, o AWB não é título de propriedade: é recibo e contrato de transporte.</span>
              </div>
              <h3 style={{ fontSize: 15, fontWeight: 700, color: '#071D41', marginBottom: 12 }}>Companhias Aéreas de Carga</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 10 }}>
                {ciasAereas.map(a => (
                  <div key={a.id} className="gov-card" style={{ padding: 12 }}>
                    <div style={{ fontWeight: 700, fontSize: 14, color: '#071D41' }}>{a.nome}</div>
                    <div style={{ fontSize: 12, color: '#888' }}>IATA: {a.iata} | Prefix: {a.prefix} | {a.pais}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {tab === 'crt' && (
            <div>
              <div className="gov-alert gov-alert-info" style={{ marginBottom: 16 }}>
                <Truck size={18} />
                <span>O <strong>CRT</strong> documenta o transporte rodoviário internacional, muito usado em rotas Mercosul e operações porta a porta.</span>
              </div>
              <h3 style={{ fontSize: 15, fontWeight: 700, color: '#071D41', marginBottom: 12 }}>Transportadoras rodoviárias</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 10 }}>
                {transportadorasRodoviarias.map(carrier => (
                  <div key={carrier.id} className="gov-card" style={{ padding: 12 }}>
                    <div style={{ fontWeight: 700, fontSize: 14, color: '#071D41' }}>{carrier.nome}</div>
                    <div style={{ fontSize: 12, color: '#888' }}>Registro: {carrier.registro} | País: {carrier.pais}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {tab === 'cte' && (
            <div className="gov-alert gov-alert-info">
              <FileText size={18} />
              <span>O <strong>CT-e</strong> registra a prestação de transporte nacional, útil para simular a retirada, entrega interna e vínculo com BL/AWB/CRT após a etapa internacional.</span>
            </div>
          )}
          {tab === 'certificados' && (
            <div className="gov-alert gov-alert-info">
              <FileText size={18} />
              <span>Emita certificados sanitários, fitossanitários, laudos técnicos ou conformidade INMETRO para completar o dossiê documental quando o produto exigir anuência.</span>
            </div>
          )}
          {tab === 'invoice' && (
            <div className="gov-alert gov-alert-info">
              <span>A <strong>Fatura Comercial (Commercial Invoice)</strong> descreve a transação comercial: vendedor, comprador, itens, valores e condições. O <strong>Packing List</strong> detalha volumes, pesos e dimensões da carga.</span>
            </div>
          )}
          <div style={{ textAlign: 'center', padding: 32 }}>
            <button className="gov-btn gov-btn-primary gov-btn-lg" onClick={() => setShowForm(true)}>
              <Plus size={16} /> Gerar {tab === 'bl' ? 'Bill of Lading' : tab === 'awb' ? 'Air Waybill' : tab === 'crt' ? 'CRT Rodoviário' : tab === 'cte' ? 'CT-e' : 'Certificado'}
            </button>
          </div>
        </div>
      )}

      
      {tab === 'invoice' && (
        <div className="gov-card fade-in" style={{ padding: 24, background: '#F8FAFB', border: '1px solid #ddd' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, borderBottom: '2px solid #071D41', paddingBottom: 12 }}>
            <div>
              <h2 style={{ fontSize: 20, fontWeight: 800, color: '#071D41' }}>Gerador de Fatura Comercial</h2>
              <p style={{ fontSize: 13, color: '#888', marginTop: 4 }}>Documento comercial internacional da operação</p>
            </div>
            <button className="gov-btn gov-btn-outline" onClick={() => {
                const randomEmpresa = empresasEstrangeiras[Math.floor(Math.random() * empresasEstrangeiras.length)];
                setInvForm(p => ({ ...p, buyer: randomEmpresa.nome + '\n' + randomEmpresa.endereco, incoterm: 'CIF', paymentTerms: 'Net 30 Days' }));
            }} style={{ borderColor: '#1351B4', color: '#1351B4' }}>
              Preencher exemplo
            </button>
          </div>
          <div style={{ background: 'white', padding: 20, borderRadius: 8, boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
            
                  <div className="section-title">Dados da Fatura Comercial</div>
                  <div className="gov-form-row cols-2">
                    <div className="gov-field">
                      <label className="gov-label gov-label-req">Seller (Vendedor)</label>
                      <textarea className="gov-input" rows={2} value={invForm.seller || getShipperName()}
                        onChange={e => setInvForm(p => ({ ...p, seller: e.target.value }))} />
                    </div>
                    <div className="gov-field">
                      <label className="gov-label gov-label-req">Buyer (Comprador)</label>
                      <textarea className="gov-input" rows={2} value={invForm.buyer || getConsigneeName()}
                        onChange={e => setInvForm(p => ({ ...p, buyer: e.target.value }))} />
                    </div>
                  </div>
                  <div className="gov-form-row cols-3">
                    <div className="gov-field">
                      <label className="gov-label">Data</label>
                      <input type="date" className="gov-input" value={invForm.invoiceDate}
                        onChange={e => setInvForm(p => ({ ...p, invoiceDate: e.target.value }))} />
                    </div>
                    <div className="gov-field">
                      <label className="gov-label">Incoterm</label>
                      <select className="gov-input" value={invForm.incoterm}
                        onChange={e => setInvForm(p => ({ ...p, incoterm: e.target.value }))}>
                        <option>EXW</option><option>FCA</option><option>FAS</option><option>FOB</option>
                        <option>CFR</option><option>CIF</option><option>CPT</option><option>CIP</option>
                        <option>DAP</option><option>DPU</option><option>DDP</option>
                      </select>
                    </div>
                    <div className="gov-field">
                      <label className="gov-label">Payment Terms</label>
                      <input className="gov-input" placeholder="Net 60 days" value={invForm.paymentTerms}
                        onChange={e => setInvForm(p => ({ ...p, paymentTerms: e.target.value }))} />
                    </div>
                  </div>
                  <div className="section-title" style={{ marginTop: 16 }}>Itens</div>
                  {invForm.items.map((item, idx) => (
                    <div key={idx} className="gov-form-row cols-4" style={{ marginBottom: 8 }}>
                      <div className="gov-field">
                        <input className="gov-input" placeholder="Descrição" value={item.desc}
                          onChange={e => updateInvItem(idx, 'desc', e.target.value)} />
                      </div>
                      <div className="gov-field">
                        <input type="number" className="gov-input" placeholder="Qtd" value={item.qty}
                          onChange={e => updateInvItem(idx, 'qty', e.target.value)} />
                      </div>
                      <div className="gov-field">
                        <input type="number" className="gov-input" placeholder="Preço unit." value={item.unitPrice}
                          onChange={e => updateInvItem(idx, 'unitPrice', e.target.value)} />
                      </div>
                      <div className="gov-field">
                        <input className="gov-input" readOnly value={item.total || '0.00'} style={{ fontWeight: 700, background: '#F8FAFB' }} />
                      </div>
                    </div>
                  ))}
                  <button className="gov-btn gov-btn-sm gov-btn-outline" onClick={addInvItem}>
                    <Plus size={14} /> Adicionar Item
                  </button>
          </div>
          <div style={{ marginTop: 20, textAlign: 'right' }}>
            <button className="gov-btn gov-btn-success gov-btn-lg" onClick={() => { generateInvoice(); setTab('docs'); }}>
              <CheckCircle2 size={16} /> Emitir Fatura Comercial
            </button>
          </div>
        </div>
      )}
      
      {tab === 'packing' && (
        <div className="gov-card fade-in" style={{ padding: 24, background: '#F8FAFB', border: '1px solid #ddd' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, borderBottom: '2px solid #071D41', paddingBottom: 12 }}>
            <div>
              <h2 style={{ fontSize: 20, fontWeight: 800, color: '#071D41' }}>Gerador de Packing List</h2>
              <p style={{ fontSize: 13, color: '#888', marginTop: 4 }}>Romaneio de carga por volume, peso, dimensões e embalagem</p>
            </div>
            <button className="gov-btn gov-btn-outline" onClick={() => {
                const randomEmpresa = empresasEstrangeiras[Math.floor(Math.random() * empresasEstrangeiras.length)];
                setPackingForm(p => ({ ...p, consignee: randomEmpresa.nome + '\n' + randomEmpresa.endereco }));
            }} style={{ borderColor: '#1351B4', color: '#1351B4' }}>
              Preencher exemplo
            </button>
          </div>
          <div style={{ background: 'white', padding: 20, borderRadius: 8, boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
            <div className="gov-alert gov-alert-warning" style={{ marginBottom: 16 }}>
              <Package size={18} />
              <span>O <strong>Packing List (Romaneio)</strong> descreve cada volume embarcado, com embalagem, marcas, pesos e dimensões conferíveis.</span>
            </div>
            <div className="section-title">Dados básicos do romaneio</div>
            <div className="gov-form-row cols-2">
              <div className="gov-field">
                <label className="gov-label gov-label-req">Exporter (Exportador)</label>
                <textarea className="gov-input" rows={2} value={packingForm.exporter || getShipperName()} onChange={e => setPackingForm(p => ({ ...p, exporter: e.target.value }))} />
              </div>
              <div className="gov-field">
                <label className="gov-label gov-label-req">Consignee (Consignatário)</label>
                <textarea className="gov-input" rows={2} value={packingForm.consignee || getConsigneeName()} onChange={e => setPackingForm(p => ({ ...p, consignee: e.target.value }))} />
              </div>
            </div>
            <div className="gov-form-row cols-3">
              <div className="gov-field">
                <label className="gov-label">Data</label>
                <input type="date" className="gov-input" value={packingForm.date} onChange={e => setPackingForm(p => ({ ...p, date: e.target.value }))} />
              </div>
              <div className="gov-field">
                <label className="gov-label">Referência</label>
                <input className="gov-input" value={packingForm.reference} onChange={e => setPackingForm(p => ({ ...p, reference: e.target.value }))} />
              </div>
              <div className="gov-field">
                <label className="gov-label">Totais calculados</label>
                <input className="gov-input" readOnly value={`${sumField(packingForm.volumes, 'quantity')} vol. / ${sumField(packingForm.volumes, 'grossWeight').toFixed(2)} kg bruto`} />
              </div>
            </div>
            <div className="section-title" style={{ marginTop: 16 }}>Detalhamento dos volumes</div>
            {packingForm.volumes.map((volume, idx) => (
              <div key={idx} className="gov-card" style={{ padding: 14, marginBottom: 10, background: '#FBFCFD' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center', marginBottom: 10 }}>
                  <strong style={{ color: '#071D41' }}>Volume {idx + 1}</strong>
                  <button className="gov-btn gov-btn-sm gov-btn-outline" type="button" onClick={() => removePackingVolume(idx)} disabled={packingForm.volumes.length === 1}>
                    <X size={14} /> Remover
                  </button>
                </div>
                <div className="gov-form-row cols-4" style={{ marginBottom: 8 }}>
                  <div className="gov-field">
                    <label className="gov-label">Descrição</label>
                    <input className="gov-input" placeholder="Mercadoria / SKU" value={volume.desc} onChange={e => updatePackingVolume(idx, 'desc', e.target.value)} />
                  </div>
                  <div className="gov-field">
                    <label className="gov-label">Qtd. volumes</label>
                    <input type="number" className="gov-input" value={volume.quantity} onChange={e => updatePackingVolume(idx, 'quantity', e.target.value)} />
                  </div>
                  <div className="gov-field">
                    <label className="gov-label">Embalagem</label>
                    <input className="gov-input" placeholder="Caixa, pallet, crate" value={volume.packageType} onChange={e => updatePackingVolume(idx, 'packageType', e.target.value)} />
                  </div>
                  <div className="gov-field">
                    <label className="gov-label">Marcas e números</label>
                    <input className="gov-input" placeholder="Ex: CX 01-04 / PO 123" value={volume.marks} onChange={e => updatePackingVolume(idx, 'marks', e.target.value)} />
                  </div>
                </div>
                <div className="gov-form-row cols-4">
                  <div className="gov-field">
                    <label className="gov-label">Peso líquido kg</label>
                    <input type="number" className="gov-input" value={volume.netWeight} onChange={e => updatePackingVolume(idx, 'netWeight', e.target.value)} />
                  </div>
                  <div className="gov-field">
                    <label className="gov-label">Peso bruto kg</label>
                    <input type="number" className="gov-input" value={volume.grossWeight} onChange={e => updatePackingVolume(idx, 'grossWeight', e.target.value)} />
                  </div>
                  <div className="gov-field">
                    <label className="gov-label">Dimensões cm</label>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
                      <input type="number" className="gov-input" placeholder="C" value={volume.lengthCm} onChange={e => updatePackingVolume(idx, 'lengthCm', e.target.value)} />
                      <input type="number" className="gov-input" placeholder="L" value={volume.widthCm} onChange={e => updatePackingVolume(idx, 'widthCm', e.target.value)} />
                      <input type="number" className="gov-input" placeholder="A" value={volume.heightCm} onChange={e => updatePackingVolume(idx, 'heightCm', e.target.value)} />
                    </div>
                  </div>
                  <div className="gov-field">
                    <label className="gov-label">Volume m³</label>
                    <input className="gov-input" readOnly value={calculateVolumeM3(volume).toFixed(3)} />
                  </div>
                </div>
              </div>
            ))}
            <button className="gov-btn gov-btn-sm gov-btn-outline" onClick={addPackingVolume}>
              <Plus size={14} /> Adicionar Volume
            </button>
          </div>
          <div style={{ marginTop: 20, textAlign: 'right' }}>
            <button className="gov-btn gov-btn-success gov-btn-lg" onClick={() => { generatePackingList(); setTab('docs'); }}>
              <CheckCircle2 size={16} /> Emitir Packing List
            </button>
          </div>
        </div>
      )}

      {/* DOCUMENTS LIST */}
      {tab === 'docs' && (
        <div className="gov-card">
          {allDocuments.length === 0 ? (
            <div style={{ padding: 40, textAlign: 'center', color: '#888' }}>
              <Package size={40} style={{ opacity: 0.3, marginBottom: 8 }} /><br />
              Nenhum documento gerado ainda. Use as abas acima para gerar BL, AWB, CRT, CT-e, certificados, fatura ou packing list.
            </div>
          ) : (
            <table className="gov-table">
              <thead><tr><th>Tipo</th><th>Número</th><th>Data</th><th>Emissor/Parte</th><th>Destino/Referência</th><th>Ações</th></tr></thead>
              <tbody>
                {allDocuments.map((d, i) => (
                  <tr key={i}>
                    <td><span className={`gov-badge ${getLogisticsDocumentBadge(d.type)}`}>{d.type}</span></td>
                    <td style={{ fontFamily: 'monospace', fontWeight: 600 }}>{d.number}</td>
                    <td>{new Date(d.date).toLocaleDateString('pt-BR')}</td>
                    <td>{d.shipper || d.seller || d.exporter || d.orgao || d.entidade || '—'}</td>
                    <td>{d.portOfDischarge || d.airportDest || d.buyer || d.consignee || d.paisDestino || d.produto || '—'}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <button className="gov-btn gov-btn-sm gov-btn-outline" title="Visualizar documento" aria-label="Visualizar documento" onClick={() => setViewDoc(d)}>
                          <Eye size={14} />
                        </button>
                        <button className="gov-btn gov-btn-sm gov-btn-outline" title="Exportar PDF" aria-label="Exportar PDF" onClick={() => handleExportPdf(d)}>
                          <Download size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* FORM MODALS */}
      {showForm && (
        <div className="gov-modal-overlay" onClick={() => setShowForm(false)}>
          <div className="gov-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 700 }}>
            <div className="gov-modal-header">
              <h3>Gerar {tab === 'bl' ? 'Bill of Lading (BL)' : tab === 'awb' ? 'Air Waybill (AWB)' : tab === 'crt' ? 'CRT Rodoviário' : tab === 'cte' ? 'CT-e' : 'Certificado Técnico'}</h3>
              <button className="gov-modal-close" onClick={() => setShowForm(false)}>✕</button>
            </div>
            <div className="gov-modal-body" style={{ maxHeight: 500, overflowY: 'auto' }}>
              {tab === 'bl' && (
                <>
                  <div className="section-title">Dados do Transporte</div>
                  <div className="gov-form-row cols-2">
                    <div className="gov-field">
                      <label className="gov-label gov-label-req">Armador</label>
                      <select className="gov-input" value={blForm.armador} onChange={e => setBlForm(p => ({ ...p, armador: e.target.value }))}>
                        {armadores.map(a => <option key={a.id} value={a.id}>{a.nome} ({a.scac})</option>)}
                      </select>
                    </div>
                    <div className="gov-field">
                      <label className="gov-label">Nome do Navio</label>
                      <input className="gov-input" placeholder="Ex: MSC FANTASIA" value={blForm.vesselName}
                        onChange={e => setBlForm(p => ({ ...p, vesselName: e.target.value }))} />
                    </div>
                  </div>
                  <div className="section-title" style={{ marginTop: 16 }}>Partes Envolvidas</div>
                  <div className="gov-field">
                    <label className="gov-label gov-label-req">Shipper (Embarcador/Exportador)</label>
                    <textarea className="gov-input" rows={2} value={blForm.shipper || getShipperName()}
                      onChange={e => setBlForm(p => ({ ...p, shipper: e.target.value }))} placeholder="Nome, endereço completo" />
                  </div>
                  <div className="gov-field">
                    <label className="gov-label gov-label-req">Consignee (Consignatário)</label>
                    <textarea className="gov-input" rows={2} value={blForm.consignee}
                      onFocus={() => {
                        if (!blForm.consignee && getConsigneeName()) {
                          setBlForm(p => ({ ...p, consignee: getConsigneeName() }));
                        }
                      }}
                      onChange={e => setBlForm(p => ({ ...p, consignee: e.target.value }))} placeholder="Nome, endereço completo do destinatário" />
                  </div>
                  <div className="gov-field">
                    <label className="gov-label">Notify Party</label>
                    <textarea className="gov-input" rows={2} value={blForm.notifyParty}
                      onChange={e => setBlForm(p => ({ ...p, notifyParty: e.target.value }))} placeholder="Parte a ser notificada na chegada" />
                  </div>
                  <div className="section-title" style={{ marginTop: 16 }}>Portos e Carga</div>
                  <div className="gov-form-row cols-2">
                    <div className="gov-field">
                      <label className="gov-label gov-label-req">Port of Loading</label>
                      <input className="gov-input" value={blForm.portOfLoading}
                        onChange={e => setBlForm(p => ({ ...p, portOfLoading: e.target.value }))} />
                    </div>
                    <div className="gov-field">
                      <label className="gov-label gov-label-req">Port of Discharge</label>
                      <select className="gov-input" value={blForm.portOfDischarge}
                        onChange={e => setBlForm(p => ({ ...p, portOfDischarge: e.target.value }))}>
                        <option value="">Selecione...</option>
                        {portosInternacionais.filter(p => p.tipo === 'Marítimo').map(p => (
                          <option key={p.code} value={p.nome + ' (' + p.pais + ')'}>{p.nome} ({p.pais})</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="gov-form-row cols-3">
                    <div className="gov-field">
                      <label className="gov-label">Tipo Contêiner</label>
                      <select className="gov-input" value={blForm.containerType} onChange={e => setBlForm(p => ({ ...p, containerType: e.target.value }))}>
                        {tiposConteiner.map(c => <option key={c.code} value={c.code}>{c.desc}</option>)}
                      </select>
                    </div>
                    <div className="gov-field">
                      <label className="gov-label">Peso Bruto (KG)</label>
                      <input type="number" className="gov-input" value={blForm.grossWeight}
                        onChange={e => setBlForm(p => ({ ...p, grossWeight: e.target.value }))} />
                    </div>
                    <div className="gov-field">
                      <label className="gov-label">Freight Terms</label>
                      <select className="gov-input" value={blForm.freightTerms} onChange={e => setBlForm(p => ({ ...p, freightTerms: e.target.value }))}>
                        <option value="PREPAID">Prepaid (Pré-pago)</option>
                        <option value="COLLECT">Collect (A cobrar)</option>
                      </select>
                    </div>
                  </div>
                  <div className="gov-field">
                    <label className="gov-label gov-label-req">Description of Goods</label>
                    <textarea className="gov-input" rows={3} value={blForm.descGoods}
                      onChange={e => setBlForm(p => ({ ...p, descGoods: e.target.value }))}
                      placeholder="Descrição detalhada da mercadoria, NCM, quantidade de volumes..." />
                  </div>
                </>
              )}

              {tab === 'awb' && (
                <>
                  <div className="section-title">Dados do Transporte Aéreo</div>
                  <div className="gov-form-row cols-2">
                    <div className="gov-field">
                      <label className="gov-label gov-label-req">Companhia Aérea</label>
                      <select className="gov-input" value={awbForm.airline} onChange={e => setAwbForm(p => ({ ...p, airline: e.target.value }))}>
                        {ciasAereas.map(a => <option key={a.id} value={a.id}>{a.nome} ({a.iata})</option>)}
                      </select>
                    </div>
                    <div className="gov-field">
                      <label className="gov-label">Nº Voo / Data</label>
                      <input className="gov-input" placeholder="LA8170 / 15-APR"
                        value={awbForm.flightNo} onChange={e => setAwbForm(p => ({ ...p, flightNo: e.target.value }))} />
                    </div>
                  </div>
                  <div className="gov-field">
                    <label className="gov-label gov-label-req">Shipper (Embarcador)</label>
                    <textarea className="gov-input" rows={2} value={awbForm.shipper || getShipperName()}
                      onChange={e => setAwbForm(p => ({ ...p, shipper: e.target.value }))} />
                  </div>
                  <div className="gov-field">
                    <label className="gov-label gov-label-req">Consignee (Consignatário)</label>
                    <textarea className="gov-input" rows={2} value={awbForm.consignee || getConsigneeName()}
                      onChange={e => setAwbForm(p => ({ ...p, consignee: e.target.value }))} />
                  </div>
                  <div className="gov-form-row cols-2">
                    <div className="gov-field">
                      <label className="gov-label gov-label-req">Airport of Origin</label>
                      <input className="gov-input" value={awbForm.airportOrigin}
                        onChange={e => setAwbForm(p => ({ ...p, airportOrigin: e.target.value }))} />
                    </div>
                    <div className="gov-field">
                      <label className="gov-label gov-label-req">Airport of Destination</label>
                      <select className="gov-input" value={awbForm.airportDest}
                        onChange={e => setAwbForm(p => ({ ...p, airportDest: e.target.value }))}>
                        <option value="">Selecione...</option>
                        {portosInternacionais.filter(p => p.tipo === 'Aéreo').map(p => (
                          <option key={p.code} value={p.nome + ' (' + p.pais + ')'}>{p.nome} ({p.pais})</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="gov-form-row cols-3">
                    <div className="gov-field">
                      <label className="gov-label gov-label-req">Nº Volumes</label>
                      <input type="number" className="gov-input" value={awbForm.numPieces}
                        onChange={e => setAwbForm(p => ({ ...p, numPieces: e.target.value }))} />
                    </div>
                    <div className="gov-field">
                      <label className="gov-label gov-label-req">Gross Weight (KG)</label>
                      <input type="number" className="gov-input" value={awbForm.grossWeight}
                        onChange={e => setAwbForm(p => ({ ...p, grossWeight: e.target.value }))} />
                    </div>
                    <div className="gov-field">
                      <label className="gov-label">Chargeable Weight</label>
                      <input type="number" className="gov-input" value={awbForm.chargeableWeight}
                        onChange={e => setAwbForm(p => ({ ...p, chargeableWeight: e.target.value }))} />
                    </div>
                  </div>
                  <div className="gov-field">
                    <label className="gov-label gov-label-req">Nature & Quantity of Goods</label>
                    <textarea className="gov-input" rows={3} value={awbForm.natureGoods}
                      onChange={e => setAwbForm(p => ({ ...p, natureGoods: e.target.value }))}
                      placeholder="Descrição da carga, volumes, NCM..." />
                  </div>
                </>
              )}

              {tab === 'crt' && (
                <>
                  <div className="section-title">Dados do transporte rodoviário</div>
                  <div className="gov-form-row cols-2">
                    <div className="gov-field">
                      <label className="gov-label gov-label-req">Transportadora</label>
                      <select className="gov-input" value={crtForm.carrier} onChange={e => setCrtForm(p => ({ ...p, carrier: e.target.value }))}>
                        {transportadorasRodoviarias.map(carrier => (
                          <option key={carrier.id} value={carrier.id}>{carrier.nome} ({carrier.registro})</option>
                        ))}
                      </select>
                    </div>
                    <div className="gov-field">
                      <label className="gov-label">Placa do veículo</label>
                      <input className="gov-input" placeholder="ABC1D23" value={crtForm.vehiclePlate}
                        onChange={e => setCrtForm(p => ({ ...p, vehiclePlate: e.target.value }))} />
                    </div>
                  </div>
                  <div className="gov-form-row cols-2">
                    <div className="gov-field">
                      <label className="gov-label gov-label-req">Remetente / Exportador</label>
                      <textarea className="gov-input" rows={2} value={crtForm.shipper || getShipperName()}
                        onChange={e => setCrtForm(p => ({ ...p, shipper: e.target.value }))} />
                    </div>
                    <div className="gov-field">
                      <label className="gov-label gov-label-req">Destinatário / Importador</label>
                      <textarea className="gov-input" rows={2} value={crtForm.consignee || getConsigneeName()}
                        onChange={e => setCrtForm(p => ({ ...p, consignee: e.target.value }))} />
                    </div>
                  </div>
                  <div className="gov-field">
                    <label className="gov-label">Notify Party</label>
                    <textarea className="gov-input" rows={2} value={crtForm.notifyParty}
                      onChange={e => setCrtForm(p => ({ ...p, notifyParty: e.target.value }))} />
                  </div>
                  <div className="gov-form-row cols-2">
                    <div className="gov-field">
                      <label className="gov-label gov-label-req">Local de carregamento</label>
                      <input className="gov-input" value={crtForm.placeOfLoading}
                        onChange={e => setCrtForm(p => ({ ...p, placeOfLoading: e.target.value }))} />
                    </div>
                    <div className="gov-field">
                      <label className="gov-label gov-label-req">Local de entrega</label>
                      <input className="gov-input" placeholder="Buenos Aires - AR" value={crtForm.placeOfDelivery}
                        onChange={e => setCrtForm(p => ({ ...p, placeOfDelivery: e.target.value }))} />
                    </div>
                  </div>
                  <div className="gov-form-row cols-2">
                    <div className="gov-field">
                      <label className="gov-label">Aduana de saída</label>
                      <input className="gov-input" placeholder="Foz do Iguaçu - BR" value={crtForm.customsOfficeExit}
                        onChange={e => setCrtForm(p => ({ ...p, customsOfficeExit: e.target.value }))} />
                    </div>
                    <div className="gov-field">
                      <label className="gov-label">Aduana de entrada</label>
                      <input className="gov-input" placeholder="Puerto Iguazú - AR" value={crtForm.customsOfficeEntry}
                        onChange={e => setCrtForm(p => ({ ...p, customsOfficeEntry: e.target.value }))} />
                    </div>
                  </div>
                  <div className="gov-form-row cols-2">
                    <div className="gov-field">
                      <label className="gov-label">Motorista</label>
                      <input className="gov-input" value={crtForm.driverName}
                        onChange={e => setCrtForm(p => ({ ...p, driverName: e.target.value }))} />
                    </div>
                    <div className="gov-field">
                      <label className="gov-label">Documento do motorista</label>
                      <input className="gov-input" value={crtForm.driverDocument}
                        onChange={e => setCrtForm(p => ({ ...p, driverDocument: e.target.value }))} />
                    </div>
                  </div>
                  <div className="gov-form-row cols-4">
                    <div className="gov-field">
                      <label className="gov-label gov-label-req">Volumes</label>
                      <input type="number" className="gov-input" value={crtForm.packages}
                        onChange={e => setCrtForm(p => ({ ...p, packages: e.target.value }))} />
                    </div>
                    <div className="gov-field">
                      <label className="gov-label gov-label-req">Peso bruto kg</label>
                      <input type="number" className="gov-input" value={crtForm.grossWeight}
                        onChange={e => setCrtForm(p => ({ ...p, grossWeight: e.target.value }))} />
                    </div>
                    <div className="gov-field">
                      <label className="gov-label">Frete</label>
                      <input type="number" className="gov-input" value={crtForm.freightValue}
                        onChange={e => setCrtForm(p => ({ ...p, freightValue: e.target.value }))} />
                    </div>
                    <div className="gov-field">
                      <label className="gov-label">Moeda</label>
                      <select className="gov-input" value={crtForm.currency}
                        onChange={e => setCrtForm(p => ({ ...p, currency: e.target.value }))}>
                        <option>USD</option>
                        <option>BRL</option>
                        <option>EUR</option>
                        <option>ARS</option>
                        <option>PYG</option>
                        <option>UYU</option>
                      </select>
                    </div>
                  </div>
                  <div className="gov-field">
                    <label className="gov-label gov-label-req">Descrição da mercadoria</label>
                    <textarea className="gov-input" rows={3} value={crtForm.description}
                      onChange={e => setCrtForm(p => ({ ...p, description: e.target.value }))}
                      placeholder="Descrição, NCM, volumes, marcas e observações de transporte..." />
                  </div>
                </>
              )}

              {tab === 'cte' && (
                <>
                  <div className="section-title">Dados fiscais do transporte</div>
                  <div className="gov-form-row cols-2">
                    <div className="gov-field">
                      <label className="gov-label gov-label-req">Emitente transportador</label>
                      <input className="gov-input" value={cteForm.emitente}
                        onChange={e => setCteForm(p => ({ ...p, emitente: e.target.value }))} />
                    </div>
                    <div className="gov-field">
                      <label className="gov-label gov-label-req">Tomador do serviço</label>
                      <input className="gov-input" value={cteForm.tomador || getShipperName()}
                        onChange={e => setCteForm(p => ({ ...p, tomador: e.target.value }))} />
                    </div>
                  </div>
                  <div className="gov-form-row cols-2">
                    <div className="gov-field">
                      <label className="gov-label gov-label-req">Remetente</label>
                      <textarea className="gov-input" rows={2} value={cteForm.remetente || getShipperName()}
                        onChange={e => setCteForm(p => ({ ...p, remetente: e.target.value }))} />
                    </div>
                    <div className="gov-field">
                      <label className="gov-label gov-label-req">Destinatário</label>
                      <textarea className="gov-input" rows={2} value={cteForm.destinatario || getConsigneeName()}
                        onChange={e => setCteForm(p => ({ ...p, destinatario: e.target.value }))} />
                    </div>
                  </div>
                  <div className="gov-form-row cols-3">
                    <div className="gov-field">
                      <label className="gov-label gov-label-req">Origem</label>
                      <input className="gov-input" value={cteForm.municipioOrigem}
                        onChange={e => setCteForm(p => ({ ...p, municipioOrigem: e.target.value }))} />
                    </div>
                    <div className="gov-field">
                      <label className="gov-label gov-label-req">Destino</label>
                      <input className="gov-input" placeholder="Campinas - SP" value={cteForm.municipioDestino}
                        onChange={e => setCteForm(p => ({ ...p, municipioDestino: e.target.value }))} />
                    </div>
                    <div className="gov-field">
                      <label className="gov-label">Modal</label>
                      <select className="gov-input" value={cteForm.modal}
                        onChange={e => setCteForm(p => ({ ...p, modal: e.target.value }))}>
                        <option value="RODOVIARIO">Rodoviário</option>
                        <option value="AEREO">Aéreo</option>
                        <option value="AQUAVIARIO">Aquaviário</option>
                        <option value="FERROVIARIO">Ferroviário</option>
                        <option value="MULTIMODAL">Multimodal</option>
                      </select>
                    </div>
                  </div>
                  <div className="gov-form-row cols-4">
                    <div className="gov-field">
                      <label className="gov-label">CFOP</label>
                      <input className="gov-input" value={cteForm.cfop}
                        onChange={e => setCteForm(p => ({ ...p, cfop: e.target.value }))} />
                    </div>
                    <div className="gov-field">
                      <label className="gov-label gov-label-req">Valor da prestação</label>
                      <input type="number" className="gov-input" value={cteForm.valorPrestacao}
                        onChange={e => setCteForm(p => ({ ...p, valorPrestacao: e.target.value }))} />
                    </div>
                    <div className="gov-field">
                      <label className="gov-label">Valor da carga</label>
                      <input type="number" className="gov-input" value={cteForm.valorCarga}
                        onChange={e => setCteForm(p => ({ ...p, valorCarga: e.target.value }))} />
                    </div>
                    <div className="gov-field">
                      <label className="gov-label">Placa</label>
                      <input className="gov-input" value={cteForm.placaVeiculo}
                        onChange={e => setCteForm(p => ({ ...p, placaVeiculo: e.target.value }))} />
                    </div>
                  </div>
                  <div className="gov-form-row cols-3">
                    <div className="gov-field">
                      <label className="gov-label gov-label-req">Volumes</label>
                      <input type="number" className="gov-input" value={cteForm.volumes}
                        onChange={e => setCteForm(p => ({ ...p, volumes: e.target.value }))} />
                    </div>
                    <div className="gov-field">
                      <label className="gov-label gov-label-req">Peso bruto kg</label>
                      <input type="number" className="gov-input" value={cteForm.pesoBruto}
                        onChange={e => setCteForm(p => ({ ...p, pesoBruto: e.target.value }))} />
                    </div>
                    <div className="gov-field">
                      <label className="gov-label">Doc. internacional vinculado</label>
                      <input className="gov-input" value={cteForm.documentoAnterior}
                        onChange={e => setCteForm(p => ({ ...p, documentoAnterior: e.target.value }))} />
                    </div>
                  </div>
                  <div className="gov-field">
                    <label className="gov-label">Observações operacionais</label>
                    <textarea className="gov-input" rows={3} value={cteForm.observacoes}
                      onChange={e => setCteForm(p => ({ ...p, observacoes: e.target.value }))}
                      placeholder="Ex: retirada pós-desembaraço, entrega ao armazém, referência da NF-e ou do conhecimento internacional..." />
                  </div>
                </>
              )}

              {tab === 'certificados' && (
                <>
                  <div className="section-title">Certificado / laudo técnico</div>
                  <div className="gov-form-row cols-3">
                    <div className="gov-field">
                      <label className="gov-label gov-label-req">Tipo</label>
                      <select className="gov-input" value={certForm.tipo}
                        onChange={e => setCertForm(p => ({ ...p, tipo: e.target.value }))}>
                        <option value="FITOSSANITARIO">Certificado Fitossanitário</option>
                        <option value="SANITARIO">Certificado Sanitário</option>
                        <option value="ZOOSSANITARIO">Certificado Zoossanitário</option>
                        <option value="INMETRO">Certificado INMETRO</option>
                        <option value="LAUDO_TECNICO">Laudo Técnico</option>
                      </select>
                    </div>
                    <div className="gov-field">
                      <label className="gov-label gov-label-req">Órgão / entidade</label>
                      <select className="gov-input" value={certForm.orgao}
                        onChange={e => setCertForm(p => ({ ...p, orgao: e.target.value }))}>
                        <option>MAPA</option>
                        <option>ANVISA</option>
                        <option>INMETRO</option>
                        <option>IBAMA</option>
                        <option>Laboratório acreditado</option>
                        <option>Entidade certificadora</option>
                      </select>
                    </div>
                    <div className="gov-field">
                      <label className="gov-label">Status</label>
                      <select className="gov-input" value={certForm.status}
                        onChange={e => setCertForm(p => ({ ...p, status: e.target.value }))}>
                        <option>EMITIDO</option>
                        <option>SOLICITADO</option>
                        <option>EM_ANALISE</option>
                        <option>EXIGENCIA</option>
                      </select>
                    </div>
                  </div>
                  <div className="gov-form-row cols-2">
                    <div className="gov-field">
                      <label className="gov-label gov-label-req">Entidade emissora</label>
                      <input className="gov-input" value={certForm.entidade}
                        onChange={e => setCertForm(p => ({ ...p, entidade: e.target.value }))} />
                    </div>
                    <div className="gov-field">
                      <label className="gov-label">Nº laudo / referência</label>
                      <input className="gov-input" value={certForm.laudoNumero}
                        onChange={e => setCertForm(p => ({ ...p, laudoNumero: e.target.value }))} />
                    </div>
                  </div>
                  <div className="gov-form-row cols-3">
                    <div className="gov-field">
                      <label className="gov-label gov-label-req">Produto / mercadoria</label>
                      <input className="gov-input" value={certForm.produto}
                        onChange={e => setCertForm(p => ({ ...p, produto: e.target.value }))} />
                    </div>
                    <div className="gov-field">
                      <label className="gov-label">NCM</label>
                      <input className="gov-input" value={certForm.ncm}
                        onChange={e => setCertForm(p => ({ ...p, ncm: e.target.value }))} />
                    </div>
                    <div className="gov-field">
                      <label className="gov-label">Lote / série</label>
                      <input className="gov-input" value={certForm.lote}
                        onChange={e => setCertForm(p => ({ ...p, lote: e.target.value }))} />
                    </div>
                  </div>
                  <div className="gov-form-row cols-2">
                    <div className="gov-field">
                      <label className="gov-label">País destino</label>
                      <input className="gov-input" value={certForm.paisDestino}
                        onChange={e => setCertForm(p => ({ ...p, paisDestino: e.target.value }))} />
                    </div>
                    <div className="gov-field">
                      <label className="gov-label gov-label-req">Validade</label>
                      <input type="date" className="gov-input" value={certForm.validade}
                        onChange={e => setCertForm(p => ({ ...p, validade: e.target.value }))} />
                    </div>
                  </div>
                  <div className="gov-field">
                    <label className="gov-label gov-label-req">Requisito atendido</label>
                    <textarea className="gov-input" rows={3} value={certForm.requisito}
                      onChange={e => setCertForm(p => ({ ...p, requisito: e.target.value }))}
                      placeholder="Ex: ausência de praga quarentenária, conformidade compulsória INMETRO, análise laboratorial, controle sanitário..." />
                  </div>
                  <div className="gov-field">
                    <label className="gov-label">Observações</label>
                    <textarea className="gov-input" rows={2} value={certForm.observacoes}
                      onChange={e => setCertForm(p => ({ ...p, observacoes: e.target.value }))} />
                  </div>
                </>
              )}

              
            </div>
            <div className="gov-modal-footer">
              <button className="gov-btn gov-btn-secondary" onClick={() => setShowForm(false)}>Cancelar</button>
              <button className="gov-btn gov-btn-success" onClick={() => {
                if (tab === 'bl') generateBL();
                else if (tab === 'awb') generateAWB();
                else if (tab === 'crt') generateCRT();
                else if (tab === 'cte') generateCTE();
                else if (tab === 'certificados') generateCertificadoTecnico();
                
              }}>
                <CheckCircle2 size={16} /> Gerar Documento
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VIEW DOCUMENT */}
      {viewDoc && (
        <div className="gov-modal-overlay" onClick={() => setViewDoc(null)}>
          <div className="gov-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 700 }}>
            <div className="gov-modal-header">
              <h3>{getLogisticsDocumentTitle(viewDoc.type)} - {viewDoc.number}</h3>
              <button className="gov-modal-close" onClick={() => setViewDoc(null)}>✕</button>
            </div>
            <div className="gov-modal-body">
              <div style={{ border: '2px solid #071D41', borderRadius: 8, padding: 24, background: 'white' }}>
                <div style={{ textAlign: 'center', borderBottom: '2px solid #071D41', paddingBottom: 12, marginBottom: 16 }}>
                  <div style={{ fontSize: 20, fontWeight: 800, color: '#071D41', textTransform: 'uppercase' }}>
                    {getLogisticsDocumentTitle(viewDoc.type).toUpperCase()}
                  </div>
                  {viewDoc.armadorNome && <div style={{ fontSize: 14, color: '#555' }}>{viewDoc.armadorNome}</div>}
                  {viewDoc.airlineNome && <div style={{ fontSize: 14, color: '#555' }}>{viewDoc.airlineNome}</div>}
                  <div style={{ fontSize: 16, fontWeight: 700, fontFamily: 'monospace', color: '#1351B4', marginTop: 4 }}>
                    Nº {viewDoc.number}
                  </div>
                  <div style={{ fontSize: 12, color: '#888' }}>Date: {new Date(viewDoc.date).toLocaleDateString('en-US')}</div>
                </div>

                {viewDoc.type === 'BL' && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, fontSize: 13 }}>
                    <div style={{ border: '1px solid #ddd', padding: 8, borderRadius: 4 }}>
                      <div style={{ fontWeight: 700, fontSize: 10, color: '#888', textTransform: 'uppercase' }}>SHIPPER</div>
                      <div style={{ whiteSpace: 'pre-wrap' }}>{viewDoc.shipper}</div>
                    </div>
                    <div style={{ border: '1px solid #ddd', padding: 8, borderRadius: 4 }}>
                      <div style={{ fontWeight: 700, fontSize: 10, color: '#888', textTransform: 'uppercase' }}>CONSIGNEE</div>
                      <div style={{ whiteSpace: 'pre-wrap' }}>{viewDoc.consignee}</div>
                    </div>
                    <div style={{ border: '1px solid #ddd', padding: 8, borderRadius: 4 }}>
                      <div style={{ fontWeight: 700, fontSize: 10, color: '#888', textTransform: 'uppercase' }}>PORT OF LOADING</div>
                      <div>{viewDoc.portOfLoading}</div>
                    </div>
                    <div style={{ border: '1px solid #ddd', padding: 8, borderRadius: 4 }}>
                      <div style={{ fontWeight: 700, fontSize: 10, color: '#888', textTransform: 'uppercase' }}>PORT OF DISCHARGE</div>
                      <div>{viewDoc.portOfDischarge}</div>
                    </div>
                    <div style={{ border: '1px solid #ddd', padding: 8, borderRadius: 4 }}>
                      <div style={{ fontWeight: 700, fontSize: 10, color: '#888', textTransform: 'uppercase' }}>CONTAINER NO / SEAL</div>
                      <div style={{ fontFamily: 'monospace' }}>{viewDoc.containerNo} / {viewDoc.sealNo}</div>
                    </div>
                    <div style={{ border: '1px solid #ddd', padding: 8, borderRadius: 4 }}>
                      <div style={{ fontWeight: 700, fontSize: 10, color: '#888', textTransform: 'uppercase' }}>FREIGHT</div>
                      <div style={{ fontWeight: 700 }}>{viewDoc.freightTerms}</div>
                    </div>
                    <div style={{ border: '1px solid #ddd', padding: 8, borderRadius: 4, gridColumn: '1 / -1' }}>
                      <div style={{ fontWeight: 700, fontSize: 10, color: '#888', textTransform: 'uppercase' }}>DESCRIPTION OF GOODS</div>
                      <div style={{ whiteSpace: 'pre-wrap' }}>{viewDoc.descGoods}</div>
                    </div>
                  </div>
                )}

                {viewDoc.type === 'AWB' && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, fontSize: 13 }}>
                    <div style={{ border: '1px solid #ddd', padding: 8, borderRadius: 4 }}>
                      <div style={{ fontWeight: 700, fontSize: 10, color: '#888', textTransform: 'uppercase' }}>SHIPPER</div>
                      <div>{viewDoc.shipper}</div>
                    </div>
                    <div style={{ border: '1px solid #ddd', padding: 8, borderRadius: 4 }}>
                      <div style={{ fontWeight: 700, fontSize: 10, color: '#888', textTransform: 'uppercase' }}>CONSIGNEE</div>
                      <div>{viewDoc.consignee}</div>
                    </div>
                    <div style={{ border: '1px solid #ddd', padding: 8, borderRadius: 4 }}>
                      <div style={{ fontWeight: 700, fontSize: 10, color: '#888', textTransform: 'uppercase' }}>AIRPORT OF ORIGIN</div>
                      <div>{viewDoc.airportOrigin}</div>
                    </div>
                    <div style={{ border: '1px solid #ddd', padding: 8, borderRadius: 4 }}>
                      <div style={{ fontWeight: 700, fontSize: 10, color: '#888', textTransform: 'uppercase' }}>AIRPORT OF DESTINATION</div>
                      <div>{viewDoc.airportDest}</div>
                    </div>
                    <div style={{ border: '1px solid #ddd', padding: 8, borderRadius: 4 }}>
                      <div style={{ fontWeight: 700, fontSize: 10, color: '#888', textTransform: 'uppercase' }}>PIECES / WEIGHT</div>
                      <div>{viewDoc.numPieces} pcs / {viewDoc.grossWeight} KG</div>
                    </div>
                    <div style={{ border: '1px solid #ddd', padding: 8, borderRadius: 4 }}>
                      <div style={{ fontWeight: 700, fontSize: 10, color: '#888', textTransform: 'uppercase' }}>CHARGEABLE WEIGHT</div>
                      <div>{viewDoc.chargeableWeight || viewDoc.grossWeight} KG</div>
                    </div>
                    <div style={{ border: '1px solid #ddd', padding: 8, borderRadius: 4, gridColumn: '1 / -1' }}>
                      <div style={{ fontWeight: 700, fontSize: 10, color: '#888', textTransform: 'uppercase' }}>NATURE & QUANTITY OF GOODS</div>
                      <div style={{ whiteSpace: 'pre-wrap' }}>{viewDoc.natureGoods}</div>
                    </div>
                  </div>
                )}

                {viewDoc.type === 'CRT' && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, fontSize: 13 }}>
                    <div style={{ border: '1px solid #ddd', padding: 8, borderRadius: 4 }}>
                      <div style={{ fontWeight: 700, fontSize: 10, color: '#888', textTransform: 'uppercase' }}>TRANSPORTADORA</div>
                      <div>{viewDoc.carrierName}</div>
                      <div style={{ color: '#666', fontSize: 12 }}>{viewDoc.carrierRegistry}</div>
                    </div>
                    <div style={{ border: '1px solid #ddd', padding: 8, borderRadius: 4 }}>
                      <div style={{ fontWeight: 700, fontSize: 10, color: '#888', textTransform: 'uppercase' }}>VEÍCULO / MOTORISTA</div>
                      <div>{viewDoc.vehiclePlate || '—'}</div>
                      <div style={{ color: '#666', fontSize: 12 }}>{viewDoc.driverName || 'Motorista a definir'} {viewDoc.driverDocument ? `- ${viewDoc.driverDocument}` : ''}</div>
                    </div>
                    <div style={{ border: '1px solid #ddd', padding: 8, borderRadius: 4 }}>
                      <div style={{ fontWeight: 700, fontSize: 10, color: '#888', textTransform: 'uppercase' }}>REMETENTE</div>
                      <div style={{ whiteSpace: 'pre-wrap' }}>{viewDoc.shipper}</div>
                    </div>
                    <div style={{ border: '1px solid #ddd', padding: 8, borderRadius: 4 }}>
                      <div style={{ fontWeight: 700, fontSize: 10, color: '#888', textTransform: 'uppercase' }}>DESTINATÁRIO</div>
                      <div style={{ whiteSpace: 'pre-wrap' }}>{viewDoc.consignee}</div>
                    </div>
                    <div style={{ border: '1px solid #ddd', padding: 8, borderRadius: 4 }}>
                      <div style={{ fontWeight: 700, fontSize: 10, color: '#888', textTransform: 'uppercase' }}>CARREGAMENTO</div>
                      <div>{viewDoc.placeOfLoading}</div>
                    </div>
                    <div style={{ border: '1px solid #ddd', padding: 8, borderRadius: 4 }}>
                      <div style={{ fontWeight: 700, fontSize: 10, color: '#888', textTransform: 'uppercase' }}>ENTREGA</div>
                      <div>{viewDoc.placeOfDelivery}</div>
                    </div>
                    <div style={{ border: '1px solid #ddd', padding: 8, borderRadius: 4 }}>
                      <div style={{ fontWeight: 700, fontSize: 10, color: '#888', textTransform: 'uppercase' }}>ADUANAS</div>
                      <div>Saída: {viewDoc.customsOfficeExit || '—'}</div>
                      <div>Entrada: {viewDoc.customsOfficeEntry || '—'}</div>
                    </div>
                    <div style={{ border: '1px solid #ddd', padding: 8, borderRadius: 4 }}>
                      <div style={{ fontWeight: 700, fontSize: 10, color: '#888', textTransform: 'uppercase' }}>VOLUMES / PESO / FRETE</div>
                      <div>{viewDoc.packages || 0} vol. / {viewDoc.grossWeight || 0} kg</div>
                      <div>{viewDoc.currency} {Number(viewDoc.freightValue || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</div>
                    </div>
                    <div style={{ border: '1px solid #ddd', padding: 8, borderRadius: 4, gridColumn: '1 / -1' }}>
                      <div style={{ fontWeight: 700, fontSize: 10, color: '#888', textTransform: 'uppercase' }}>DESCRIÇÃO DA MERCADORIA</div>
                      <div style={{ whiteSpace: 'pre-wrap' }}>{viewDoc.description}</div>
                    </div>
                  </div>
                )}

                {viewDoc.type === 'CTE' && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, fontSize: 13 }}>
                    <div style={{ border: '1px solid #ddd', padding: 8, borderRadius: 4, gridColumn: '1 / -1' }}>
                      <div style={{ fontWeight: 700, fontSize: 10, color: '#888', textTransform: 'uppercase' }}>CHAVE CT-E</div>
                      <div style={{ fontFamily: 'monospace', wordBreak: 'break-all' }}>{viewDoc.chave}</div>
                    </div>
                    <div style={{ border: '1px solid #ddd', padding: 8, borderRadius: 4 }}>
                      <div style={{ fontWeight: 700, fontSize: 10, color: '#888', textTransform: 'uppercase' }}>EMITENTE</div>
                      <div>{viewDoc.emitente}</div>
                    </div>
                    <div style={{ border: '1px solid #ddd', padding: 8, borderRadius: 4 }}>
                      <div style={{ fontWeight: 700, fontSize: 10, color: '#888', textTransform: 'uppercase' }}>TOMADOR</div>
                      <div>{viewDoc.tomador}</div>
                    </div>
                    <div style={{ border: '1px solid #ddd', padding: 8, borderRadius: 4 }}>
                      <div style={{ fontWeight: 700, fontSize: 10, color: '#888', textTransform: 'uppercase' }}>REMETENTE</div>
                      <div style={{ whiteSpace: 'pre-wrap' }}>{viewDoc.remetente}</div>
                    </div>
                    <div style={{ border: '1px solid #ddd', padding: 8, borderRadius: 4 }}>
                      <div style={{ fontWeight: 700, fontSize: 10, color: '#888', textTransform: 'uppercase' }}>DESTINATÁRIO</div>
                      <div style={{ whiteSpace: 'pre-wrap' }}>{viewDoc.destinatario}</div>
                    </div>
                    <div style={{ border: '1px solid #ddd', padding: 8, borderRadius: 4 }}>
                      <div style={{ fontWeight: 700, fontSize: 10, color: '#888', textTransform: 'uppercase' }}>ORIGEM / DESTINO</div>
                      <div>{viewDoc.municipioOrigem} {'→'} {viewDoc.municipioDestino}</div>
                    </div>
                    <div style={{ border: '1px solid #ddd', padding: 8, borderRadius: 4 }}>
                      <div style={{ fontWeight: 700, fontSize: 10, color: '#888', textTransform: 'uppercase' }}>MODAL / CFOP</div>
                      <div>{viewDoc.modal} / {viewDoc.cfop}</div>
                    </div>
                    <div style={{ border: '1px solid #ddd', padding: 8, borderRadius: 4 }}>
                      <div style={{ fontWeight: 700, fontSize: 10, color: '#888', textTransform: 'uppercase' }}>CARGA</div>
                      <div>{viewDoc.volumes || 0} vol. / {viewDoc.pesoBruto || 0} kg</div>
                      <div>Valor carga: {Number(viewDoc.valorCarga || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</div>
                    </div>
                    <div style={{ border: '1px solid #ddd', padding: 8, borderRadius: 4 }}>
                      <div style={{ fontWeight: 700, fontSize: 10, color: '#888', textTransform: 'uppercase' }}>FRETE</div>
                      <div>{Number(viewDoc.valorPrestacao || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</div>
                      <div>Placa: {viewDoc.placaVeiculo || '—'}</div>
                    </div>
                    <div style={{ border: '1px solid #ddd', padding: 8, borderRadius: 4, gridColumn: '1 / -1' }}>
                      <div style={{ fontWeight: 700, fontSize: 10, color: '#888', textTransform: 'uppercase' }}>REFERÊNCIA / OBSERVAÇÕES</div>
                      <div>Documento anterior: {viewDoc.documentoAnterior || '—'}</div>
                      <div style={{ whiteSpace: 'pre-wrap' }}>{viewDoc.observacoes || 'Sem observações.'}</div>
                    </div>
                  </div>
                )}

                {viewDoc.type === 'CERT_TECNICO' && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, fontSize: 13 }}>
                    <div style={{ border: '1px solid #ddd', padding: 8, borderRadius: 4 }}>
                      <div style={{ fontWeight: 700, fontSize: 10, color: '#888', textTransform: 'uppercase' }}>TIPO / STATUS</div>
                      <div>{viewDoc.tipo}</div>
                      <div style={{ color: '#666', fontSize: 12 }}>{viewDoc.status}</div>
                    </div>
                    <div style={{ border: '1px solid #ddd', padding: 8, borderRadius: 4 }}>
                      <div style={{ fontWeight: 700, fontSize: 10, color: '#888', textTransform: 'uppercase' }}>ÓRGÃO / ENTIDADE</div>
                      <div>{viewDoc.orgao}</div>
                      <div style={{ color: '#666', fontSize: 12 }}>{viewDoc.entidade}</div>
                    </div>
                    <div style={{ border: '1px solid #ddd', padding: 8, borderRadius: 4 }}>
                      <div style={{ fontWeight: 700, fontSize: 10, color: '#888', textTransform: 'uppercase' }}>PRODUTO</div>
                      <div>{viewDoc.produto}</div>
                      <div style={{ color: '#666', fontSize: 12 }}>NCM {viewDoc.ncm || '—'} | Lote {viewDoc.lote || '—'}</div>
                    </div>
                    <div style={{ border: '1px solid #ddd', padding: 8, borderRadius: 4 }}>
                      <div style={{ fontWeight: 700, fontSize: 10, color: '#888', textTransform: 'uppercase' }}>DESTINO / VALIDADE</div>
                      <div>{viewDoc.paisDestino || '—'}</div>
                      <div style={{ color: '#666', fontSize: 12 }}>Validade: {viewDoc.validade ? new Date(viewDoc.validade).toLocaleDateString('pt-BR') : '—'}</div>
                    </div>
                    <div style={{ border: '1px solid #ddd', padding: 8, borderRadius: 4, gridColumn: '1 / -1' }}>
                      <div style={{ fontWeight: 700, fontSize: 10, color: '#888', textTransform: 'uppercase' }}>REQUISITO ATENDIDO</div>
                      <div style={{ whiteSpace: 'pre-wrap' }}>{viewDoc.requisito}</div>
                    </div>
                    <div style={{ border: '1px solid #ddd', padding: 8, borderRadius: 4, gridColumn: '1 / -1' }}>
                      <div style={{ fontWeight: 700, fontSize: 10, color: '#888', textTransform: 'uppercase' }}>LAUDO / OBSERVAÇÕES</div>
                      <div>{viewDoc.laudoNumero || 'Sem laudo vinculado.'}</div>
                      <div style={{ whiteSpace: 'pre-wrap' }}>{viewDoc.observacoes || 'Sem observações.'}</div>
                    </div>
                  </div>
                )}

                {viewDoc.type === 'PACKING_LIST' && (
                  <div style={{ fontSize: 13 }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
                      <div style={{ border: '1px solid #ddd', padding: 8, borderRadius: 4 }}>
                        <div style={{ fontWeight: 700, fontSize: 10, color: '#888', textTransform: 'uppercase' }}>EXPORTER</div>
                        <div style={{ whiteSpace: 'pre-wrap' }}>{viewDoc.exporter}</div>
                      </div>
                      <div style={{ border: '1px solid #ddd', padding: 8, borderRadius: 4 }}>
                        <div style={{ fontWeight: 700, fontSize: 10, color: '#888', textTransform: 'uppercase' }}>CONSIGNEE</div>
                        <div style={{ whiteSpace: 'pre-wrap' }}>{viewDoc.consignee}</div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 16, fontSize: 12 }}>
                      <div><strong>Referência:</strong> {viewDoc.reference || '—'}</div>
                      <div><strong>Volumes:</strong> {viewDoc.totalPackages || 0}</div>
                      <div><strong>Peso líquido:</strong> {(viewDoc.totalNetWeight || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })} kg</div>
                      <div><strong>Peso bruto:</strong> {(viewDoc.totalGrossWeight || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })} kg</div>
                      <div><strong>Cubagem:</strong> {(viewDoc.totalVolumeM3 || 0).toLocaleString('pt-BR', { minimumFractionDigits: 3 })} m³</div>
                    </div>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                      <thead>
                        <tr style={{ borderBottom: '2px solid #071D41' }}>
                          <th style={{ textAlign: 'left', padding: 6 }}>Descrição</th>
                          <th style={{ textAlign: 'right', padding: 6 }}>Qtd.</th>
                          <th style={{ textAlign: 'left', padding: 6 }}>Embalagem</th>
                          <th style={{ textAlign: 'left', padding: 6 }}>Marcas</th>
                          <th style={{ textAlign: 'right', padding: 6 }}>Peso bruto</th>
                          <th style={{ textAlign: 'right', padding: 6 }}>m³</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(viewDoc.volumes || []).map((volume, idx) => (
                          <tr key={idx} style={{ borderBottom: '1px solid #eee' }}>
                            <td style={{ padding: 6 }}>{volume.desc}</td>
                            <td style={{ textAlign: 'right', padding: 6 }}>{volume.quantity}</td>
                            <td style={{ padding: 6 }}>{volume.packageType}</td>
                            <td style={{ padding: 6 }}>{volume.marks || '—'}</td>
                            <td style={{ textAlign: 'right', padding: 6 }}>{toNumber(volume.grossWeight).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
                            <td style={{ textAlign: 'right', padding: 6 }}>{toNumber(volume.volumeM3).toLocaleString('pt-BR', { minimumFractionDigits: 3 })}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {viewDoc.type === 'INVOICE' && (
                  <div style={{ fontSize: 13 }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
                      <div style={{ border: '1px solid #ddd', padding: 8, borderRadius: 4 }}>
                        <div style={{ fontWeight: 700, fontSize: 10, color: '#888', textTransform: 'uppercase' }}>SELLER</div>
                        <div>{viewDoc.seller}</div>
                      </div>
                      <div style={{ border: '1px solid #ddd', padding: 8, borderRadius: 4 }}>
                        <div style={{ fontWeight: 700, fontSize: 10, color: '#888', textTransform: 'uppercase' }}>BUYER</div>
                        <div>{viewDoc.buyer}</div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 12, marginBottom: 16, fontSize: 12 }}>
                      <div><strong>Incoterm:</strong> {viewDoc.incoterm}</div>
                      <div><strong>Payment:</strong> {viewDoc.paymentTerms}</div>
                      <div><strong>PL Nº:</strong> {viewDoc.plNumber}</div>
                    </div>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                      <thead>
                        <tr style={{ borderBottom: '2px solid #071D41' }}>
                          <th style={{ textAlign: 'left', padding: 6 }}>Description</th>
                          <th style={{ textAlign: 'right', padding: 6 }}>Qty</th>
                          <th style={{ textAlign: 'right', padding: 6 }}>Unit Price</th>
                          <th style={{ textAlign: 'right', padding: 6 }}>Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {viewDoc.items.map((it, idx) => (
                          <tr key={idx} style={{ borderBottom: '1px solid #eee' }}>
                            <td style={{ padding: 6 }}>{it.desc}</td>
                            <td style={{ textAlign: 'right', padding: 6 }}>{it.qty}</td>
                            <td style={{ textAlign: 'right', padding: 6 }}>{it.unitPrice}</td>
                            <td style={{ textAlign: 'right', padding: 6, fontWeight: 700 }}>{it.total}</td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr style={{ borderTop: '2px solid #071D41' }}>
                          <td colSpan={3} style={{ padding: 6, textAlign: 'right', fontWeight: 800 }}>TOTAL:</td>
                          <td style={{ padding: 6, textAlign: 'right', fontWeight: 800, fontSize: 14, color: '#168821' }}>
                            {viewDoc.items.reduce((s, i) => s + parseFloat(i.total || 0), 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                )}
              </div>
            </div>
            <div className="gov-modal-footer">
              <button className="gov-btn gov-btn-primary" onClick={() => handleExportPdf(viewDoc)}>
                <Download size={16} /> Exportar PDF
              </button>
              <button className="gov-btn gov-btn-secondary" onClick={() => setViewDoc(null)}>Fechar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
