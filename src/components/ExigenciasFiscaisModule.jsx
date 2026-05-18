import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Download, FileText, Plus, Save, ShieldAlert, XCircle } from 'lucide-react';
import { buildFiscalFindings, buildFiscalRequirementDraft } from '../utils/fiscalAnalysis';
import { exportSimplePdf } from '../utils/pdfExport';

const STATUS_OPTIONS = [
  { code: 'ABERTA', label: 'Aberta', badge: 'gov-badge-warning' },
  { code: 'RESPONDIDA', label: 'Respondida', badge: 'gov-badge-info' },
  { code: 'BAIXADA', label: 'Baixada / deferida', badge: 'gov-badge-success' },
  { code: 'INDEFERIDA', label: 'Indeferida', badge: 'gov-badge-danger' },
  { code: 'CANCELADA', label: 'Cancelada', badge: 'gov-badge-neutral' },
];

function getStatusMeta(status) {
  return STATUS_OPTIONS.find(item => item.code === status) || STATUS_OPTIONS[0];
}

function generateRequirementNumber() {
  const year = new Date().getFullYear();
  const seq = String(Math.floor(10000 + Math.random() * 89999));
  return `EXF-${year}-${seq}`;
}

function addBusinessDays(days) {
  const date = new Date();
  let remaining = days;
  while (remaining > 0) {
    date.setDate(date.getDate() + 1);
    const day = date.getDay();
    if (day !== 0 && day !== 6) remaining -= 1;
  }
  return date.toISOString().slice(0, 10);
}

function getReference(operation) {
  const docs = operation?.documentos || {};
  return docs.duimp?.numero || docs.due?.numero || docs.di?.numero || operation?.id || 'operacao atual';
}

function getSavedRequirements(activeOperation) {
  const saved = activeOperation?.documentos?.exigenciasFiscais;
  return Array.isArray(saved) ? saved : [];
}

function buildRequirementFromFindings(activeOperation) {
  const draft = buildFiscalRequirementDraft(activeOperation);
  const findings = draft.findings || buildFiscalFindings(activeOperation);

  return {
    id: `exf-${Date.now()}`,
    numero: generateRequirementNumber(),
    status: 'ABERTA',
    dataAbertura: new Date().toISOString().slice(0, 10),
    prazoResposta: addBusinessDays(5),
    documentoReferencia: getReference(activeOperation),
    autoridade: 'Dra. Patricia Oliveira - Auditora-Fiscal do exercício',
    canal: activeOperation?.documentos?.duimp?.canal || 'N/D',
    fundamento: 'Conferência aduaneira de prática operacional.',
    itens: findings.slice(0, 5).map((finding, index) => ({
      id: `${Date.now()}-${index}`,
      severidade: finding.severity,
      titulo: finding.title,
      detalhe: finding.detail,
      exigencia: finding.requirement,
      modulo: finding.module,
    })),
    minuta: draft.message,
    respostaDeclarante: '',
    documentosApresentados: '',
    decisaoFiscal: '',
    dataResposta: '',
    dataBaixa: '',
    operationId: activeOperation?.id || null,
    createdAt: new Date().toISOString(),
  };
}

function validateRequirement(requirement) {
  const errors = {};
  if (!requirement.numero) errors.numero = 'Informe o numero da exigencia';
  if (!requirement.documentoReferencia) errors.documentoReferencia = 'Informe o documento de referencia';
  if (!Array.isArray(requirement.itens) || requirement.itens.length === 0) {
    errors.itens = 'Inclua ao menos um item de exigencia';
  }
  return errors;
}

function buildPdf(requirement, activeOperation) {
  return {
    filename: `exigencia-fiscal-${requirement.numero}.pdf`,
    title: 'INTIMACAO / EXIGENCIA FISCAL SIMULADA',
    subtitle: 'Simulação documental gerada no Simulador COMEX.',
    metadata: [
      { label: 'Numero', value: requirement.numero },
      { label: 'Status', value: getStatusMeta(requirement.status).label },
      { label: 'Operacao', value: activeOperation?.id || '-' },
      { label: 'Documento referencia', value: requirement.documentoReferencia },
      { label: 'Prazo resposta', value: requirement.prazoResposta },
    ],
    sections: [
      {
        title: 'Autoridade e fundamento',
        rows: [
          { label: 'Autoridade', value: requirement.autoridade },
          { label: 'Canal', value: requirement.canal },
          { label: 'Fundamento', value: requirement.fundamento },
        ],
      },
      {
        title: 'Resposta do declarante',
        rows: [
          { label: 'Data resposta', value: requirement.dataResposta || '-' },
          { label: 'Documentos apresentados', value: requirement.documentosApresentados || '-' },
          { label: 'Resposta', value: requirement.respostaDeclarante || '-' },
        ],
      },
      {
        title: 'Decisao fiscal',
        rows: [
          { label: 'Data baixa', value: requirement.dataBaixa || '-' },
          { label: 'Decisao', value: requirement.decisaoFiscal || '-' },
        ],
      },
    ],
    tables: [
      {
        title: 'Itens de exigencia',
        columns: [
          { key: 'severidade', label: 'Sev', width: 8 },
          { key: 'titulo', label: 'Titulo', width: 28 },
          { key: 'exigencia', label: 'Exigencia', width: 56 },
        ],
        rows: requirement.itens || [],
      },
    ],
    notes: [
      'Prazo de prática: 5 dias úteis, salvo ajuste manual no formulário.',
      'Documento gerado para prática operacional no Simulador COMEX.',
    ],
  };
}

