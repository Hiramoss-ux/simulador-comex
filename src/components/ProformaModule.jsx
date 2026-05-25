import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Download, FileText, Plus, Printer, Trash2 } from 'lucide-react';
import { incoterms, moedas } from '../data/comexReferenceData';
import { exportSimplePdf, pdfFormatters } from '../utils/pdfExport';

function generateProformaNumber() {
  const year = new Date().getFullYear();
  const seq = String(Math.floor(1000 + Math.random() * 8999));
  return `PF-${year}-${seq}`;
}

function addDays(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

function getPartyAddress(party) {
  return party?.endereco || party?.cidade || party?.pais || '';
}

function buildInitialItems(activeOperation) {
  const docs = activeOperation?.documentos || {};
  const sourceItems = docs.proforma?.items
    || docs.invoice?.items
    || docs.notaFiscal?.itens
    || docs.due?.itens
    || docs.duimp?.itens
    || [];

  if (!Array.isArray(sourceItems) || sourceItems.length === 0) {
    return [{ id: 1, descricao: '', quantidade: '', unidade: 'UN', precoUnitario: '', total: '' }];
  }

  return sourceItems.map((item, index) => {
    const quantidade = Number(item.qty || item.quantidade || 0);
    const total = Number(item.total || item.valorTotal || item.valorFOB || item.valorVMLE || 0);
    const precoUnitario = Number(item.unitPrice || item.valorUnitario || item.precoUnitario || 0)
      || (quantidade > 0 && total > 0 ? total / quantidade : 0);

    return {
      id: index + 1,
      descricao: item.desc || item.descricao || '',
      quantidade: quantidade || '',
      unidade: item.unidade || 'UN',
      precoUnitario: precoUnitario ? precoUnitario.toFixed(2) : '',
      total: total ? total.toFixed(2) : '',
    };
  });
}

function buildInitialForm(activeOperation, activeEmpresa, activeEmpresaExterior) {
  const docs = activeOperation?.documentos || {};
  const saved = docs.proforma;
  const empresaBR = activeEmpresa || activeOperation?.empresaBR;
  const empresaExterior = activeEmpresaExterior || activeOperation?.empresaExterior;
  const isExport = activeOperation?.tipo !== 'IMPORTACAO';

  if (saved) {
    return {
      ...saved,
      items: Array.isArray(saved.items) && saved.items.length ? saved.items : buildInitialItems(activeOperation),
    };
  }

  return {
    numero: generateProformaNumber(),
    dataEmissao: new Date().toISOString().slice(0, 10),
    validade: addDays(30),
    exportadorNome: isExport ? empresaBR?.razaoSocial || '' : empresaExterior?.nome || '',
    exportadorEndereco: isExport ? getPartyAddress(empresaBR) : getPartyAddress(empresaExterior),
    importadorNome: isExport ? empresaExterior?.nome || '' : empresaBR?.razaoSocial || '',
    importadorEndereco: isExport ? getPartyAddress(empresaExterior) : getPartyAddress(empresaBR),
    incoterm: docs.invoice?.incoterm || 'FOB',
    moeda: docs.notaFiscal?.moeda || docs.due?.moeda || docs.duimp?.moeda || 'USD',
    formaPagamento: 'Net 30 Days',
    localEmbarque: isExport ? 'Santos, Brasil' : '',
    localDestino: empresaExterior?.pais || '',
    observacoes: 'Proposta comercial para simulação operacional.',
    items: buildInitialItems(activeOperation),
  };
}

function validateForm(formData) {
  const errors = {};
  if (!formData.exportadorNome) errors.exportadorNome = 'Informe o exportador';
  if (!formData.importadorNome) errors.importadorNome = 'Informe o importador';
  if (!formData.validade) errors.validade = 'Informe a validade';
  if (!formData.items.some(item => item.descricao && Number(item.total || 0) > 0)) {
    errors.items = 'Adicione pelo menos um item com descrição e valor';
  }
  return errors;
}

export default function ProformaModule({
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

  const totals = useMemo(() => {
    const subtotal = formData.items.reduce((sum, item) => sum + Number(item.total || 0), 0);
    return { subtotal, total: subtotal };
  }, [formData.items]);

  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setErrors(prev => ({ ...prev, [field]: undefined }));
  };

  const updateItem = (id, field, value) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.map(item => {
        if (item.id !== id) return item;
        const next = { ...item, [field]: value };
        if (field === 'quantidade' || field === 'precoUnitario') {
          const quantidade = Number(field === 'quantidade' ? value : next.quantidade || 0);
          const preco = Number(field === 'precoUnitario' ? value : next.precoUnitario || 0);
          next.total = quantidade && preco ? (quantidade * preco).toFixed(2) : next.total;
        }
        return next;
      }),
    }));
  };

  const addItem = () => {
    setFormData(prev => ({
      ...prev,
      items: [
        ...prev.items,
        { id: Date.now(), descricao: '', quantidade: '', unidade: 'UN', precoUnitario: '', total: '' },
      ],
    }));
  };

  const removeItem = (id) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.length === 1 ? prev.items : prev.items.filter(item => item.id !== id),
    }));
  };

  const saveProforma = () => {
    const validationErrors = validateForm(formData);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    const proforma = {
      ...formData,
      valorTotal: totals.total,
      status: 'EMITIDA',
      operationId: activeOperation?.id || null,
    };

    saveDocument?.('proforma', proforma);
    addOperationEvent?.({
      tipo: 'DOCUMENTO',
      descricao: `Proforma Invoice ${proforma.numero} emitida para a operação ${activeOperation?.id || 'atual'}.`,
    });
    setSavedMessage(`Proforma ${proforma.numero} salva na operação ativa.`);
  };

  const exportProformaPdf = () => {
    const validationErrors = validateForm(formData);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    exportSimplePdf({
      filename: `proforma-${formData.numero}.pdf`,
      title: 'PROFORMA INVOICE',
      subtitle: 'Commercial simulation generated by Simulador COMEX.',
      metadata: [
        { label: 'Número', value: formData.numero },
        { label: 'Data', value: formData.dataEmissao },
        { label: 'Validade', value: formData.validade },
        { label: 'Operação', value: activeOperation?.id || '-' },
      ],
      sections: [
        {
          title: 'Partes',
          rows: [
            { label: 'Exporter / Seller', value: formData.exportadorNome },
            { label: 'Endereco exportador', value: formData.exportadorEndereco },
            { label: 'Importer / Buyer', value: formData.importadorNome },
            { label: 'Endereco importador', value: formData.importadorEndereco },
          ],
        },
        {
          title: 'Condicoes comerciais',
          rows: [
            { label: 'Incoterm', value: formData.incoterm },
            { label: 'Moeda', value: formData.moeda },
            { label: 'Forma de pagamento', value: formData.formaPagamento },
            { label: 'Local de embarque', value: formData.localEmbarque },
            { label: 'Local de destino', value: formData.localDestino },
          ],
        },
      ],
      tables: [
        {
          title: 'Itens',
          columns: [
            { key: 'descricao', label: 'Descrição', width: 42 },
            { key: 'quantidade', label: 'Qtd', width: 10 },
            { key: 'unidade', label: 'Un', width: 8 },
            { key: 'precoUnitario', label: 'Unitario', width: 14 },
            { key: 'total', label: 'Total', width: 14 },
          ],
          rows: formData.items.map(item => ({
            descricao: item.descricao || '-',
            quantidade: item.quantidade || '-',
            unidade: item.unidade || '-',
            precoUnitario: pdfFormatters.money(item.precoUnitario),
            total: pdfFormatters.money(item.total),
          })),
        },
      ],
      notes: [
        `Total ${formData.moeda}: ${pdfFormatters.money(totals.total)}`,
        formData.observacoes || 'Documento gerado para simulação operacional.',
      ],
    });
  };

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#071D41' }}>Proforma Invoice</h2>
          <p style={{ fontSize: 13, color: '#888', marginTop: 4 }}>
            Cotacao comercial preliminar para iniciar a cadeia Proforma - PO - NF-e - Declaracao - Logistica.
          </p>
          {activeOperation && (
            <div style={{ fontSize: 12, color: '#555', marginTop: 6 }}>
              Operação vinculada: <strong>{activeOperation.id}</strong> ({activeOperation.tipo})
            </div>
          )}
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="gov-btn gov-btn-outline gov-btn-lg" onClick={() => window.print()}>
            <Printer size={16} /> Imprimir
          </button>
          <button className="gov-btn gov-btn-outline gov-btn-lg" onClick={exportProformaPdf}>
            <Download size={16} /> Exportar PDF
          </button>
          <button className="gov-btn gov-btn-success gov-btn-lg" onClick={saveProforma}>
            <CheckCircle2 size={16} /> Salvar Proforma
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
          <h3>Dados comerciais</h3>
          <span className="gov-badge gov-badge-info">{formData.numero}</span>
        </div>
        <div className="gov-card-body">
          <div className="gov-form-row cols-4">
            <div className="gov-field">
              <label className="gov-label">Número</label>
              <input className="gov-input" value={formData.numero} onChange={e => updateField('numero', e.target.value)} />
            </div>
            <div className="gov-field">
              <label className="gov-label">Data</label>
              <input type="date" className="gov-input" value={formData.dataEmissao} onChange={e => updateField('dataEmissao', e.target.value)} />
            </div>
            <div className="gov-field">
              <label className="gov-label gov-label-req">Validade</label>
              <input type="date" className={`gov-input ${errors.validade ? 'error' : ''}`} value={formData.validade} onChange={e => updateField('validade', e.target.value)} />
              {errors.validade && <div className="gov-field-error">{errors.validade}</div>}
            </div>
            <div className="gov-field">
              <label className="gov-label">Moeda</label>
              <select className="gov-input" value={formData.moeda} onChange={e => updateField('moeda', e.target.value)}>
                {moedas.map(moeda => <option key={moeda.code} value={moeda.code}>{moeda.code} - {moeda.name}</option>)}
              </select>
            </div>
          </div>

          <div className="gov-form-row cols-3" style={{ marginTop: 12 }}>
            <div className="gov-field">
              <label className="gov-label">Incoterm</label>
              <select className="gov-input" value={formData.incoterm} onChange={e => updateField('incoterm', e.target.value)}>
                {incoterms.map(item => <option key={item.sigla} value={item.sigla}>{item.sigla} - {item.nome}</option>)}
              </select>
            </div>
            <div className="gov-field">
              <label className="gov-label">Forma de pagamento</label>
              <input className="gov-input" value={formData.formaPagamento} onChange={e => updateField('formaPagamento', e.target.value)} />
            </div>
            <div className="gov-field">
              <label className="gov-label">Destino</label>
              <input className="gov-input" value={formData.localDestino} onChange={e => updateField('localDestino', e.target.value)} />
            </div>
          </div>
        </div>
      </div>

      <div className="gov-card" style={{ marginBottom: 16 }}>
        <div className="gov-card-header">
          <h3>Partes envolvidas</h3>
        </div>
        <div className="gov-card-body">
          <div className="gov-form-row cols-2">
            <div className="gov-field">
              <label className="gov-label gov-label-req">Exporter / Seller</label>
              <input className={`gov-input ${errors.exportadorNome ? 'error' : ''}`} value={formData.exportadorNome} onChange={e => updateField('exportadorNome', e.target.value)} />
              {errors.exportadorNome && <div className="gov-field-error">{errors.exportadorNome}</div>}
              <textarea className="gov-input" rows={2} style={{ marginTop: 8 }} value={formData.exportadorEndereco} onChange={e => updateField('exportadorEndereco', e.target.value)} />
            </div>
            <div className="gov-field">
              <label className="gov-label gov-label-req">Importer / Buyer</label>
              <input className={`gov-input ${errors.importadorNome ? 'error' : ''}`} value={formData.importadorNome} onChange={e => updateField('importadorNome', e.target.value)} />
              {errors.importadorNome && <div className="gov-field-error">{errors.importadorNome}</div>}
              <textarea className="gov-input" rows={2} style={{ marginTop: 8 }} value={formData.importadorEndereco} onChange={e => updateField('importadorEndereco', e.target.value)} />
            </div>
          </div>
        </div>
      </div>

      <div className="gov-card" style={{ marginBottom: 16 }}>
        <div className="gov-card-header">
          <h3>Itens</h3>
          <button className="gov-btn gov-btn-sm gov-btn-outline" onClick={addItem}>
            <Plus size={14} /> Adicionar item
          </button>
        </div>
        <div className="gov-card-body">
          {errors.items && (
            <div className="gov-alert gov-alert-danger" style={{ marginBottom: 12 }}>
              <FileText size={16} />
              <span>{errors.items}</span>
            </div>
          )}
          {formData.items.map(item => (
            <div key={item.id} className="gov-form-row cols-5" style={{ marginBottom: 8 }}>
              <div className="gov-field">
                <input className="gov-input" placeholder="Descrição" value={item.descricao} onChange={e => updateItem(item.id, 'descricao', e.target.value)} />
              </div>
              <div className="gov-field">
                <input type="number" className="gov-input" placeholder="Qtd" value={item.quantidade} onChange={e => updateItem(item.id, 'quantidade', e.target.value)} />
              </div>
              <div className="gov-field">
                <input className="gov-input" placeholder="Unidade" value={item.unidade} onChange={e => updateItem(item.id, 'unidade', e.target.value)} />
              </div>
              <div className="gov-field">
                <input type="number" className="gov-input" placeholder="Preco unit." value={item.precoUnitario} onChange={e => updateItem(item.id, 'precoUnitario', e.target.value)} />
              </div>
              <div className="gov-field" style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 8 }}>
                <input type="number" className="gov-input" placeholder="Total" value={item.total} onChange={e => updateItem(item.id, 'total', e.target.value)} />
                <button className="gov-btn gov-btn-sm gov-btn-danger" onClick={() => removeItem(item.id)}><Trash2 size={14} /></button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="gov-card">
        <div className="gov-card-header">
          <h3>Preview da Proforma</h3>
          <span className="gov-badge gov-badge-neutral">Simulação comercial</span>
        </div>
        <div className="gov-card-body">
          <div style={{ border: '2px solid #071D41', borderRadius: 8, padding: 24, background: 'white' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, borderBottom: '2px solid #071D41', paddingBottom: 12, marginBottom: 16 }}>
              <div>
                <div style={{ fontSize: 22, fontWeight: 900, color: '#071D41' }}>PROFORMA INVOICE</div>
                <div style={{ fontSize: 12, color: '#555' }}>Commercial simulation generated by Simulador COMEX</div>
              </div>
              <div style={{ textAlign: 'right', fontFamily: 'monospace', fontWeight: 800 }}>
                {formData.numero}<br />
                {new Date(`${formData.dataEmissao}T12:00:00`).toLocaleDateString('pt-BR')}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, fontSize: 13, marginBottom: 16 }}>
              <div>
                <strong>Exporter</strong>
                <div>{formData.exportadorNome || '-'}</div>
                <div style={{ whiteSpace: 'pre-wrap', color: '#555' }}>{formData.exportadorEndereco}</div>
              </div>
              <div>
                <strong>Importer</strong>
                <div>{formData.importadorNome || '-'}</div>
                <div style={{ whiteSpace: 'pre-wrap', color: '#555' }}>{formData.importadorEndereco}</div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 16, fontSize: 12, marginBottom: 16 }}>
              <span><strong>Incoterm:</strong> {formData.incoterm}</span>
              <span><strong>Payment:</strong> {formData.formaPagamento}</span>
              <span><strong>Valid until:</strong> {formData.validade}</span>
            </div>

            <table className="gov-table">
              <thead>
                <tr>
                  <th>Description</th>
                  <th>Qty</th>
                  <th>Unit</th>
                  <th style={{ textAlign: 'right' }}>Unit Price</th>
                  <th style={{ textAlign: 'right' }}>Total</th>
                </tr>
              </thead>
              <tbody>
                {formData.items.map(item => (
                  <tr key={`preview-${item.id}`}>
                    <td>{item.descricao || '-'}</td>
                    <td>{item.quantidade || '-'}</td>
                    <td>{item.unidade || '-'}</td>
                    <td style={{ textAlign: 'right' }}>{Number(item.precoUnitario || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
                    <td style={{ textAlign: 'right', fontWeight: 700 }}>{Number(item.total || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16, fontSize: 18, fontWeight: 900, color: '#168821' }}>
              Total {formData.moeda}: {totals.total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </div>
            <p style={{ marginTop: 16, color: '#555', fontSize: 12 }}>{formData.observacoes}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
