import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Download, FileText, Send, XCircle } from 'lucide-react';
import { moedas, paises } from '../data/comexReferenceData';
import { exportSimplePdf, pdfFormatters } from '../utils/pdfExport';

const STATUS_OPTIONS = [
  { code: 'SOLICITADA', label: 'Solicitada', badge: 'gov-badge-info' },
  { code: 'EM_ANALISE', label: 'Em analise', badge: 'gov-badge-warning' },
  { code: 'EXIGENCIA', label: 'Exigencia', badge: 'gov-badge-warning' },
  { code: 'DEFERIDA', label: 'Deferida', badge: 'gov-badge-success' },
  { code: 'INDEFERIDA', label: 'Indeferida', badge: 'gov-badge-danger' },
  { code: 'CANCELADA', label: 'Cancelada', badge: 'gov-badge-neutral' },
];

const ORGAOS_ANUENTES = [
  'DECEX/SECEX',
  'MAPA',
  'ANVISA',
  'IBAMA',
  'INMETRO',
  'EXERCITO',
];

const NCM_RULES = [
  { prefixes: ['02', '03', '04', '10', '12'], anuente: 'MAPA', tratamento: 'Controle agropecuario previo' },
  { prefixes: ['30', '33', '34'], anuente: 'ANVISA', tratamento: 'Controle sanitario previo' },
  { prefixes: ['44', '47'], anuente: 'IBAMA', tratamento: 'Controle ambiental previo' },
  { prefixes: ['84', '85', '87'], anuente: 'INMETRO', tratamento: 'Conformidade tecnica e licenciamento' },
  { prefixes: ['93'], anuente: 'EXERCITO', tratamento: 'Produto controlado' },
];

function onlyDigits(value) {
  return String(value || '').replace(/\D/g, '');
}

function generateLINumber() {
  const year = String(new Date().getFullYear()).slice(-2);
  const seq = String(Math.floor(100000 + Math.random() * 899999));
  return `LI-${year}-${seq}`;
}

