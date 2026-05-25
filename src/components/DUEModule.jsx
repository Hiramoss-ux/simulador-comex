import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  Plus, FileText, Search, Edit3, Trash2, Eye, X,
  CheckCircle2, AlertCircle, ChevronRight, Save, Send,
  Download, Filter, RefreshCw
} from 'lucide-react';
import {
  paises, moedas, cfopsExportacao,
  urfs, formasExportacao, enquadramentos, incoterms,
  situacoesDUE, viasTransporte
} from '../data/comexReferenceData';
import { gerarNumeroDUE, sampleDUEs } from '../data/declarationSamples';
import { getFullNCMList } from '../utils/useNCMList';
import NCMCombobox from './NCMCombobox';
import { empresasBrasileiras } from '../data/empresas';
import { dueDraftStorageKey, writeJsonStorage } from '../constants/storage';

// ============================================================
// MÓDULO DU-E — EXPORTAÇÃO
// Replica o fluxo completo do Portal Único Siscomex
// ============================================================

const STATUS_BADGE = {
  EM_ELABORACAO: 'gov-badge-warning',
  REGISTRADA: 'gov-badge-info',
  DESEMBARACADA: 'gov-badge-success',
  AVERBADA: 'gov-badge-success',
  CANCELADA: 'gov-badge-danger',
};

function StatusBadge({ situacao }) {
  const sit = situacoesDUE.find(s => s.code === situacao);
  return <span className={`gov-badge ${STATUS_BADGE[situacao] || 'gov-badge-neutral'}`}>{sit?.label || situacao}</span>;
}

// Tooltip helper
function Tip({ text }) {
  return (
    <span className="gov-tooltip-wrapper">
      <span className="gov-tooltip-icon">?</span>
      <span className="gov-tooltip-content">{text}</span>
    </span>
  );
}

function mapInvoiceItemsToDueItems(invoice) {
  if (!Array.isArray(invoice?.items)) return [];

  return invoice.items
    .filter(item => item?.desc || item?.descricao)
    .map((item, index) => {
      const quantidade = item.qty || item.quantidade || '';
      const total = item.total || item.valorFOB || item.valorVMLE || '';
      const valorFOB = parseFloat(total) || 0;

      return {
        id: `invoice-${index + 1}`,
        ncm: item.ncm || '',
        descricao: item.desc || item.descricao || '',
        quantidade,
        unidade: item.unidade || 'UN',
        pesoLiq: item.pesoLiq || quantidade || '',
        pesoBruto: item.pesoBruto || item.pesoLiq || quantidade || '',
        valorFOB: valorFOB || '',
        descComplementar: `Item importado da fatura comercial ${invoice.number || ''}`.trim(),
      };
    });
}

function mergeDocumentsIntoDueForm(baseForm, activeOperation) {
  const documentos = activeOperation?.documentos || {};
  const invoice = documentos.invoice;
  const notaFiscal = documentos.notaFiscal || {};
  const transportDoc = documentos.bl || documentos.awb;
  const invoiceItems = mapInvoiceItemsToDueItems(invoice);

  return {
    ...baseForm,
    incoterm: invoice?.incoterm || baseForm.incoterm,
    moeda: invoice?.moeda || invoice?.currency || baseForm.moeda,
    chaveNFe: notaFiscal.chave || notaFiscal.chaveNFe || baseForm.chaveNFe,
    nfNumero: notaFiscal.numero || baseForm.nfNumero,
    nfSerie: notaFiscal.serie || baseForm.nfSerie,
    nfData: notaFiscal.data || notaFiscal.dataEmissao || baseForm.nfData,
    ruc: baseForm.ruc || (transportDoc?.number ? `RUC-${transportDoc.number}` : ''),
    viaTransporte: documentos.awb ? '04' : documentos.bl ? '01' : baseForm.viaTransporte,
    itens: invoiceItems.length ? invoiceItems : baseForm.itens,
  };
}