export default function ExigenciasFiscaisModule({
  activeOperation,
  saveDocument,
  addOperationEvent,
  navigateTo,
}) {
  const savedRequirements = getSavedRequirements(activeOperation);
  const [requirements, setRequirements] = useState(savedRequirements);
  const [selectedId, setSelectedId] = useState(savedRequirements[0]?.id || '');
  const [formData, setFormData] = useState(() => savedRequirements[0] || buildRequirementFromFindings(activeOperation));
  const [errors, setErrors] = useState({});
  const [savedMessage, setSavedMessage] = useState('');

  useEffect(() => {
    const nextSaved = getSavedRequirements(activeOperation);
    setRequirements(nextSaved);
    setSelectedId(nextSaved[0]?.id || '');
    setFormData(nextSaved[0] || buildRequirementFromFindings(activeOperation));
    setErrors({});
    setSavedMessage('');
  }, [activeOperation?.id]);

  const fiscalFindings = useMemo(() => buildFiscalFindings(activeOperation), [activeOperation]);
  const openCount = requirements.filter(item => ['ABERTA', 'RESPONDIDA'].includes(item.status)).length;

  const persistRequirements = (nextRequirements, eventDescription) => {
    setRequirements(nextRequirements);
    saveDocument?.('exigenciasFiscais', nextRequirements);
    if (eventDescription) {
      addOperationEvent?.({
        tipo: 'EXIGENCIA',
        descricao: eventDescription,
      });
    }
  };

  const selectRequirement = (requirement) => {
    setSelectedId(requirement.id);
    setFormData(requirement);
    setErrors({});
    setSavedMessage('');
  };

  const createRequirement = () => {
    const next = buildRequirementFromFindings(activeOperation);
    setSelectedId(next.id);
    setFormData(next);
    setErrors({});
    setSavedMessage('Nova exigencia gerada a partir dos achados fiscais atuais.');
  };

  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setErrors(prev => ({ ...prev, [field]: undefined }));
    setSavedMessage('');
  };

  const updateItem = (itemId, field, value) => {
    setFormData(prev => ({
      ...prev,
      itens: prev.itens.map(item => item.id === itemId ? { ...item, [field]: value } : item),
    }));
  };

  const saveRequirement = (status = formData.status) => {
    const next = {
      ...formData,
      status,
      updatedAt: new Date().toISOString(),
      dataResposta: status === 'RESPONDIDA' && !formData.dataResposta
        ? new Date().toISOString().slice(0, 10)
        : formData.dataResposta,
      dataBaixa: ['BAIXADA', 'INDEFERIDA', 'CANCELADA'].includes(status) && !formData.dataBaixa
        ? new Date().toISOString().slice(0, 10)
        : formData.dataBaixa,
    };

    const validationErrors = validateRequirement(next);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    const withoutCurrent = requirements.filter(item => item.id !== next.id);
    const nextRequirements = [next, ...withoutCurrent];
    setFormData(next);
    setSelectedId(next.id);
    persistRequirements(nextRequirements, `Exigencia fiscal ${next.numero} salva com status ${status}.`);
    setSavedMessage(`Exigencia ${next.numero} salva com status ${getStatusMeta(status).label}.`);
  };

  const exportPdf = () => {
    const validationErrors = validateRequirement(formData);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;
    exportSimplePdf(buildPdf(formData, activeOperation));
  };

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, marginBottom: 20, flexWrap: 'wrap' }}>
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#071D41' }}>Exigencias Fiscais</h2>
          <p style={{ fontSize: 13, color: '#666', marginTop: 4 }}>
            Gere exigências de prática, registre resposta do declarante e baixe a exigência fiscal.
          </p>
          {activeOperation && (
            <div style={{ fontSize: 12, color: '#555', marginTop: 6 }}>
              Operacao vinculada: <strong>{activeOperation.id}</strong> ({activeOperation.tipo})
            </div>
          )}
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          <button className="gov-btn gov-btn-outline gov-btn-lg" onClick={createRequirement}>
            <Plus size={16} /> Gerar exigencia
          </button>
          <button className="gov-btn gov-btn-primary gov-btn-lg" onClick={() => saveRequirement('ABERTA')}>
            <Save size={16} /> Salvar
          </button>
          <button className="gov-btn gov-btn-outline gov-btn-lg" onClick={exportPdf}>
            <Download size={16} /> Exportar PDF
          </button>
        </div>
      </div>

      {savedMessage && (
        <div className="gov-alert gov-alert-success">
          <CheckCircle2 size={16} />
          <span>{savedMessage}</span>
        </div>
      )}

      <div className="gov-alert gov-alert-warning">
        <AlertTriangle size={16} />
        <span>
          Exigências fiscais neste módulo são geradas para prática operacional. Em operações reais,
          a intimacao deve ser acompanhada nos canais oficiais e respondida conforme a legislacao vigente.
        </span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(260px, 0.9fr) minmax(0, 2fr)', gap: 16, alignItems: 'start' }}>
        <div style={{ display: 'grid', gap: 16 }}>
          <div className="gov-card">
            <div className="gov-card-header">
              <h3>Historico</h3>
              <span className="gov-badge gov-badge-warning">{openCount} aberta(s)</span>
            </div>
            <div className="gov-card-body" style={{ display: 'grid', gap: 8 }}>
              {requirements.length === 0 ? (
                <div style={{ color: '#666', fontSize: 13 }}>Nenhuma exigencia salva ainda.</div>
              ) : (
                requirements.map(requirement => {
                  const status = getStatusMeta(requirement.status);
                  return (
                    <button
                      key={requirement.id}
                      type="button"
                      onClick={() => selectRequirement(requirement)}
                      className="gov-card"
                      style={{
                        padding: 12,
                        textAlign: 'left',
                        cursor: 'pointer',
                        borderColor: selectedId === requirement.id ? '#1351B4' : undefined,
                        background: selectedId === requirement.id ? '#F0F6FF' : 'white',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 6 }}>
                        <strong style={{ color: '#071D41', fontSize: 13 }}>{requirement.numero}</strong>
                        <span className={`gov-badge ${status.badge}`}>{status.label}</span>
                      </div>
                      <div style={{ fontSize: 12, color: '#555' }}>{requirement.documentoReferencia}</div>
                      <div style={{ fontSize: 11, color: '#888', marginTop: 4 }}>Prazo: {requirement.prazoResposta}</div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          <div className="gov-card">
            <div className="gov-card-header">
              <h3>Achados atuais</h3>
              <ShieldAlert size={18} color="#E52207" />
            </div>
            <div className="gov-card-body" style={{ display: 'grid', gap: 8 }}>
              {fiscalFindings.slice(0, 5).map(finding => (
                <div key={`${finding.title}-${finding.module}`} style={{ fontSize: 12, borderLeft: '3px solid #E52207', paddingLeft: 10 }}>
                  <strong>{finding.severity} - {finding.title}</strong>
                  <div style={{ color: '#555', marginTop: 2 }}>{finding.detail}</div>
                  {finding.module && (
                    <button
                      type="button"
                      className="gov-btn gov-btn-sm gov-btn-outline"
                      style={{ marginTop: 6 }}
                      onClick={() => navigateTo?.(finding.module)}
                    >
                      Abrir modulo
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', gap: 16 }}>
          <div className="gov-card">
            <div className="gov-card-header">
              <h3>Documento de exigencia</h3>
              <span className={`gov-badge ${getStatusMeta(formData.status).badge}`}>{getStatusMeta(formData.status).label}</span>
            </div>
            <div className="gov-card-body">
              <div className="gov-form-row cols-4">
                <div className="gov-field">
                  <label className="gov-label gov-label-req">Numero</label>
                  <input className={`gov-input ${errors.numero ? 'error' : ''}`} value={formData.numero} onChange={e => updateField('numero', e.target.value)} />
                  {errors.numero && <div className="gov-field-error">{errors.numero}</div>}
                </div>
                <div className="gov-field">
                  <label className="gov-label">Status</label>
                  <select className="gov-input" value={formData.status} onChange={e => updateField('status', e.target.value)}>
                    {STATUS_OPTIONS.map(status => <option key={status.code} value={status.code}>{status.label}</option>)}
                  </select>
                </div>
                <div className="gov-field">
                  <label className="gov-label">Data abertura</label>
                  <input type="date" className="gov-input" value={formData.dataAbertura} onChange={e => updateField('dataAbertura', e.target.value)} />
                </div>
                <div className="gov-field">
                  <label className="gov-label">Prazo resposta</label>
                  <input type="date" className="gov-input" value={formData.prazoResposta} onChange={e => updateField('prazoResposta', e.target.value)} />
                </div>
              </div>

              <div className="gov-form-row cols-3">
                <div className="gov-field">
                  <label className="gov-label gov-label-req">Documento referencia</label>
                  <input className={`gov-input ${errors.documentoReferencia ? 'error' : ''}`} value={formData.documentoReferencia} onChange={e => updateField('documentoReferencia', e.target.value)} />
                  {errors.documentoReferencia && <div className="gov-field-error">{errors.documentoReferencia}</div>}
                </div>
                <div className="gov-field">
                  <label className="gov-label">Canal</label>
                  <input className="gov-input" value={formData.canal} onChange={e => updateField('canal', e.target.value)} />
                </div>
                <div className="gov-field">
                  <label className="gov-label">Autoridade</label>
                  <input className="gov-input" value={formData.autoridade} onChange={e => updateField('autoridade', e.target.value)} />
                </div>
              </div>

              <div className="gov-field">
                <label className="gov-label">Fundamento</label>
                <textarea className="gov-input" rows={2} value={formData.fundamento} onChange={e => updateField('fundamento', e.target.value)} />
              </div>
            </div>
          </div>

          <div className="gov-card">
            <div className="gov-card-header">
              <h3>Itens intimados</h3>
              {errors.itens && <span className="gov-badge gov-badge-danger">{errors.itens}</span>}
            </div>
            <div className="gov-card-body" style={{ display: 'grid', gap: 12 }}>
              {(formData.itens || []).map((item, index) => (
                <div key={item.id} className="gov-card" style={{ padding: 14, background: '#F8FAFB' }}>
                  <div className="gov-form-row cols-3">
                    <div className="gov-field">
                      <label className="gov-label">Severidade</label>
                      <input className="gov-input" value={item.severidade} onChange={e => updateItem(item.id, 'severidade', e.target.value)} />
                    </div>
                    <div className="gov-field">
                      <label className="gov-label">Modulo</label>
                      <input className="gov-input" value={item.modulo} onChange={e => updateItem(item.id, 'modulo', e.target.value)} />
                    </div>
                    <div className="gov-field">
                      <label className="gov-label">Item</label>
                      <div style={{ paddingTop: 9, fontSize: 13, fontWeight: 700 }}>#{index + 1}</div>
                    </div>
                  </div>
                  <div className="gov-field">
                    <label className="gov-label">Titulo</label>
                    <input className="gov-input" value={item.titulo} onChange={e => updateItem(item.id, 'titulo', e.target.value)} />
                  </div>
                  <div className="gov-field">
                    <label className="gov-label">Exigencia</label>
                    <textarea className="gov-input" rows={2} value={item.exigencia} onChange={e => updateItem(item.id, 'exigencia', e.target.value)} />
                  </div>
                  <div className="gov-field" style={{ marginBottom: 0 }}>
                    <label className="gov-label">Detalhe do risco</label>
                    <textarea className="gov-input" rows={2} value={item.detalhe} onChange={e => updateItem(item.id, 'detalhe', e.target.value)} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="gov-card">
            <div className="gov-card-header">
              <h3>Resposta e baixa</h3>
            </div>
            <div className="gov-card-body">
              <div className="gov-form-row cols-2">
                <div className="gov-field">
                  <label className="gov-label">Documentos apresentados</label>
                  <textarea className="gov-input" rows={4} value={formData.documentosApresentados} onChange={e => updateField('documentosApresentados', e.target.value)} placeholder="Ex: invoice, packing list, catalogo tecnico, comprovante de pagamento..." />
                </div>
                <div className="gov-field">
                  <label className="gov-label">Resposta do declarante</label>
                  <textarea className="gov-input" rows={4} value={formData.respostaDeclarante} onChange={e => updateField('respostaDeclarante', e.target.value)} placeholder="Justificativa ou esclarecimentos apresentados pelo declarante..." />
                </div>
              </div>

              <div className="gov-form-row cols-2">
                <div className="gov-field">
                  <label className="gov-label">Decisao fiscal</label>
                  <textarea className="gov-input" rows={3} value={formData.decisaoFiscal} onChange={e => updateField('decisaoFiscal', e.target.value)} placeholder="Ex: documentos aceitos, exigencia baixada, ou resposta insuficiente..." />
                </div>
                <div className="gov-field">
                  <label className="gov-label">Minuta gerada</label>
                  <textarea className="gov-input" rows={3} value={formData.minuta} onChange={e => updateField('minuta', e.target.value)} />
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                <button className="gov-btn gov-btn-outline" onClick={() => saveRequirement('RESPONDIDA')}>
                  <FileText size={15} /> Registrar resposta
                </button>
                <button className="gov-btn gov-btn-success" onClick={() => saveRequirement('BAIXADA')}>
                  <CheckCircle2 size={15} /> Baixar / deferir
                </button>
                <button className="gov-btn gov-btn-danger" onClick={() => saveRequirement('INDEFERIDA')}>
                  <XCircle size={15} /> Indeferir
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