function addDays(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

function inferTreatmentByNcm(ncm) {
  const digits = onlyDigits(ncm);
  const match = NCM_RULES.find(rule => rule.prefixes.some(prefix => digits.startsWith(prefix)));
  return match || { anuente: 'DECEX/SECEX', tratamento: 'Licenciamento não automático estimado' };
}

function getStatusMeta(status) {
  return STATUS_OPTIONS.find(item => item.code === status) || STATUS_OPTIONS[0];
}

function getPartyCountry(party) {
  if (!party) return '';
  return party.pais || party.country || party.codigoPais || '';
}

function findCountryLabel(value) {
  if (!value) return '';
  const found = paises.find(pais => pais.code === value || pais.name === value);
  return found?.name || value;
}

function getFirstItem(activeOperation) {
  const docs = activeOperation?.documentos || {};
  const sources = [
    docs.duimp?.itens,
    docs.purchaseOrder?.items,
    docs.proforma?.items,
    docs.invoice?.items,
    docs.notaFiscal?.itens,
  ];

  const source = sources.find(items => Array.isArray(items) && items.length > 0);
  return source?.[0] || {};
}

function getReferenceNumber(docs) {
  return docs.duimp?.numero
    || docs.purchaseOrder?.numero
    || docs.proforma?.numero
    || docs.invoice?.number
    || '';
}

function buildInitialForm(activeOperation, activeEmpresa, activeEmpresaExterior) {
  const docs = activeOperation?.documentos || {};
  if (docs.li) return docs.li;

  const empresaBR = activeEmpresa || activeOperation?.empresaBR;
  const empresaExterior = activeEmpresaExterior || activeOperation?.empresaExterior;
  const firstItem = getFirstItem(activeOperation);
  const ncm = firstItem.ncm || docs.duimp?.ncm || '';
  const treatment = inferTreatmentByNcm(ncm);
  const paisOrigem = docs.duimp?.paisOrigem || getPartyCountry(empresaExterior) || 'CN';
  const valor = Number(
    firstItem.valorVMLE
    || firstItem.valorTotal
    || firstItem.total
    || firstItem.valorFOB
    || docs.duimp?.valorCIF
    || docs.proforma?.valorTotal
    || 0,
  );

  return {
    numero: generateLINumber(),
    status: 'SOLICITADA',
    dataSolicitacao: new Date().toISOString().slice(0, 10),
    prazoEstimado: addDays(10),
    referenciaDeclaracao: getReferenceNumber(docs),
    importador: empresaBR?.razaoSocial || '',
    importadorCnpj: empresaBR?.cnpj || '',
    fornecedor: empresaExterior?.nome || '',
    fabricante: empresaExterior?.nome || '',
    paisOrigem,
    ncm,
    descricaoMercadoria: firstItem.descricao || firstItem.desc || docs.duimp?.descMerc || '',
    anuente: treatment.anuente,
    tratamentoAdministrativo: treatment.tratamento,
    valor: valor || '',
    moeda: docs.duimp?.moeda || docs.proforma?.moeda || docs.purchaseOrder?.moeda || 'USD',
    pesoLiquido: firstItem.pesoLiq || firstItem.pesoLiquido || '',
    unidade: firstItem.unidade || 'UN',
    fundamentoLegal: 'Tratamento administrativo estimado conforme NCM e orgao anuente.',
    exigencias: '',
    observacoes: 'LI criada para prática operacional no Simulador COMEX.',
  };
}

function validateForm(formData) {
  const errors = {};
  if (!formData.importador) errors.importador = 'Informe o importador';
  if (!formData.fornecedor) errors.fornecedor = 'Informe o fornecedor';
  if (onlyDigits(formData.ncm).length < 6) errors.ncm = 'Informe uma NCM com pelo menos 6 digitos';
  if (!formData.anuente) errors.anuente = 'Informe o orgao anuente';
  if (Number(formData.valor || 0) <= 0) errors.valor = 'Informe o valor da mercadoria';
  if (!formData.paisOrigem) errors.paisOrigem = 'Informe o pais de origem';
  if (!formData.fabricante) errors.fabricante = 'Informe o fabricante';
  return errors;
}

export default function LIModule({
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

  const statusMeta = getStatusMeta(formData.status);
  const riskNotes = useMemo(() => {
    const notes = [];
    if (formData.status === 'EXIGENCIA') notes.push('Ha exigencia pendente antes do deferimento.');
    if (Number(formData.valor || 0) > 100000) notes.push('Valor elevado: revisar descricao, fabricante e documentos de suporte.');
    if (!formData.referenciaDeclaracao) notes.push('Sem DUIMP/PO/Proforma vinculada: salve um documento comercial para melhorar o rastreio.');
    if (onlyDigits(formData.ncm).length >= 6) notes.push(`Tratamento sugerido por NCM: ${formData.anuente}.`);
    return notes;
  }, [formData]);

  const updateField = (field, value) => {
    setFormData(prev => {
      const next = { ...prev, [field]: value };
      if (field === 'ncm') {
        const treatment = inferTreatmentByNcm(value);
        next.anuente = treatment.anuente;
        next.tratamentoAdministrativo = treatment.tratamento;
      }
      return next;
    });
    setErrors(prev => ({ ...prev, [field]: undefined }));
  };

  const saveLI = (nextStatus = formData.status) => {
    const validationErrors = validateForm(formData);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    const li = {
      ...formData,
      status: nextStatus,
      ncm: onlyDigits(formData.ncm),
      valor: Number(formData.valor || 0),
      pesoLiquido: Number(formData.pesoLiquido || 0),
      operationId: activeOperation?.id || null,
      updatedAt: new Date().toISOString(),
    };

    saveDocument?.('li', li);
    addOperationEvent?.({
      tipo: 'LI',
      descricao: `LI ${li.numero} salva com status ${getStatusMeta(nextStatus).label} na operacao ${activeOperation?.id || 'atual'}.`,
    });
    setFormData(li);
    setSavedMessage(`LI ${li.numero} salva com status ${getStatusMeta(nextStatus).label}.`);
  };

  const exportLIPdf = () => {
    const validationErrors = validateForm(formData);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    exportSimplePdf({
      filename: `li-${formData.numero}.pdf`,
      title: 'LICENCA DE IMPORTACAO - LI',
      subtitle: 'Documento de prática operacional gerado no Simulador COMEX.',
      metadata: [
        { label: 'Numero', value: formData.numero },
        { label: 'Status', value: getStatusMeta(formData.status).label },
        { label: 'Data solicitacao', value: formData.dataSolicitacao },
        { label: 'Operacao', value: activeOperation?.id || '-' },
      ],
      sections: [
        {
          title: 'Partes',
          rows: [
            { label: 'Importador', value: formData.importador },
            { label: 'CNPJ importador', value: formData.importadorCnpj },
            { label: 'Fornecedor', value: formData.fornecedor },
            { label: 'Fabricante', value: formData.fabricante },
            { label: 'Pais de origem', value: findCountryLabel(formData.paisOrigem) },
          ],
        },
        {
          title: 'Mercadoria e tratamento',
          rows: [
            { label: 'NCM', value: formData.ncm },
            { label: 'Descricao', value: formData.descricaoMercadoria },
            { label: 'Orgao anuente', value: formData.anuente },
            { label: 'Tratamento administrativo', value: formData.tratamentoAdministrativo },
            { label: 'Valor', value: `${formData.moeda} ${pdfFormatters.money(formData.valor)}` },
            { label: 'Peso liquido', value: `${formData.pesoLiquido || 0} ${formData.unidade}` },
          ],
        },
        {
          title: 'Fundamento e acompanhamento',
          rows: [
            { label: 'Referencia', value: formData.referenciaDeclaracao || '-' },
            { label: 'Prazo estimado', value: formData.prazoEstimado },
            { label: 'Fundamento legal', value: formData.fundamentoLegal },
            { label: 'Exigencias', value: formData.exigencias || 'Sem exigencias registradas' },
          ],
        },
      ],
      notes: [
        formData.observacoes || 'Documento gerado para prática operacional.',
        ...riskNotes,
      ],
    });
  };

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, marginBottom: 20, flexWrap: 'wrap' }}>
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#071D41' }}>Licenca de Importacao (LI)</h2>
          <p style={{ fontSize: 13, color: '#666', marginTop: 4 }}>
            Simule o licenciamento previo de importacao com anuente, NCM, exigencias e deferimento.
          </p>
          {activeOperation && (
            <div style={{ fontSize: 12, color: '#555', marginTop: 6 }}>
              Operação vinculada: <strong>{activeOperation.id}</strong> ({activeOperation.tipo})
            </div>
          )}
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          <button className="gov-btn gov-btn-outline gov-btn-lg" onClick={() => saveLI('SOLICITADA')}>
            <FileText size={16} /> Salvar LI
          </button>
          <button className="gov-btn gov-btn-primary gov-btn-lg" onClick={() => saveLI('EM_ANALISE')}>
            <Send size={16} /> Protocolar
          </button>
          <button className="gov-btn gov-btn-success gov-btn-lg" onClick={() => saveLI('DEFERIDA')}>
            <CheckCircle2 size={16} /> Deferir
          </button>
          <button className="gov-btn gov-btn-danger gov-btn-lg" onClick={() => saveLI('INDEFERIDA')}>
            <XCircle size={16} /> Indeferir
          </button>
          <button className="gov-btn gov-btn-outline gov-btn-lg" onClick={exportLIPdf}>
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

      <div className="gov-alert gov-alert-info">
        <AlertTriangle size={16} />
        <span>
          Use a LI para praticar enquadramento administrativo. Em operações reais, confirme NCM,
          tratamento vigente e regras do órgão anuente.
        </span>
      </div>

      <div className="gov-card" style={{ marginBottom: 16 }}>
        <div className="gov-card-header">
          <h3>Dados da LI</h3>
          <span className={`gov-badge ${statusMeta.badge}`}>{statusMeta.label}</span>
        </div>
        <div className="gov-card-body">
          <div className="gov-form-row cols-4">
            <div className="gov-field">
              <label className="gov-label">Numero</label>
              <input className="gov-input" value={formData.numero} onChange={e => updateField('numero', e.target.value)} />
            </div>
            <div className="gov-field">
              <label className="gov-label">Status</label>
              <select className="gov-input" value={formData.status} onChange={e => updateField('status', e.target.value)}>
                {STATUS_OPTIONS.map(status => <option key={status.code} value={status.code}>{status.label}</option>)}
              </select>
            </div>
            <div className="gov-field">
              <label className="gov-label">Data solicitacao</label>
              <input type="date" className="gov-input" value={formData.dataSolicitacao} onChange={e => updateField('dataSolicitacao', e.target.value)} />
            </div>
            <div className="gov-field">
              <label className="gov-label">Prazo estimado</label>
              <input type="date" className="gov-input" value={formData.prazoEstimado} onChange={e => updateField('prazoEstimado', e.target.value)} />
            </div>
          </div>

          <div className="gov-form-row cols-3" style={{ marginTop: 12 }}>
            <div className="gov-field">
              <label className="gov-label gov-label-req">Orgao anuente</label>
              <select className={`gov-input ${errors.anuente ? 'error' : ''}`} value={formData.anuente} onChange={e => updateField('anuente', e.target.value)}>
                {ORGAOS_ANUENTES.map(orgao => <option key={orgao} value={orgao}>{orgao}</option>)}
              </select>
              {errors.anuente && <div className="gov-field-error">{errors.anuente}</div>}
            </div>
            <div className="gov-field">
              <label className="gov-label">Referencia DUIMP/PO/PF</label>
              <input className="gov-input" value={formData.referenciaDeclaracao} onChange={e => updateField('referenciaDeclaracao', e.target.value)} />
            </div>
            <div className="gov-field">
              <label className="gov-label">Tratamento administrativo</label>
              <input className="gov-input" value={formData.tratamentoAdministrativo} onChange={e => updateField('tratamentoAdministrativo', e.target.value)} />
            </div>
          </div>
        </div>
      </div>

      <div className="gov-card" style={{ marginBottom: 16 }}>
        <div className="gov-card-header">
          <h3>Partes e origem</h3>
        </div>
        <div className="gov-card-body">
          <div className="gov-form-row cols-2">
            <div className="gov-field">
              <label className="gov-label gov-label-req">Importador</label>
              <input className={`gov-input ${errors.importador ? 'error' : ''}`} value={formData.importador} onChange={e => updateField('importador', e.target.value)} />
              {errors.importador && <div className="gov-field-error">{errors.importador}</div>}
            </div>
            <div className="gov-field">
              <label className="gov-label">CNPJ importador</label>
              <input className="gov-input" value={formData.importadorCnpj} onChange={e => updateField('importadorCnpj', e.target.value)} />
            </div>
          </div>

          <div className="gov-form-row cols-3">
            <div className="gov-field">
              <label className="gov-label gov-label-req">Fornecedor</label>
              <input className={`gov-input ${errors.fornecedor ? 'error' : ''}`} value={formData.fornecedor} onChange={e => updateField('fornecedor', e.target.value)} />
              {errors.fornecedor && <div className="gov-field-error">{errors.fornecedor}</div>}
            </div>
            <div className="gov-field">
              <label className="gov-label gov-label-req">Fabricante</label>
              <input className={`gov-input ${errors.fabricante ? 'error' : ''}`} value={formData.fabricante} onChange={e => updateField('fabricante', e.target.value)} />
              {errors.fabricante && <div className="gov-field-error">{errors.fabricante}</div>}
            </div>
            <div className="gov-field">
              <label className="gov-label gov-label-req">Pais de origem</label>
              <select className={`gov-input ${errors.paisOrigem ? 'error' : ''}`} value={formData.paisOrigem} onChange={e => updateField('paisOrigem', e.target.value)}>
                <option value="">Selecione...</option>
                {paises.map(pais => <option key={pais.code} value={pais.code}>{pais.name}</option>)}
              </select>
              {errors.paisOrigem && <div className="gov-field-error">{errors.paisOrigem}</div>}
            </div>
          </div>
        </div>
      </div>

      <div className="gov-card" style={{ marginBottom: 16 }}>
        <div className="gov-card-header">
          <h3>Mercadoria</h3>
          <span className="gov-badge gov-badge-neutral">{formData.moeda}</span>
        </div>
        <div className="gov-card-body">
          <div className="gov-form-row cols-4">
            <div className="gov-field">
              <label className="gov-label gov-label-req">NCM</label>
              <input className={`gov-input ${errors.ncm ? 'error' : ''}`} value={formData.ncm} onChange={e => updateField('ncm', e.target.value)} placeholder="Ex: 30049099" />
              {errors.ncm && <div className="gov-field-error">{errors.ncm}</div>}
            </div>
            <div className="gov-field">
              <label className="gov-label gov-label-req">Valor</label>
              <input type="number" className={`gov-input ${errors.valor ? 'error' : ''}`} value={formData.valor} onChange={e => updateField('valor', e.target.value)} />
              {errors.valor && <div className="gov-field-error">{errors.valor}</div>}
            </div>
            <div className="gov-field">
              <label className="gov-label">Moeda</label>
              <select className="gov-input" value={formData.moeda} onChange={e => updateField('moeda', e.target.value)}>
                {moedas.map(moeda => <option key={moeda.code} value={moeda.code}>{moeda.code} - {moeda.name}</option>)}
              </select>
            </div>
            <div className="gov-field">
              <label className="gov-label">Peso liquido</label>
              <input type="number" className="gov-input" value={formData.pesoLiquido} onChange={e => updateField('pesoLiquido', e.target.value)} />
            </div>
          </div>

          <div className="gov-form-row cols-3-1" style={{ marginTop: 12 }}>
            <div className="gov-field">
              <label className="gov-label">Descricao da mercadoria</label>
              <textarea className="gov-input" rows={3} value={formData.descricaoMercadoria} onChange={e => updateField('descricaoMercadoria', e.target.value)} />
            </div>
            <div className="gov-field">
              <label className="gov-label">Unidade</label>
              <input className="gov-input" value={formData.unidade} onChange={e => updateField('unidade', e.target.value)} />
            </div>
          </div>
        </div>
      </div>

      <div className="gov-card" style={{ marginBottom: 16 }}>
        <div className="gov-card-header">
          <h3>Analise e exigencias</h3>
          <button className="gov-btn gov-btn-sm gov-btn-outline" onClick={() => saveLI('EXIGENCIA')}>
            <AlertTriangle size={14} /> Registrar exigencia
          </button>
        </div>
        <div className="gov-card-body">
          <div className="gov-form-row cols-2">
            <div className="gov-field">
              <label className="gov-label">Fundamento legal</label>
              <textarea className="gov-input" rows={3} value={formData.fundamentoLegal} onChange={e => updateField('fundamentoLegal', e.target.value)} />
            </div>
            <div className="gov-field">
              <label className="gov-label">Exigencias</label>
              <textarea className="gov-input" rows={3} value={formData.exigencias} onChange={e => updateField('exigencias', e.target.value)} placeholder="Ex: anexar laudo tecnico, catalogo, certificado..." />
            </div>
          </div>
          <div className="gov-field">
            <label className="gov-label">Observacoes</label>
            <textarea className="gov-input" rows={2} value={formData.observacoes} onChange={e => updateField('observacoes', e.target.value)} />
          </div>
        </div>
      </div>

      <div className="gov-card">
        <div className="gov-card-header">
          <h3>Resumo da LI</h3>
          <span className={`gov-badge ${statusMeta.badge}`}>{formData.numero}</span>
        </div>
        <div className="gov-card-body">
          <div style={{ border: '2px solid #071D41', borderRadius: 8, padding: 22, background: 'white' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, borderBottom: '2px solid #071D41', paddingBottom: 12, marginBottom: 16 }}>
              <div>
                <div style={{ fontSize: 22, fontWeight: 900, color: '#071D41' }}>LICENCA DE IMPORTACAO</div>
                <div style={{ fontSize: 12, color: '#555' }}>Controle administrativo de prática</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontFamily: 'monospace', fontWeight: 800 }}>{formData.numero}</div>
                <span className={`gov-badge ${statusMeta.badge}`}>{statusMeta.label}</span>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 12, fontSize: 13, marginBottom: 16 }}>
              <div><strong>NCM</strong><br />{formData.ncm || '-'}</div>
              <div><strong>Anuente</strong><br />{formData.anuente || '-'}</div>
              <div><strong>Origem</strong><br />{findCountryLabel(formData.paisOrigem) || '-'}</div>
              <div><strong>Valor</strong><br />{formData.moeda} {Number(formData.valor || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</div>
            </div>

            <table className="gov-table">
              <tbody>
                <tr>
                  <td style={{ fontWeight: 700 }}>Importador</td>
                  <td>{formData.importador || '-'}</td>
                </tr>
                <tr>
                  <td style={{ fontWeight: 700 }}>Fornecedor / Fabricante</td>
                  <td>{formData.fornecedor || '-'} / {formData.fabricante || '-'}</td>
                </tr>
                <tr>
                  <td style={{ fontWeight: 700 }}>Mercadoria</td>
                  <td>{formData.descricaoMercadoria || '-'}</td>
                </tr>
                <tr>
                  <td style={{ fontWeight: 700 }}>Tratamento</td>
                  <td>{formData.tratamentoAdministrativo || '-'}</td>
                </tr>
                <tr>
                  <td style={{ fontWeight: 700 }}>Exigencias</td>
                  <td>{formData.exigencias || 'Sem exigencias registradas'}</td>
                </tr>
              </tbody>
            </table>

            {riskNotes.length > 0 && (
              <div style={{ marginTop: 16, display: 'grid', gap: 8 }}>
                {riskNotes.map(note => (
                  <div key={note} className="gov-alert gov-alert-warning" style={{ marginBottom: 0 }}>
                    <AlertTriangle size={14} />
                    <span>{note}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