function uniqueDocumentsByNumber(docs) {
  const seen = new Set();
  return docs.filter(doc => {
    if (!doc) return false;
    const key = doc.numero || doc.number || doc.id;
    if (!key) return true;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function getInitialDueForm(activeEmpresa, activeOperation) {
  const empresaBR = activeEmpresa || activeOperation?.empresaBR;
  const empresaExterior = activeOperation?.empresaExterior;

  const baseForm = {
    cnpjExportador: empresaBR?.cnpj || '',
    razaoSocial: empresaBR?.razaoSocial || '',
    formaExportacao: '1',
    situacaoEspecial: 'NENHUMA',
    urDespacho: '',
    incoterm: 'FOB',
    moeda: 'USD',
    paisDestino: empresaExterior?.pais || 'US',
    enquadramento: '80000',
    chaveNFe: '',
    nfNumero: '',
    nfSerie: '',
    nfData: '',
    cfop: '7.101',
    ruc: '',
    viaTransporte: '01',
    itens: [],
  };

  return mergeDocumentsIntoDueForm(baseForm, activeOperation);
}

function mergeDuePrefill(formData, activeEmpresa, activeOperation) {
  const empresaBR = activeEmpresa || activeOperation?.empresaBR;
  const empresaExterior = activeOperation?.empresaExterior;
  const documentsPrefill = mergeDocumentsIntoDueForm(formData, activeOperation);

  return {
    ...documentsPrefill,
    cnpjExportador: formData.cnpjExportador || empresaBR?.cnpj || '',
    razaoSocial: formData.razaoSocial || empresaBR?.razaoSocial || '',
    paisDestino: formData.paisDestino || empresaExterior?.pais || 'US',
    itens: formData.itens?.length ? formData.itens : documentsPrefill.itens,
  };
}

export default function DUEModule({
  activeEmpresa,
  activeOperation,
  saveDocument,
  addOperationEvent,
  updateFinanceiro,
}) {
  const [view, setView] = useState('list'); // list | new | detail
  const [dues, setDues] = useState([...sampleDUEs]);
  const [selectedDUE, setSelectedDUE] = useState(null);
  const [filterSituacao, setFilterSituacao] = useState('');
  const [searchText, setSearchText] = useState('');

  // ---------- New DU-E Form State ----------
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState(() => getInitialDueForm(activeEmpresa, activeOperation));
  const [currentItem, setCurrentItem] = useState({
    ncm: '', descricao: '', quantidade: '', unidade: 'KG',
    pesoLiq: '', pesoBruto: '', valorFOB: '', descComplementar: '',
  });
  const [errors, setErrors] = useState({});
  const [showItemModal, setShowItemModal] = useState(false);
  const [registrationModal, setRegistrationModal] = useState(null);
  const [draftSaved, setDraftSaved] = useState(false);
  const itemCounter = useRef(1);

  useEffect(() => {
    if (view !== 'new') return;
    setFormData(prev => mergeDuePrefill(prev, activeEmpresa, activeOperation));
  }, [activeEmpresa, activeOperation, view]);

  const updateField = useCallback((field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setErrors(prev => ({ ...prev, [field]: undefined }));
  }, []);

  const gerarAleatorio = () => {
    const randomEmpresa = empresasBrasileiras[Math.floor(Math.random() * empresasBrasileiras.length)];
    const ncmList = getFullNCMList();
    const randomNcm = ncmList[Math.floor(Math.random() * ncmList.length)];
    const randomPais = paises.filter(p => p.code !== 'BR')[Math.floor(Math.random() * (paises.length - 1))];
    
    setFormData(prev => ({
      ...prev,
      cnpjExportador: randomEmpresa.cnpj,
      razaoSocial: randomEmpresa.razaoSocial,
      formaExportacao: '1',
      situacaoEspecial: 'NENHUMA',
      urDespacho: '0817800',
      incoterm: 'FOB',
      moeda: 'USD',
      paisDestino: randomPais?.code || 'US',
      enquadramento: '80000',
      chaveNFe: '352309' + randomEmpresa.cnpj.replace(/\D/g, '') + '550010000001231000001234',
      nfNumero: '123',
      nfSerie: '1',
      nfData: new Date().toISOString().slice(0, 10),
      cfop: '7.101',
      ruc: `5BR${randomEmpresa.cnpj.replace(/\D/g, '')}0001`,
      viaTransporte: '01',
      itens: [{
        id: itemCounter.current++,
        ncm: randomNcm.code,
        descricao: randomNcm.desc,
        quantidade: Math.floor(Math.random() * 1000) + 10,
        unidade: randomNcm.unit,
        pesoLiq: Math.floor(Math.random() * 5000) + 100,
        pesoBruto: Math.floor(Math.random() * 5200) + 120,
        valorFOB: Math.floor(Math.random() * 100000) + 5000,
        descComplementar: 'Mercadoria de prática operacional no Simulador COMEX'
      }]
    }));
    setErrors({});
  };

  const updateItemField = useCallback((field, value) => {
    setCurrentItem(prev => ({ ...prev, [field]: value }));
  }, []);

  const addItem = useCallback(() => {
    const itemErrors = {};
    if (!currentItem.ncm) itemErrors.itemNcm = 'Informe a NCM';
    if (!currentItem.descricao) itemErrors.itemDesc = 'Informe a descrição';
    if (!currentItem.quantidade) itemErrors.itemQtd = 'Informe a quantidade';
    if (!currentItem.pesoLiq) itemErrors.itemPeso = 'Informe o peso líquido';
    if (!currentItem.valorFOB) itemErrors.itemValor = 'Informe o valor FOB';
    if (Object.keys(itemErrors).length > 0) {
      setErrors(prev => ({ ...prev, ...itemErrors }));
      return;
    }
    setFormData(prev => ({ ...prev, itens: [...prev.itens, { ...currentItem, id: itemCounter.current++ }] }));
    setCurrentItem({ ncm: '', descricao: '', quantidade: '', unidade: 'KG', pesoLiq: '', pesoBruto: '', valorFOB: '', descComplementar: '' });
    setShowItemModal(false);
    setErrors({});
  }, [currentItem]);

  const removeItem = useCallback((id) => {
    setFormData(prev => ({ ...prev, itens: prev.itens.filter(i => i.id !== id) }));
  }, []);

  const validateStep1 = () => {
    const e = {};
    if (!formData.cnpjExportador) e.cnpjExportador = 'CNPJ obrigatório';
    if (!formData.razaoSocial) e.razaoSocial = 'Razão Social obrigatória';
    if (!formData.urDespacho) e.urDespacho = 'Selecione a URF de despacho';
    if (!formData.paisDestino) e.paisDestino = 'Selecione o país de destino';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const validateStep2 = () => {
    const e = {};
    if (!formData.chaveNFe && !formData.nfNumero) e.chaveNFe = 'Informe a chave da NF-e ou o número da NF';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const validateStep3 = () => {
    const e = {};
    if (!formData.ruc) e.ruc = 'RUC (Referência Única da Carga) obrigatória';
    if (!formData.viaTransporte) e.viaTransporte = 'Selecione a via de transporte';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const nextStep = () => {
    if (step === 1 && validateStep1()) setStep(2);
    else if (step === 2 && validateStep2()) setStep(3);
    else if (step === 3 && validateStep3()) setStep(4);
  };

  const prevStep = () => { if (step > 1) setStep(step - 1); };

  const registrarDUE = () => {
    if (formData.itens.length === 0) {
      setErrors({ itensEmpty: 'Adicione pelo menos um item à declaração.' });
      return;
    }
    const numero = gerarNumeroDUE();
    const novaDUE = {
      numero,
      data: new Date().toISOString().slice(0, 10),
      exportador: formData.razaoSocial,
      cnpj: formData.cnpjExportador,
      paisDestino: paises.find(p => p.code === formData.paisDestino)?.name || formData.paisDestino,
      ncm: formData.itens[0].ncm,
      descMerc: formData.itens[0].descricao,
      pesoLiq: formData.itens.reduce((s, i) => s + parseFloat(i.pesoLiq || 0), 0),
      valorFOB: formData.itens.reduce((s, i) => s + parseFloat(i.valorFOB || 0), 0),
      moeda: formData.moeda,
      situacao: 'REGISTRADA',
      urf: urfs.find(u => u.code === formData.urDespacho)?.name || formData.urDespacho,
      itens: formData.itens,
    };
    setDues(prev => [novaDUE, ...prev]);
    saveDocument?.('due', novaDUE);
    addOperationEvent?.({
      tipo: 'DOCUMENTO',
      descricao: `DU-E ${numero} registrada para ${novaDUE.exportador}.`,
    });
    updateFinanceiro?.({
      valorFOB: Number(novaDUE.valorFOB || 0),
    });
    setRegistrationModal(numero);
  };

  const closeRegistration = () => {
    setRegistrationModal(null);
    setView('list');
    setStep(1);
    setFormData(getInitialDueForm(activeEmpresa, activeOperation));
    setErrors({});
  };

  const openNewDue = () => {
    setView('new');
    setStep(1);
    setErrors({});
    setFormData(getInitialDueForm(activeEmpresa, activeOperation));
  };

  // Filter DU-Es
  const operationDUEs = uniqueDocumentsByNumber([activeOperation?.documentos?.due]);
  const allDUEs = uniqueDocumentsByNumber([...operationDUEs, ...dues]);
  const filteredDUEs = allDUEs.filter(d => {
    if (filterSituacao && d.situacao !== filterSituacao) return false;
    if (searchText) {
      const s = searchText.toLowerCase();
      return d.numero.toLowerCase().includes(s) ||
        d.exportador.toLowerCase().includes(s) ||
        d.descMerc.toLowerCase().includes(s) ||
        d.ncm.includes(s);
    }
    return true;
  });

  // ==========================================
  // RENDER: LIST VIEW
  // ==========================================
  if (view === 'list') {
    return (
      <div className="fade-in">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 700, color: '#071D41' }}>
              Declaração Única de Exportação (DU-E)
            </h2>
            <p style={{ fontSize: 13, color: '#888', marginTop: 4 }}>
              Gerencie suas declarações de exportação
            </p>
          </div>
          <button className="gov-btn gov-btn-primary gov-btn-lg" onClick={openNewDue}>
            <Plus size={16} /> Elaborar Nova DU-E
          </button>
        </div>

        {/* Filters */}
        <div className="gov-card" style={{ marginBottom: 16 }}>
          <div className="gov-card-body" style={{ padding: '12px 16px' }}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <div style={{ flex: 1 }}>
                <input
                  className="gov-input"
                  placeholder="🔍 Buscar por número, exportador, NCM ou descrição..."
                  value={searchText}
                  onChange={e => setSearchText(e.target.value)}
                />
              </div>
              <select className="gov-input" style={{ width: 200 }} value={filterSituacao} onChange={e => setFilterSituacao(e.target.value)}>
                <option value="">Todas as Situações</option>
                {situacoesDUE.map(s => <option key={s.code} value={s.code}>{s.label}</option>)}
              </select>
              <button className="gov-btn gov-btn-secondary" onClick={() => { setSearchText(''); setFilterSituacao(''); }}>
                <RefreshCw size={14} /> Limpar
              </button>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="gov-card">
          <div className="gov-table-wrapper" style={{ border: 'none' }}>
            <table className="gov-table">
              <thead>
                <tr>
                  <th>Nº DU-E</th>
                  <th>Data</th>
                  <th>Exportador</th>
                  <th>NCM</th>
                  <th>País Destino</th>
                  <th>Valor FOB</th>
                  <th>Situação</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {filteredDUEs.length === 0 ? (
                  <tr><td colSpan={8} style={{ textAlign: 'center', padding: 32, color: '#888' }}>Nenhuma DU-E encontrada.</td></tr>
                ) : filteredDUEs.map(d => (
                  <tr key={d.numero} className="clickable">
                    <td style={{ fontWeight: 600, fontFamily: 'monospace', color: '#1351B4' }}>{d.numero}</td>
                    <td>{new Date(d.data).toLocaleDateString('pt-BR')}</td>
                    <td>
                      <div style={{ fontWeight: 500 }}>{d.exportador}</div>
                      <div style={{ fontSize: 11, color: '#888' }}>{d.cnpj}</div>
                    </td>
                    <td style={{ fontFamily: 'monospace', fontSize: 12 }}>{d.ncm}</td>
                    <td>{d.paisDestino}</td>
                    <td style={{ fontWeight: 600 }}>{parseFloat(d.valorFOB).toLocaleString('pt-BR', { minimumFractionDigits: 2 })} {d.moeda}</td>
                    <td><StatusBadge situacao={d.situacao} /></td>
                    <td>
                      <div style={{ display: 'flex', gap: 4 }}>
                        <button className="gov-btn gov-btn-sm gov-btn-outline" title="Visualizar"
                          onClick={() => { setSelectedDUE(d); setView('detail'); }}>
                          <Eye size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // RENDER: DETAIL VIEW
  // ==========================================
  if (view === 'detail' && selectedDUE) {
    return (
      <div className="fade-in">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 700, color: '#071D41' }}>
              DU-E: {selectedDUE.numero}
            </h2>
            <p style={{ fontSize: 13, color: '#888', marginTop: 4 }}>
              Detalhes da Declaração Única de Exportação
            </p>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="gov-btn gov-btn-secondary" onClick={() => { setView('list'); setSelectedDUE(null); }}>
              ← Voltar à Lista
            </button>
            <button className="gov-btn gov-btn-outline">
              <Download size={14} /> Exportar PDF
            </button>
          </div>
        </div>

        <div className="gov-card" style={{ marginBottom: 16 }}>
          <div className="gov-card-header">
            <h3>Informações Gerais</h3>
            <StatusBadge situacao={selectedDUE.situacao} />
          </div>
          <div className="gov-card-body">
            <div className="gov-form-row cols-3">
              <div className="gov-field">
                <label className="gov-label">Nº da DU-E</label>
                <div style={{ fontWeight: 700, fontFamily: 'monospace', fontSize: 16, color: '#1351B4' }}>{selectedDUE.numero}</div>
              </div>
              <div className="gov-field">
                <label className="gov-label">Data de Registro</label>
                <div style={{ fontWeight: 500 }}>{new Date(selectedDUE.data).toLocaleDateString('pt-BR')}</div>
              </div>
              <div className="gov-field">
                <label className="gov-label">URF de Despacho</label>
                <div style={{ fontWeight: 500 }}>{selectedDUE.urf}</div>
              </div>
            </div>
            <div className="gov-form-row cols-2" style={{ marginTop: 12 }}>
              <div className="gov-field">
                <label className="gov-label">Exportador</label>
                <div style={{ fontWeight: 600 }}>{selectedDUE.exportador}</div>
                <div style={{ fontSize: 12, color: '#888' }}>CNPJ: {selectedDUE.cnpj}</div>
              </div>
              <div className="gov-field">
                <label className="gov-label">País de Destino</label>
                <div style={{ fontWeight: 500 }}>{selectedDUE.paisDestino}</div>
              </div>
            </div>
          </div>
        </div>

        <div className="gov-card">
          <div className="gov-card-header">
            <h3>Mercadoria</h3>
          </div>
          <div className="gov-card-body">
            <div className="gov-form-row cols-2">
              <div className="gov-field">
                <label className="gov-label">NCM</label>
                <div style={{ fontFamily: 'monospace', fontWeight: 600 }}>{selectedDUE.ncm}</div>
              </div>
              <div className="gov-field">
                <label className="gov-label">Moeda / Valor FOB</label>
                <div style={{ fontWeight: 700, fontSize: 18, color: '#168821' }}>
                  {selectedDUE.moeda} {parseFloat(selectedDUE.valorFOB).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </div>
              </div>
            </div>
            <div className="gov-field" style={{ marginTop: 8 }}>
              <label className="gov-label">Descrição da Mercadoria</label>
              <div style={{ fontWeight: 500 }}>{selectedDUE.descMerc}</div>
            </div>
            <div className="gov-field" style={{ marginTop: 8 }}>
              <label className="gov-label">Peso Líquido (KG)</label>
              <div style={{ fontWeight: 500 }}>{parseFloat(selectedDUE.pesoLiq).toLocaleString('pt-BR')}</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // RENDER: NEW DU-E (WIZARD 3 STEPS)
  // ==========================================
  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#071D41' }}>
            Elaborar Nova DU-E
          </h2>
          <p style={{ fontSize: 13, color: '#888', marginTop: 4 }}>
            Preencha os campos para elaborar a Declaração Única de Exportação
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="gov-btn gov-btn-outline" onClick={gerarAleatorio} style={{ borderColor: '#1351B4', color: '#1351B4' }}>
            🎲 Gerar Aleatório
          </button>
          <button className="gov-btn gov-btn-secondary" onClick={() => { setView('list'); setStep(1); setFormData(getInitialDueForm(activeEmpresa, activeOperation)); setErrors({}); }}>
            ← Cancelar
          </button>
        </div>
      </div>

      <div className="gov-steps">
        <div className={`gov-step ${step === 1 ? 'active' : step > 1 ? 'completed' : ''}`}>
          <div className="gov-step-number">{step > 1 ? <CheckCircle2 size={16} /> : '1'}</div>
          <span className="gov-step-label">Informações Gerais</span>
        </div>
        <div className={`gov-step ${step === 2 ? 'active' : step > 2 ? 'completed' : ''}`}>
          <div className="gov-step-number">{step > 2 ? <CheckCircle2 size={16} /> : '2'}</div>
          <span className="gov-step-label">Notas Fiscais</span>
        </div>
        <div className={`gov-step ${step === 3 ? 'active' : step > 3 ? 'completed' : ''}`}>
          <div className="gov-step-number">{step > 3 ? <CheckCircle2 size={16} /> : '3'}</div>
          <span className="gov-step-label">Carga</span>
        </div>
        <div className={`gov-step ${step === 4 ? 'active' : step > 4 ? 'completed' : ''}`}>
          <div className="gov-step-number">{step > 4 ? <CheckCircle2 size={16} /> : '4'}</div>
          <span className="gov-step-label">Itens / Mercadorias</span>
        </div>
      </div>

      {/* ===== STEP 1: Informações Gerais ===== */}
      {step === 1 && (
        <div className="gov-card fade-in">
          <div className="gov-card-header">
            <h3>Passo 1 — Informações Gerais do Exportador</h3>
          </div>
          <div className="gov-card-body">
            <div className="gov-alert gov-alert-info">
              <AlertCircle size={16} />
              <span>Os campos marcados com <strong>*</strong> são de preenchimento obrigatório.</span>
            </div>

            <div className="section-title">Dados do Exportador</div>
            <div className="gov-form-row cols-2">
              <div className="gov-field">
                <label className="gov-label gov-label-req">CNPJ do Exportador <Tip text="CNPJ da empresa habilitada no RADAR/Siscomex para operações de exportação." /></label>
                <input className={`gov-input ${errors.cnpjExportador ? 'error' : ''}`} placeholder="00.000.000/0000-00"
                  value={formData.cnpjExportador} onChange={e => updateField('cnpjExportador', e.target.value)} />
                {errors.cnpjExportador && <div className="gov-field-error">{errors.cnpjExportador}</div>}
              </div>
              <div className="gov-field">
                <label className="gov-label gov-label-req">Razão Social <Tip text="Nome empresarial conforme registrado no CNPJ." /></label>
                <input className={`gov-input ${errors.razaoSocial ? 'error' : ''}`} placeholder="Nome da empresa"
                  value={formData.razaoSocial} onChange={e => updateField('razaoSocial', e.target.value)} />
                {errors.razaoSocial && <div className="gov-field-error">{errors.razaoSocial}</div>}
              </div>
            </div>

            <div className="section-title" style={{ marginTop: 24 }}>Dados da Operação</div>
            <div className="gov-form-row cols-2">
              <div className="gov-field">
                <label className="gov-label gov-label-req">Forma de Exportação <Tip text="Tipo da operação: definitiva, temporária, sem cobertura cambial ou reexportação." /></label>
                <select className="gov-input" value={formData.formaExportacao} onChange={e => updateField('formaExportacao', e.target.value)}>
                  {formasExportacao.map(f => <option key={f.code} value={f.code}>{f.name}</option>)}
                </select>
              </div>
              <div className="gov-field">
                <label className="gov-label">Situação Especial</label>
                <select className="gov-input" value={formData.situacaoEspecial} onChange={e => updateField('situacaoEspecial', e.target.value)}>
                  <option value="NENHUMA">Nenhuma</option>
                  <option value="EMBARQUE_ANTECIPADO">Embarque Antecipado</option>
                  <option value="EXPORTACAO_SUBSEQUENTE">Exportação Subsequente</option>
                </select>
              </div>
            </div>

            <div className="gov-form-row cols-2">
              <div className="gov-field">
                <label className="gov-label gov-label-req">URF de Despacho <Tip text="Unidade da Receita Federal onde a mercadoria será despachada." /></label>
                <select className={`gov-input ${errors.urDespacho ? 'error' : ''}`} value={formData.urDespacho} onChange={e => updateField('urDespacho', e.target.value)}>
                  <option value="">Selecione...</option>
                  {urfs.map(u => <option key={u.code} value={u.code}>{u.code} - {u.name}</option>)}
                </select>
                {errors.urDespacho && <div className="gov-field-error">{errors.urDespacho}</div>}
              </div>
              <div className="gov-field">
                <label className="gov-label gov-label-req">Enquadramento da Operação <Tip text="Código de enquadramento que classifica o tipo de exportação. Ex: 80000 = Exportação normal." /></label>
                <select className="gov-input" value={formData.enquadramento} onChange={e => updateField('enquadramento', e.target.value)}>
                  {enquadramentos.filter(e => e.code.startsWith('8')).map(e => <option key={e.code} value={e.code}>{e.code} - {e.desc}</option>)}
                </select>
              </div>
            </div>

            <div className="section-title" style={{ marginTop: 24 }}>Condições Comerciais</div>
            <div className="gov-form-row cols-3">
              <div className="gov-field">
                <label className="gov-label gov-label-req">País de Destino <Tip text="País para onde a mercadoria será exportada." /></label>
                <select className={`gov-input ${errors.paisDestino ? 'error' : ''}`} value={formData.paisDestino} onChange={e => updateField('paisDestino', e.target.value)}>
                  <option value="">Selecione...</option>
                  {paises.map(p => <option key={p.code} value={p.code}>{p.name}</option>)}
                </select>
                {errors.paisDestino && <div className="gov-field-error">{errors.paisDestino}</div>}
              </div>
              <div className="gov-field">
                <label className="gov-label gov-label-req">Incoterm <Tip text="Termo internacional que define as responsabilidades entre comprador e vendedor (Incoterms 2020)." /></label>
                <select className="gov-input" value={formData.incoterm} onChange={e => updateField('incoterm', e.target.value)}>
                  {incoterms.map(i => <option key={i.sigla} value={i.sigla}>{i.sigla} - {i.nome}</option>)}
                </select>
              </div>
              <div className="gov-field">
                <label className="gov-label gov-label-req">Moeda da Operação <Tip text="Moeda negociada na operação de exportação." /></label>
                <select className="gov-input" value={formData.moeda} onChange={e => updateField('moeda', e.target.value)}>
                  {moedas.map(m => <option key={m.code} value={m.code}>{m.code} - {m.name}</option>)}
                </select>
              </div>
            </div>

            <div className="form-actions">
              <div></div>
              <button className="gov-btn gov-btn-primary gov-btn-lg" onClick={nextStep}>
                Avançar <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===== STEP 2: Nota Fiscal ===== */}
      {step === 2 && (
        <div className="gov-card fade-in">
          <div className="gov-card-header">
            <h3>Passo 2 — Vinculação de Nota Fiscal Eletrônica (NF-e)</h3>
          </div>
          <div className="gov-card-body">
            <div className="gov-alert gov-alert-info">
              <AlertCircle size={16} />
              <span>A DU-E é elaborada com base nas informações da NF-e. Os dados dos produtos serão importados automaticamente da nota fiscal vinculada.</span>
            </div>

            <div className="section-title">Dados da NF-e</div>
            <div className="gov-field">
              <label className="gov-label gov-label-req">Chave de Acesso da NF-e <Tip text="Chave numérica de 44 dígitos que identifica univocamente a NF-e. Pode ser encontrada no DANFE ou no XML." /></label>
              <input className={`gov-input ${errors.chaveNFe ? 'error' : ''}`}
                placeholder="0000 0000 0000 0000 0000 0000 0000 0000 0000 0000 0000"
                value={formData.chaveNFe} onChange={e => updateField('chaveNFe', e.target.value)} maxLength={44} />
              {errors.chaveNFe && <div className="gov-field-error">{errors.chaveNFe}</div>}
              <div className="gov-field-hint">Informe a chave de acesso de 44 dígitos da NF-e de exportação.</div>
            </div>

            <div className="gov-alert gov-alert-warning" style={{ marginTop: 16 }}>
              <AlertCircle size={16} />
              <span>Caso não possua a chave de acesso, preencha os campos abaixo manualmente para gerar a declaração simplificada.</span>
            </div>

            <div className="gov-form-row cols-3" style={{ marginTop: 16 }}>
              <div className="gov-field">
                <label className="gov-label">Número da NF-e</label>
                <input className="gov-input" placeholder="Ex: 000001234"
                  value={formData.nfNumero} onChange={e => updateField('nfNumero', e.target.value)} />
              </div>
              <div className="gov-field">
                <label className="gov-label">Série</label>
                <input className="gov-input" placeholder="Ex: 001"
                  value={formData.nfSerie} onChange={e => updateField('nfSerie', e.target.value)} />
              </div>
              <div className="gov-field">
                <label className="gov-label">Data de Emissão</label>
                <input type="date" className="gov-input"
                  value={formData.nfData} onChange={e => updateField('nfData', e.target.value)} />
              </div>
            </div>

            <div className="gov-form-row cols-2" style={{ marginTop: 8 }}>
              <div className="gov-field">
                <label className="gov-label gov-label-req">CFOP <Tip text="Código Fiscal de Operações e Prestações. Para exportação, começa com '7'. Ex: 7.101 = venda de produção do estabelecimento." /></label>
                <select className="gov-input" value={formData.cfop} onChange={e => updateField('cfop', e.target.value)}>
                  {cfopsExportacao.map(c => <option key={c.code} value={c.code}>{c.code} - {c.desc}</option>)}
                </select>
              </div>
            </div>

            <div className="form-actions">
              <button className="gov-btn gov-btn-secondary" onClick={prevStep}>
                ← Voltar
              </button>
              <button className="gov-btn gov-btn-primary gov-btn-lg" onClick={nextStep}>
                Avançar <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===== STEP 3: Carga ===== */}
      {step === 3 && (
        <div className="gov-card fade-in">
          <div className="gov-card-header">
            <h3>Passo 3 — Informações da Carga</h3>
          </div>
          <div className="gov-card-body">
            <div className="gov-alert gov-alert-info">
              <AlertCircle size={16} />
              <span>A Referência Única da Carga (RUC) deve ser informada. Ela identifica a operação logística vinculada a esta declaração.</span>
            </div>

            <div className="gov-form-row cols-2" style={{ marginTop: 24 }}>
              <div className="gov-field">
                <label className="gov-label gov-label-req">RUC (Referência Única da Carga) <Tip text="Código alfanumérico gerado pelo declarante. Ex: 5BR00000000123" /></label>
                <input className={`gov-input ${errors.ruc ? 'error' : ''}`} placeholder="Ex: 5BR00000000123"
                  value={formData.ruc} onChange={e => updateField('ruc', e.target.value)} maxLength={35} />
                {errors.ruc && <div className="gov-field-error">{errors.ruc}</div>}
              </div>
              <div className="gov-field">
                <label className="gov-label gov-label-req">Via de Transporte <Tip text="Modal que transportará a carga para fora do país." /></label>
                <select className={`gov-input ${errors.viaTransporte ? 'error' : ''}`} value={formData.viaTransporte} onChange={e => updateField('viaTransporte', e.target.value)}>
                  {viasTransporte.map(v => <option key={v.code} value={v.code}>{v.name}</option>)}
                </select>
                {errors.viaTransporte && <div className="gov-field-error">{errors.viaTransporte}</div>}
              </div>
            </div>

            <div className="form-actions">
              <button className="gov-btn gov-btn-secondary" onClick={prevStep}>
                ← Voltar
              </button>
              <button className="gov-btn gov-btn-primary gov-btn-lg" onClick={nextStep}>
                Avançar <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===== STEP 4: Itens / Mercadorias ===== */}
      {step === 4 && (
        <div className="gov-card fade-in">
          <div className="gov-card-header">
            <h3>Passo 4 — Itens da Declaração (Mercadorias)</h3>
            <button className="gov-btn gov-btn-primary gov-btn-sm" onClick={() => setShowItemModal(true)}>
              <Plus size={14} /> Adicionar Item
            </button>
          </div>
          <div className="gov-card-body">
            {errors.itensEmpty && (
              <div className="gov-alert gov-alert-danger">
                <AlertCircle size={16} />
                <span>{errors.itensEmpty}</span>
              </div>
            )}

            {formData.itens.length === 0 ? (
              <div className="gov-empty-state">
                <FileText size={48} />
                <p>Nenhum item adicionado. Clique em "Adicionar Item" para incluir mercadorias.</p>
              </div>
            ) : (
              <>
                {formData.itens.map((item, idx) => (
                  <div key={item.id} className="item-row">
                    <div style={{ fontWeight: 700, color: '#1351B4', fontSize: 14, width: 30 }}>#{idx + 1}</div>
                    <div className="item-info">
                      <div className="item-ncm">{item.ncm}</div>
                      <div className="item-desc">{item.descricao}</div>
                      <div className="item-meta">
                        Qtd: {item.quantidade} {item.unidade} | Peso Líq: {item.pesoLiq} KG | FOB: {parseFloat(item.valorFOB).toLocaleString('pt-BR', { minimumFractionDigits: 2 })} {formData.moeda}
                      </div>
                    </div>
                    <button className="gov-btn gov-btn-sm gov-btn-danger" onClick={() => removeItem(item.id)}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}

                {/* Totals */}
                <div style={{ marginTop: 16, padding: 16, background: '#F0F3F7', borderRadius: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span style={{ fontWeight: 600, color: '#555' }}>Total de Itens:</span>
                    <span style={{ fontWeight: 700 }}>{formData.itens.length}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span style={{ fontWeight: 600, color: '#555' }}>Peso Líquido Total:</span>
                    <span style={{ fontWeight: 700 }}>{formData.itens.reduce((s, i) => s + parseFloat(i.pesoLiq || 0), 0).toLocaleString('pt-BR')} KG</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontWeight: 600, color: '#555' }}>Valor FOB Total:</span>
                    <span style={{ fontWeight: 700, fontSize: 16, color: '#168821' }}>
                      {formData.moeda} {formData.itens.reduce((s, i) => s + parseFloat(i.valorFOB || 0), 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>
              </>
            )}

            <div className="form-actions">
              <button className="gov-btn gov-btn-secondary" onClick={prevStep}>
                ← Voltar
              </button>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="gov-btn gov-btn-outline" onClick={() => {
                  writeJsonStorage(dueDraftStorageKey(activeOperation?.id), { formData, step });
                  setDraftSaved(true);
                  setTimeout(() => setDraftSaved(false), 3000);
                }}>
                  <Save size={14} /> {draftSaved ? '✓ Salvo!' : 'Salvar Rascunho'}
                </button>
                <button className="gov-btn gov-btn-success gov-btn-lg" onClick={registrarDUE}>
                  <Send size={16} /> Registrar DU-E
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===== ADD ITEM MODAL ===== */}
      {showItemModal && (
        <div className="gov-modal-overlay" onClick={() => setShowItemModal(false)}>
          <div className="gov-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 720 }}>
            <div className="gov-modal-header">
              <h3>Adicionar Item à DU-E</h3>
              <button className="gov-modal-close" onClick={() => setShowItemModal(false)}><X size={18} /></button>
            </div>
            <div className="gov-modal-body">
              <div className="gov-form-row cols-2">
                <div className="gov-field">
                  <label className="gov-label gov-label-req">NCM <Tip text="Nomenclatura Comum do MERCOSUL. Código de 8 dígitos que classifica a mercadoria." /></label>
                  <NCMCombobox
                    value={currentItem.ncm}
                    ncmList={getFullNCMList()}
                    error={Boolean(errors.itemNcm)}
                    placeholder="Busque por NCM, produto ou descrição TIPI..."
                    onSelect={(ncm) => {
                      updateItemField('ncm', ncm?.code || '');
                      if (ncm) {
                        updateItemField('descricao', ncm.desc);
                        updateItemField('unidade', ncm.unit || 'KG');
                      }
                    }}
                  />
                  {errors.itemNcm && <div className="gov-field-error">{errors.itemNcm}</div>}
                </div>
                <div className="gov-field">
                  <label className="gov-label">Unidade de Medida</label>
                  <input className="gov-input" value={currentItem.unidade} onChange={e => updateItemField('unidade', e.target.value)} />
                </div>
              </div>
              <div className="gov-field">
                <label className="gov-label gov-label-req">Descrição da Mercadoria <Tip text="Descrição detalhada incluindo marca, modelo, tipo e composição." /></label>
                <textarea className={`gov-input ${errors.itemDesc ? 'error' : ''}`} rows={2} placeholder="Descrição completa da mercadoria"
                  value={currentItem.descricao} onChange={e => updateItemField('descricao', e.target.value)} />
                {errors.itemDesc && <div className="gov-field-error">{errors.itemDesc}</div>}
              </div>
              <div className="gov-field">
                <label className="gov-label">Descrição Complementar</label>
                <textarea className="gov-input" rows={2} placeholder="Informações adicionais (marca, modelo, especificações técnicas...)"
                  value={currentItem.descComplementar} onChange={e => updateItemField('descComplementar', e.target.value)} />
              </div>
              <div className="gov-form-row cols-4">
                <div className="gov-field">
                  <label className="gov-label gov-label-req">Quantidade</label>
                  <input type="number" className={`gov-input ${errors.itemQtd ? 'error' : ''}`} placeholder="0"
                    value={currentItem.quantidade} onChange={e => updateItemField('quantidade', e.target.value)} />
                  {errors.itemQtd && <div className="gov-field-error">{errors.itemQtd}</div>}
                </div>
                <div className="gov-field">
                  <label className="gov-label gov-label-req">Peso Líquido (KG)</label>
                  <input type="number" className={`gov-input ${errors.itemPeso ? 'error' : ''}`} placeholder="0.00"
                    value={currentItem.pesoLiq} onChange={e => updateItemField('pesoLiq', e.target.value)} />
                  {errors.itemPeso && <div className="gov-field-error">{errors.itemPeso}</div>}
                </div>
                <div className="gov-field">
                  <label className="gov-label">Peso Bruto (KG)</label>
                  <input type="number" className="gov-input" placeholder="0.00"
                    value={currentItem.pesoBruto} onChange={e => updateItemField('pesoBruto', e.target.value)} />
                </div>
                <div className="gov-field">
                  <label className="gov-label gov-label-req">Valor FOB <Tip text="Valor da mercadoria na condição FOB, na moeda da operação." /></label>
                  <input type="number" className={`gov-input ${errors.itemValor ? 'error' : ''}`} placeholder="0.00"
                    value={currentItem.valorFOB} onChange={e => updateItemField('valorFOB', e.target.value)} />
                  {errors.itemValor && <div className="gov-field-error">{errors.itemValor}</div>}
                </div>
              </div>
            </div>
            <div className="gov-modal-footer">
              <button className="gov-btn gov-btn-secondary" onClick={() => setShowItemModal(false)}>Cancelar</button>
              <button className="gov-btn gov-btn-primary" onClick={addItem}>
                <Plus size={14} /> Adicionar Item
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===== REGISTRATION SUCCESS MODAL ===== */}
      {registrationModal && (
        <div className="gov-modal-overlay">
          <div className="gov-modal" style={{ maxWidth: 500, textAlign: 'center' }}>
            <div className="gov-modal-body" style={{ padding: 40 }}>
              <CheckCircle2 size={64} color="#168821" style={{ marginBottom: 16 }} />
              <h3 style={{ fontSize: 20, fontWeight: 700, color: '#071D41', marginBottom: 8 }}>
                DU-E Registrada com Sucesso!
              </h3>
              <p style={{ fontSize: 14, color: '#555', marginBottom: 20 }}>
                Sua Declaração Única de Exportação foi registrada no sistema.
              </p>
              <div style={{ background: '#E0EDFF', padding: 16, borderRadius: 8, marginBottom: 24 }}>
                <div style={{ fontSize: 12, color: '#555', marginBottom: 4 }}>Número da DU-E:</div>
                <div style={{ fontSize: 24, fontWeight: 800, fontFamily: 'monospace', color: '#1351B4' }}>
                  {registrationModal}
                </div>
              </div>
              <button className="gov-btn gov-btn-primary gov-btn-lg" onClick={closeRegistration}>
                Ir para Lista de DU-Es
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
