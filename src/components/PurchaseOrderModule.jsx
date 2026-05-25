import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Download, FileText, Plus, Printer, Trash2, XCircle } from 'lucide-react';
import { incoterms, moedas } from '../data/comexReferenceData';
import { exportSimplePdf, pdfFormatters } from '../utils/pdfExport';

function generatePONumber() {
  const year = new Date().getFullYear();
  const seq = String(Math.floor(10000 + Math.random() * 89999));
  return `PO-${year}-${seq}`;
}

function addDays(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

function normalizeItems(items = []) {
  if (!Array.isArray(items) || items.length === 0) {
    return [{ id: 1, descricao: '', quantidade: '', unidade: 'UN', precoUnitario: '', total: '' }];
  }

  return items.map((item, index) => {
    const quantidade = Number(item.quantidade || item.qty || 0);
    const total = Number(item.total || item.valorTotal || item.valorFOB || item.valorVMLE || 0);
    const precoUnitario = Number(item.precoUnitario || item.unitPrice || item.valorUnitario || 0)
      || (quantidade > 0 && total > 0 ? total / quantidade : 0);

    return {
      id: item.id || index + 1,
      descricao: item.descricao || item.desc || '',
      quantidade: quantidade || '',
      unidade: item.unidade || 'UN',
      precoUnitario: precoUnitario ? precoUnitario.toFixed(2) : '',
      total: total ? total.toFixed(2) : '',
    };
  });
}

function buildInitialForm(activeOperation, activeEmpresa, activeEmpresaExterior) {
  const docs = activeOperation?.documentos || {};
  const saved = docs.purchaseOrder;
  const proforma = docs.proforma;
  const empresaBR = activeEmpresa || activeOperation?.empresaBR;
  const empresaExterior = activeEmpresaExterior || activeOperation?.empresaExterior;
  const isExport = activeOperation?.tipo !== 'IMPORTACAO';

  if (saved) {
    return {
      ...saved,
      items: normalizeItems(saved.items),
    };
  }

  return {
    numero: generatePONumber(),
    dataEmissao: new Date().toISOString().slice(0, 10),
    dataEntrega: addDays(45),
    status: 'EMITIDA',
    proformaNumero: proforma?.numero || '',
    compradorNome: isExport ? empresaExterior?.nome || '' : empresaBR?.razaoSocial || '',
    compradorEndereco: isExport ? empresaExterior?.endereco || empresaExterior?.pais || '' : empresaBR?.endereco || '',
    fornecedorNome: isExport ? empresaBR?.razaoSocial || '' : empresaExterior?.nome || '',
    fornecedorEndereco: isExport ? empresaBR?.endereco || '' : empresaExterior?.endereco || empresaExterior?.pais || '',
    incoterm: proforma?.incoterm || 'FOB',
    moeda: proforma?.moeda || docs.notaFiscal?.moeda || 'USD',
    formaPagamento: proforma?.formaPagamento || 'Net 30 Days',
    localEntrega: proforma?.localDestino || empresaExterior?.pais || '',
    observacoes: 'Purchase Order gerada para simulação operacional com base na Proforma Invoice.',
    items: normalizeItems(proforma?.items),
  };
}

function validateForm(formData) {
  const errors = {};
  if (!formData.compradorNome) errors.compradorNome = 'Informe o comprador';
  if (!formData.fornecedorNome) errors.fornecedorNome = 'Informe o fornecedor';
  if (!formData.dataEntrega) errors.dataEntrega = 'Informe a data de entrega';
  if (!formData.items.some(item => item.descricao && Number(item.total || 0) > 0)) {
    errors.items = 'Adicione pelo menos um item com descrição e valor';
  }
  return errors;
}

function StatusBadge({ status }) {
  const classes = {
    EMITIDA: 'gov-badge-info',
    CONFIRMADA: 'gov-badge-success',
    CANCELADA: 'gov-badge-danger',
  };
  return <span className={`gov-badge ${classes[status] || 'gov-badge-neutral'}`}>{status}</span>;
}

export default function PurchaseOrderModule({
  activeEmpresa,
  activeEmpresaExterior,
  activeOperation,
  saveDocument,
  addOperationEvent,
}) {
  const [formData, setFormData] = useState(() => buildInitialForm(activeOperation, activeEmpresa, activeEmpresaExterior));
  const [errors, setErrors] = useState({});
  const [savedMessage, setSavedMessage] = useState('');
  const hasProforma = Boolean(activeOperation?.documentos?.proforma);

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

  const savePO = (nextStatus = formData.status) => {
    const validationErrors = validateForm(formData);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    const purchaseOrder = {
      ...formData,
      status: nextStatus,
      valorTotal: totals.total,
      operationId: activeOperation?.id || null,
    };

    saveDocument?.('purchaseOrder', purchaseOrder);
    addOperationEvent?.({
      tipo: 'DOCUMENTO',
      descricao: `Purchase Order ${purchaseOrder.numero} salva com status ${nextStatus} na operação ${activeOperation?.id || 'atual'}.`,
    });
    setFormData(purchaseOrder);
    setSavedMessage(`Purchase Order ${purchaseOrder.numero} salva com status ${nextStatus}.`);
  };

  const exportPurchaseOrderPdf = () => {
    const validationErrors = validateForm(formData);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    exportSimplePdf({
      filename: `purchase-order-${formData.numero}.pdf`,
      title: 'PURCHASE ORDER',
      subtitle: 'International purchase order generated by Simulador COMEX.',
      metadata: [
        { label: 'Número PO', value: formData.numero },
        { label: 'Proforma vinculada', value: formData.proformaNumero || '-' },
        { label: 'Status', value: formData.status },
        { label: 'Operação', value: activeOperation?.id || '-' },
      ],
      sections: [
        {
          title: 'Partes',
          rows: [
            { label: 'Buyer / Comprador', value: formData.compradorNome },
            { label: 'Endereco comprador', value: formData.compradorEndereco },
            { label: 'Supplier / Fornecedor', value: formData.fornecedorNome },
            { label: 'Endereco fornecedor', value: formData.fornecedorEndereco },
          ],
        },
        {
          title: 'Condicoes do pedido',
          rows: [
            { label: 'Data emissao', value: formData.dataEmissao },
            { label: 'Entrega prevista', value: formData.dataEntrega },
            { label: 'Incoterm', value: formData.incoterm },
            { label: 'Moeda', value: formData.moeda },
            { label: 'Pagamento', value: formData.formaPagamento },
            { label: 'Local entrega', value: formData.localEntrega },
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
          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#071D41' }}>Purchase Order (PO)</h2>
          <p style={{ fontSize: 13, color: '#888', marginTop: 4 }}>
            Pedido de compra internacional gerado a partir da Proforma ou preenchido manualmente.
          </p>
          {activeOperation && (
            <div style={{ fontSize: 12, color: '#555', marginTop: 6 }}>
              Operação vinculada: <strong>{activeOperation.id}</strong> ({activeOperation.tipo})
            </div>
          )}
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          <button className="gov-btn gov-btn-outline gov-btn-lg" onClick={() => window.print()}>
            <Printer size={16} /> Imprimir
          </button>
          <button className="gov-btn gov-btn-outline gov-btn-lg" onClick={exportPurchaseOrderPdf}>
            <Download size={16} /> Exportar PDF
          </button>
          <button className="gov-btn gov-btn-primary gov-btn-lg" onClick={() => savePO('EMITIDA')}>
            <FileText size={16} /> Salvar PO
          </button>
          <button className="gov-btn gov-btn-success gov-btn-lg" onClick={() => savePO('CONFIRMADA')}>
            <CheckCircle2 size={16} /> Confirmar
          </button>
          <button className="gov-btn gov-btn-danger gov-btn-lg" onClick={() => savePO('CANCELADA')}>
            <XCircle size={16} /> Cancelar
          </button>
        </div>
      </div>

      {!hasProforma && (
        <div className="gov-alert gov-alert-warning" style={{ marginBottom: 16 }}>
          <FileText size={16} />
          <span>Nenhuma Proforma salva na operação. O PO pode ser preenchido manualmente, mas o fluxo ideal é emitir a Proforma primeiro.</span>
        </div>
      )}

      {savedMessage && (
        <div className="gov-alert gov-alert-success" style={{ marginBottom: 16 }}>
          <CheckCircle2 size={16} />
          <span>{savedMessage}</span>
        </div>
      )}

      <div className="gov-card" style={{ marginBottom: 16 }}>
        <div className="gov-card-header">
          <h3>Dados do pedido</h3>
          <StatusBadge status={formData.status} />
        </div>
        <div className="gov-card-body">
          <div className="gov-form-row cols-4">
            <div className="gov-field">
              <label className="gov-label">Número PO</label>
              <input className="gov-input" value={formData.numero} onChange={e => updateField('numero', e.target.value)} />
            </div>
            <div className="gov-field">
              <label className="gov-label">Proforma vinculada</label>
              <input className="gov-input" value={formData.proformaNumero} onChange={e => updateField('proformaNumero', e.target.value)} placeholder="PF-..." />
            </div>
            <div className="gov-field">
              <label className="gov-label">Data emissao</label>
              <input type="date" className="gov-input" value={formData.dataEmissao} onChange={e => updateField('dataEmissao', e.target.value)} />
            </div>
            <div className="gov-field">
              <label className="gov-label gov-label-req">Entrega prevista</label>
              <input type="date" className={`gov-input ${errors.dataEntrega ? 'error' : ''}`} value={formData.dataEntrega} onChange={e => updateField('dataEntrega', e.target.value)} />
              {errors.dataEntrega && <div className="gov-field-error">{errors.dataEntrega}</div>}
            </div>
          </div>

          <div className="gov-form-row cols-4" style={{ marginTop: 12 }}>
            <div className="gov-field">
              <label className="gov-label">Status</label>
              <select className="gov-input" value={formData.status} onChange={e => updateField('status', e.target.value)}>
                <option value="EMITIDA">Emitida</option>
                <option value="CONFIRMADA">Confirmada</option>
                <option value="CANCELADA">Cancelada</option>
              </select>
            </div>
            <div className="gov-field">
              <label className="gov-label">Incoterm</label>
              <select className="gov-input" value={formData.incoterm} onChange={e => updateField('incoterm', e.target.value)}>
                {incoterms.map(item => <option key={item.sigla} value={item.sigla}>{item.sigla} - {item.nome}</option>)}
              </select>
            </div>
            <div className="gov-field">
              <label className="gov-label">Moeda</label>
              <select className="gov-input" value={formData.moeda} onChange={e => updateField('moeda', e.target.value)}>
                {moedas.map(moeda => <option key={moeda.code} value={moeda.code}>{moeda.code} - {moeda.name}</option>)}
              </select>
            </div>
            <div className="gov-field">
              <label className="gov-label">Forma de pagamento</label>
              <input className="gov-input" value={formData.formaPagamento} onChange={e => updateField('formaPagamento', e.target.value)} />
            </div>
          </div>
        </div>
      </div>

      <div className="gov-card" style={{ marginBottom: 16 }}>
        <div className="gov-card-header">
          <h3>Comprador e fornecedor</h3>
        </div>
        <div className="gov-card-body">
          <div className="gov-form-row cols-2">
            <div className="gov-field">
              <label className="gov-label gov-label-req">Buyer / Comprador</label>
              <input className={`gov-input ${errors.compradorNome ? 'error' : ''}`} value={formData.compradorNome} onChange={e => updateField('compradorNome', e.target.value)} />
              {errors.compradorNome && <div className="gov-field-error">{errors.compradorNome}</div>}
              <textarea className="gov-input" rows={2} style={{ marginTop: 8 }} value={formData.compradorEndereco} onChange={e => updateField('compradorEndereco', e.target.value)} />
            </div>
            <div className="gov-field">
              <label className="gov-label gov-label-req">Supplier / Fornecedor</label>
              <input className={`gov-input ${errors.fornecedorNome ? 'error' : ''}`} value={formData.fornecedorNome} onChange={e => updateField('fornecedorNome', e.target.value)} />
              {errors.fornecedorNome && <div className="gov-field-error">{errors.fornecedorNome}</div>}
              <textarea className="gov-input" rows={2} style={{ marginTop: 8 }} value={formData.fornecedorEndereco} onChange={e => updateField('fornecedorEndereco', e.target.value)} />
            </div>
          </div>
          <div className="gov-field" style={{ marginTop: 12 }}>
            <label className="gov-label">Local de entrega</label>
            <input className="gov-input" value={formData.localEntrega} onChange={e => updateField('localEntrega', e.target.value)} />
          </div>
        </div>
      </div>

      <div className="gov-card" style={{ marginBottom: 16 }}>
        <div className="gov-card-header">
          <h3>Itens do pedido</h3>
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
          <h3>Preview do Purchase Order</h3>
          <StatusBadge status={formData.status} />
        </div>
        <div className="gov-card-body">
          <div style={{ border: '2px solid #071D41', borderRadius: 8, padding: 24, background: 'white' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, borderBottom: '2px solid #071D41', paddingBottom: 12, marginBottom: 16 }}>
              <div>
                <div style={{ fontSize: 22, fontWeight: 900, color: '#071D41' }}>PURCHASE ORDER</div>
                <div style={{ fontSize: 12, color: '#555' }}>International purchase order - training simulator</div>
              </div>
              <div style={{ textAlign: 'right', fontFamily: 'monospace', fontWeight: 800 }}>
                {formData.numero}<br />
                Ref: {formData.proformaNumero || '-'}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, fontSize: 13, marginBottom: 16 }}>
              <div>
                <strong>Buyer</strong>
                <div>{formData.compradorNome || '-'}</div>
                <div style={{ whiteSpace: 'pre-wrap', color: '#555' }}>{formData.compradorEndereco}</div>
              </div>
              <div>
                <strong>Supplier</strong>
                <div>{formData.fornecedorNome || '-'}</div>
                <div style={{ whiteSpace: 'pre-wrap', color: '#555' }}>{formData.fornecedorEndereco}</div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 16, fontSize: 12, marginBottom: 16, flexWrap: 'wrap' }}>
              <span><strong>Incoterm:</strong> {formData.incoterm}</span>
              <span><strong>Payment:</strong> {formData.formaPagamento}</span>
              <span><strong>Delivery:</strong> {formData.dataEntrega}</span>
              <span><strong>Place:</strong> {formData.localEntrega || '-'}</span>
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
