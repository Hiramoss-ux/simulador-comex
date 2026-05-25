import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, CreditCard, Download, FileText, Plus, Trash2, XCircle } from 'lucide-react';
import { incoterms, moedas } from '../data/comexReferenceData';
import { exportSimplePdf, pdfFormatters } from '../utils/pdfExport';

const DEFAULT_DOCUMENTS = [
  'Commercial Invoice',
  'Packing List',
  'Bill of Lading / Air Waybill',
  'Certificado de Origem',
  'Apolice de Seguro',
];

const STATUS_OPTIONS = [
  { code: 'ABERTA', label: 'Aberta' },
  { code: 'AVISADA', label: 'Avisada' },
  { code: 'EMBARQUE', label: 'Mercadoria embarcada' },
  { code: 'DOCUMENTOS_APRESENTADOS', label: 'Documentos apresentados' },
  { code: 'PAGA', label: 'Paga' },
  { code: 'DISCREPANCIA', label: 'Com discrepancia' },
  { code: 'RECUSADA', label: 'Recusada' },
];

function addDays(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

function generateLCNumber() {
  const year = new Date().getFullYear();
  const seq = String(Math.floor(100000 + Math.random() * 899999));
  return `LC-${year}-${seq}`;
}

function getValueSource(activeOperation) {
  const docs = activeOperation?.documentos || {};
  return docs.purchaseOrder || docs.proforma || docs.invoice || docs.notaFiscal || {};
}

function getTotalFromSource(source) {
  return Number(source.valorTotal || source.valorNota || source.valorProdutos || 0);
}

function buildInitialForm(activeOperation, activeEmpresa, activeEmpresaExterior) {
  const docs = activeOperation?.documentos || {};
  const saved = docs.cartaCredito;
  const source = getValueSource(activeOperation);
  const empresaBR = activeEmpresa || activeOperation?.empresaBR;
  const empresaExterior = activeEmpresaExterior || activeOperation?.empresaExterior;
  const isImport = activeOperation?.tipo === 'IMPORTACAO';

  if (saved) {
    return {
      ...saved,
      documentosExigidos: Array.isArray(saved.documentosExigidos) ? saved.documentosExigidos : DEFAULT_DOCUMENTS,
    };
  }

  return {
    numero: generateLCNumber(),
    status: 'ABERTA',
    tipo: 'IRREVOGAVEL',
    dataAbertura: new Date().toISOString().slice(0, 10),
    validade: addDays(90),
    aplicante: isImport ? empresaBR?.razaoSocial || '' : empresaExterior?.nome || '',
    beneficiario: isImport ? empresaExterior?.nome || '' : empresaBR?.razaoSocial || '',
    bancoEmissor: isImport ? 'Banco do Brasil S.A.' : 'Banco estrangeiro emissor',
    bancoAvisador: isImport ? 'Banco avisador no exterior' : 'Banco do Brasil S.A.',
    moeda: source.moeda || 'USD',
    valor: getTotalFromSource(source) || '',
    tolerancia: '10',
    incoterm: source.incoterm || 'FOB',
    embarqueAte: addDays(60),
    localEmbarque: source.localEmbarque || '',
    localDestino: source.localEntrega || source.localDestino || empresaExterior?.pais || '',
    documentosExigidos: DEFAULT_DOCUMENTS,
    discrepancias: '',
    observacoes: 'Carta de crédito de prática operacional com base na operação ativa. Regras inspiradas na UCP 600.',
    referenciaComercial: source.numero || '',
  };
}

function validateForm(formData) {
  const errors = {};
  if (!formData.aplicante) errors.aplicante = 'Informe o aplicante';
  if (!formData.beneficiario) errors.beneficiario = 'Informe o beneficiario';
  if (!formData.bancoEmissor) errors.bancoEmissor = 'Informe o banco emissor';
  if (!formData.bancoAvisador) errors.bancoAvisador = 'Informe o banco avisador';
  if (!Number(formData.valor || 0)) errors.valor = 'Informe o valor';
  if (!formData.validade) errors.validade = 'Informe a validade';
  if (!formData.documentosExigidos?.length) errors.documentosExigidos = 'Informe pelo menos um documento exigido';
  return errors;
}

function StatusBadge({ status }) {
  const classes = {
    ABERTA: 'gov-badge-info',
    AVISADA: 'gov-badge-purple',
    EMBARQUE: 'gov-badge-warning',
    DOCUMENTOS_APRESENTADOS: 'gov-badge-warning',
    PAGA: 'gov-badge-success',
    DISCREPANCIA: 'gov-badge-danger',
    RECUSADA: 'gov-badge-danger',
  };
  const label = STATUS_OPTIONS.find(item => item.code === status)?.label || status;
  return <span className={`gov-badge ${classes[status] || 'gov-badge-neutral'}`}>{label}</span>;
}

export default function CartaCreditoModule({
  activeEmpresa,
  activeEmpresaExterior,
  activeOperation,
  saveDocument,
  addOperationEvent,
}) {
  const [formData, setFormData] = useState(() => buildInitialForm(activeOperation, activeEmpresa, activeEmpresaExterior));
  const [errors, setErrors] = useState({});
  const [savedMessage, setSavedMessage] = useState('');

  useEffect(() => {
    setFormData(buildInitialForm(activeOperation, activeEmpresa, activeEmpresaExterior));
    setErrors({});
    setSavedMessage('');
  }, [activeOperation?.id, activeEmpresa, activeEmpresaExterior]);

  const totalRange = useMemo(() => {
    const valor = Number(formData.valor || 0);
    const tolerancia = Number(formData.tolerancia || 0) / 100;
    return {
      min: valor * (1 - tolerancia),
      max: valor * (1 + tolerancia),
    };
  }, [formData.valor, formData.tolerancia]);

  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setErrors(prev => ({ ...prev, [field]: undefined }));
  };

  const toggleDocument = (documentName) => {
    setFormData(prev => {
      const current = prev.documentosExigidos || [];
      const exists = current.includes(documentName);
      return {
        ...prev,
        documentosExigidos: exists
          ? current.filter(item => item !== documentName)
          : [...current, documentName],
      };
    });
  };

  const addCustomDocument = () => {
    const doc = window.prompt('Informe o documento exigido na L/C:');
    if (!doc) return;
    setFormData(prev => ({
      ...prev,
      documentosExigidos: [...new Set([...(prev.documentosExigidos || []), doc])],
    }));
  };

  const removeDocument = (documentName) => {
    setFormData(prev => ({
      ...prev,
      documentosExigidos: (prev.documentosExigidos || []).filter(item => item !== documentName),
    }));
  };

  const saveLC = (nextStatus = formData.status) => {
    const validationErrors = validateForm(formData);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    const cartaCredito = {
      ...formData,
      status: nextStatus,
      valor: Number(formData.valor || 0),
      tolerancia: Number(formData.tolerancia || 0),
      valorMinimo: totalRange.min,
      valorMaximo: totalRange.max,
      operationId: activeOperation?.id || null,
    };

    saveDocument?.('cartaCredito', cartaCredito);
    addOperationEvent?.({
      tipo: 'FINANCEIRO',
      descricao: `Carta de crédito ${cartaCredito.numero} salva com status ${nextStatus} na operação ${activeOperation?.id || 'atual'}.`,
    });
    setFormData(cartaCredito);
    setSavedMessage(`Carta de crédito ${cartaCredito.numero} salva com status ${nextStatus}.`);
  };

  const exportCartaCreditoPdf = () => {
    const validationErrors = validateForm(formData);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    exportSimplePdf({
      filename: `carta-credito-${formData.numero}.pdf`,
      title: 'LETTER OF CREDIT',
      subtitle: 'Carta de crédito de prática operacional inspirada em conceitos UCP 600.',
      metadata: [
        { label: 'Número', value: formData.numero },
        { label: 'Tipo', value: formData.tipo },
        { label: 'Status', value: formData.status },
        { label: 'Operação', value: activeOperation?.id || '-' },
      ],
      sections: [
        {
          title: 'Partes e bancos',
          rows: [
            { label: 'Aplicante', value: formData.aplicante },
            { label: 'Beneficiario', value: formData.beneficiario },
            { label: 'Banco emissor', value: formData.bancoEmissor },
            { label: 'Banco avisador', value: formData.bancoAvisador },
          ],
        },
        {
          title: 'Valor e condições',
          rows: [
            { label: 'Data abertura', value: formData.dataAbertura },
            { label: 'Validade', value: formData.validade },
            { label: 'Embarque ate', value: formData.embarqueAte },
            { label: 'Referencia comercial', value: formData.referenciaComercial },
            { label: 'Moeda', value: formData.moeda },
            { label: 'Valor', value: pdfFormatters.money(formData.valor, formData.moeda) },
            { label: 'Tolerancia', value: `${formData.tolerancia || 0}%` },
            { label: 'Incoterm', value: formData.incoterm },
            { label: 'Local embarque', value: formData.localEmbarque },
            { label: 'Local destino', value: formData.localDestino },
          ],
        },
      ],
      tables: [
        {
          title: 'Documentos exigidos',
          columns: [
            { key: 'idx', label: '#', width: 5 },
            { key: 'documento', label: 'Documento', width: 78 },
          ],
          rows: (formData.documentosExigidos || []).map((documento, index) => ({
            idx: String(index + 1),
            documento,
          })),
        },
      ],
      notes: [
        formData.discrepancias ? `Discrepâncias: ${formData.discrepancias}` : 'Sem discrepâncias registradas.',
        formData.observacoes || 'Documento gerado para prática operacional.',
      ],
    });
  };

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#071D41' }}>Carta de Credito (L/C)</h2>
          <p style={{ fontSize: 13, color: '#888', marginTop: 4 }}>
            Simule abertura, aviso, apresentação de documentos, discrepâncias e pagamento em carta de crédito.
          </p>
          {activeOperation && (
            <div style={{ fontSize: 12, color: '#555', marginTop: 6 }}>
              Operação vinculada: <strong>{activeOperation.id}</strong> ({activeOperation.tipo})
            </div>
          )}
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          <button className="gov-btn gov-btn-primary gov-btn-lg" onClick={() => saveLC(formData.status)}>
            <FileText size={16} /> Salvar L/C
          </button>
          <button className="gov-btn gov-btn-outline gov-btn-lg" onClick={exportCartaCreditoPdf}>
            <Download size={16} /> Exportar PDF
          </button>
          <button className="gov-btn gov-btn-success gov-btn-lg" onClick={() => saveLC('PAGA')}>
            <CheckCircle2 size={16} /> Marcar Paga
          </button>
          <button className="gov-btn gov-btn-danger gov-btn-lg" onClick={() => saveLC('DISCREPANCIA')}>
            <XCircle size={16} /> Discrepancia
          </button>
        </div>
      </div>

      {savedMessage && (
        <div className="gov-alert gov-alert-success" style={{ marginBottom: 16 }}>
          <CheckCircle2 size={16} />
          <span>{savedMessage}</span>
        </div>
      )}

      <div className="gov-card" style={{ marginBottom: 16 }}>
        <div className="gov-card-header">
          <h3>Dados da L/C</h3>
          <StatusBadge status={formData.status} />
        </div>
        <div className="gov-card-body">
          <div className="gov-form-row cols-4">
            <div className="gov-field">
              <label className="gov-label">Número</label>
              <input className="gov-input" value={formData.numero} onChange={e => updateField('numero', e.target.value)} />
            </div>
            <div className="gov-field">
              <label className="gov-label">Tipo</label>
              <select className="gov-input" value={formData.tipo} onChange={e => updateField('tipo', e.target.value)}>
                <option value="IRREVOGAVEL">Irrevogavel</option>
                <option value="TRANSFERIVEL">Transferivel</option>
                <option value="CONFIRMADA">Confirmada</option>
                <option value="STANDBY">Standby</option>
              </select>
            </div>
            <div className="gov-field">
              <label className="gov-label">Status</label>
              <select className="gov-input" value={formData.status} onChange={e => updateField('status', e.target.value)}>
                {STATUS_OPTIONS.map(item => <option key={item.code} value={item.code}>{item.label}</option>)}
              </select>
            </div>
            <div className="gov-field">
              <label className="gov-label">Referencia comercial</label>
              <input className="gov-input" value={formData.referenciaComercial} onChange={e => updateField('referenciaComercial', e.target.value)} placeholder="PO/PF/Invoice" />
            </div>
          </div>

          <div className="gov-form-row cols-4" style={{ marginTop: 12 }}>
            <div className="gov-field">
              <label className="gov-label">Data abertura</label>
              <input type="date" className="gov-input" value={formData.dataAbertura} onChange={e => updateField('dataAbertura', e.target.value)} />
            </div>
            <div className="gov-field">
              <label className="gov-label gov-label-req">Validade</label>
              <input type="date" className={`gov-input ${errors.validade ? 'error' : ''}`} value={formData.validade} onChange={e => updateField('validade', e.target.value)} />
              {errors.validade && <div className="gov-field-error">{errors.validade}</div>}
            </div>
            <div className="gov-field">
              <label className="gov-label">Embarque ate</label>
              <input type="date" className="gov-input" value={formData.embarqueAte} onChange={e => updateField('embarqueAte', e.target.value)} />
            </div>
            <div className="gov-field">
              <label className="gov-label">Incoterm</label>
              <select className="gov-input" value={formData.incoterm} onChange={e => updateField('incoterm', e.target.value)}>
                {incoterms.map(item => <option key={item.sigla} value={item.sigla}>{item.sigla} - {item.nome}</option>)}
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="gov-card" style={{ marginBottom: 16 }}>
        <div className="gov-card-header">
          <h3>Partes e bancos</h3>
        </div>
        <div className="gov-card-body">
          <div className="gov-form-row cols-2">
            <div className="gov-field">
              <label className="gov-label gov-label-req">Aplicante</label>
              <input className={`gov-input ${errors.aplicante ? 'error' : ''}`} value={formData.aplicante} onChange={e => updateField('aplicante', e.target.value)} />
              {errors.aplicante && <div className="gov-field-error">{errors.aplicante}</div>}
            </div>
            <div className="gov-field">
              <label className="gov-label gov-label-req">Beneficiario</label>
              <input className={`gov-input ${errors.beneficiario ? 'error' : ''}`} value={formData.beneficiario} onChange={e => updateField('beneficiario', e.target.value)} />
              {errors.beneficiario && <div className="gov-field-error">{errors.beneficiario}</div>}
            </div>
          </div>
          <div className="gov-form-row cols-2" style={{ marginTop: 12 }}>
            <div className="gov-field">
              <label className="gov-label gov-label-req">Banco emissor</label>
              <input className={`gov-input ${errors.bancoEmissor ? 'error' : ''}`} value={formData.bancoEmissor} onChange={e => updateField('bancoEmissor', e.target.value)} />
              {errors.bancoEmissor && <div className="gov-field-error">{errors.bancoEmissor}</div>}
            </div>
            <div className="gov-field">
              <label className="gov-label gov-label-req">Banco avisador</label>
              <input className={`gov-input ${errors.bancoAvisador ? 'error' : ''}`} value={formData.bancoAvisador} onChange={e => updateField('bancoAvisador', e.target.value)} />
              {errors.bancoAvisador && <div className="gov-field-error">{errors.bancoAvisador}</div>}
            </div>
          </div>
        </div>
      </div>

      <div className="gov-card" style={{ marginBottom: 16 }}>
        <div className="gov-card-header">
          <h3>Valor e condições</h3>
        </div>
        <div className="gov-card-body">
          <div className="gov-form-row cols-4">
            <div className="gov-field">
              <label className="gov-label">Moeda</label>
              <select className="gov-input" value={formData.moeda} onChange={e => updateField('moeda', e.target.value)}>
                {moedas.map(moeda => <option key={moeda.code} value={moeda.code}>{moeda.code} - {moeda.name}</option>)}
              </select>
            </div>
            <div className="gov-field">
              <label className="gov-label gov-label-req">Valor</label>
              <input type="number" className={`gov-input ${errors.valor ? 'error' : ''}`} value={formData.valor} onChange={e => updateField('valor', e.target.value)} />
              {errors.valor && <div className="gov-field-error">{errors.valor}</div>}
            </div>
            <div className="gov-field">
              <label className="gov-label">Tolerancia (%)</label>
              <input type="number" className="gov-input" value={formData.tolerancia} onChange={e => updateField('tolerancia', e.target.value)} />
            </div>
            <div className="gov-field">
              <label className="gov-label">Faixa permitida</label>
              <div style={{ padding: '10px 12px', border: '1px solid #D4D9E0', borderRadius: 8, background: '#F8FAFB', fontSize: 12, fontWeight: 700 }}>
                {formData.moeda} {totalRange.min.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} a {totalRange.max.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </div>
            </div>
          </div>
          <div className="gov-form-row cols-2" style={{ marginTop: 12 }}>
            <div className="gov-field">
              <label className="gov-label">Local de embarque</label>
              <input className="gov-input" value={formData.localEmbarque} onChange={e => updateField('localEmbarque', e.target.value)} />
            </div>
            <div className="gov-field">
              <label className="gov-label">Local de destino</label>
              <input className="gov-input" value={formData.localDestino} onChange={e => updateField('localDestino', e.target.value)} />
            </div>
          </div>
        </div>
      </div>

      <div className="gov-card" style={{ marginBottom: 16 }}>
        <div className="gov-card-header">
          <h3>Documentos exigidos</h3>
          <button className="gov-btn gov-btn-sm gov-btn-outline" onClick={addCustomDocument}>
            <Plus size={14} /> Adicionar documento
          </button>
        </div>
        <div className="gov-card-body">
          {errors.documentosExigidos && (
            <div className="gov-alert gov-alert-danger" style={{ marginBottom: 12 }}>
              <FileText size={16} />
              <span>{errors.documentosExigidos}</span>
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
            {[...new Set([...DEFAULT_DOCUMENTS, ...(formData.documentosExigidos || [])])].map(documentName => {
              const checked = (formData.documentosExigidos || []).includes(documentName);
              return (
                <label key={documentName} className="gov-card" style={{ padding: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <input type="checkbox" checked={checked} onChange={() => toggleDocument(documentName)} />
                  <span style={{ flex: 1, fontSize: 13, fontWeight: 600 }}>{documentName}</span>
                  {!DEFAULT_DOCUMENTS.includes(documentName) && (
                    <button type="button" className="gov-btn gov-btn-sm gov-btn-danger" onClick={(event) => { event.preventDefault(); removeDocument(documentName); }}>
                      <Trash2 size={12} />
                    </button>
                  )}
                </label>
              );
            })}
          </div>
        </div>
      </div>

      <div className="gov-card">
        <div className="gov-card-header">
          <h3>Resumo operacional</h3>
          <CreditCard size={18} color="#1351B4" />
        </div>
        <div className="gov-card-body">
          <div style={{ border: '2px solid #071D41', borderRadius: 8, padding: 24, background: 'white' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, borderBottom: '2px solid #071D41', paddingBottom: 12, marginBottom: 16 }}>
              <div>
                <div style={{ fontSize: 22, fontWeight: 900, color: '#071D41' }}>LETTER OF CREDIT</div>
                <div style={{ fontSize: 12, color: '#555' }}>Fluxo operacional baseado em conceitos UCP 600</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontFamily: 'monospace', fontWeight: 800 }}>{formData.numero}</div>
                <StatusBadge status={formData.status} />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, fontSize: 13, marginBottom: 16 }}>
              <div><strong>Applicant:</strong><br />{formData.aplicante || '-'}</div>
              <div><strong>Beneficiary:</strong><br />{formData.beneficiario || '-'}</div>
              <div><strong>Issuing Bank:</strong><br />{formData.bancoEmissor || '-'}</div>
              <div><strong>Advising Bank:</strong><br />{formData.bancoAvisador || '-'}</div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, marginBottom: 16 }}>
              <div><strong>Amount:</strong><br />{formData.moeda} {Number(formData.valor || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</div>
              <div><strong>Tolerance:</strong><br />+/- {formData.tolerancia || 0}%</div>
              <div><strong>Expiry:</strong><br />{formData.validade}</div>
              <div><strong>Latest Shipment:</strong><br />{formData.embarqueAte}</div>
            </div>

            <div style={{ marginTop: 16 }}>
              <strong>Required documents</strong>
              <ul style={{ marginTop: 8, paddingLeft: 18 }}>
                {(formData.documentosExigidos || []).map(documentName => (
                  <li key={documentName}>{documentName}</li>
                ))}
              </ul>
            </div>

            <div style={{ marginTop: 16 }}>
              <label className="gov-label">Discrepancias / observacoes</label>
              <textarea className="gov-input" rows={3} value={formData.discrepancias || formData.observacoes} onChange={e => updateField('discrepancias', e.target.value)} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
