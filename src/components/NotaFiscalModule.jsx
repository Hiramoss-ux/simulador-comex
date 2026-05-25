import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Download, FileText, Plus, Trash2 } from 'lucide-react';
import { cfopsExportacao, cfopsImportacao } from '../data/comexReferenceData';
import { exportSimplePdf, pdfFormatters } from '../utils/pdfExport';

function onlyDigits(value) {
  return String(value || '').replace(/\D/g, '');
}

function mod11(accessKeyWithoutDigit) {
  const weights = [2, 3, 4, 5, 6, 7, 8, 9];
  const sum = accessKeyWithoutDigit
    .split('')
    .reverse()
    .reduce((acc, digit, index) => acc + Number(digit) * weights[index % weights.length], 0);
  const rest = sum % 11;
  const digit = 11 - rest;
  return digit >= 10 ? 0 : digit;
}

function generateNFeKey({ cnpj, numero, serie, date = new Date() }) {
  const uf = '35';
  const year = String(date.getFullYear()).slice(-2);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const cnpjDigits = onlyDigits(cnpj).padStart(14, '0').slice(0, 14);
  const model = '55';
  const serieDigits = String(onlyDigits(serie) || '1').padStart(3, '0').slice(-3);
  const numeroDigits = String(onlyDigits(numero) || '1').padStart(9, '0').slice(-9);
  const emissionType = '1';
  const randomCode = String(Math.floor(10000000 + Math.random() * 89999999));
  const base = `${uf}${year}${month}${cnpjDigits}${model}${serieDigits}${numeroDigits}${emissionType}${randomCode}`;

  return `${base}${mod11(base)}`;
}

function escapeXml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function formatDecimal(value) {
  return Number(value || 0).toFixed(2);
}

function buildNotaFiscalPayload(formData, totals, chave, activeOperation, status = 'AUTORIZADA') {
  return {
    ...formData,
    chave,
    modelo: '55',
    valorProdutos: totals.valorProdutos,
    valorNota: totals.valorNota,
    status,
    operationId: activeOperation?.id || null,
  };
}

function buildNFeXml(notaFiscal) {
  const dhEmi = `${notaFiscal.dataEmissao}T12:00:00-03:00`;
  const tpNF = notaFiscal.tipo === 'IMPORTACAO' ? '0' : '1';
  const destinatarioDocumento = onlyDigits(notaFiscal.destinatarioDocumento);
  const destDocTag = destinatarioDocumento.length === 14
    ? `<CNPJ>${destinatarioDocumento}</CNPJ>`
    : `<idEstrangeiro>${escapeXml(notaFiscal.destinatarioDocumento || 'EXTERIOR')}</idEstrangeiro>`;

  const itensXml = notaFiscal.itens.map((item, index) => {
    const quantidade = Number(item.quantidade || 0);
    const valorTotal = Number(item.valorTotal || 0);
    const valorUnitario = Number(item.valorUnitario || 0) || (quantidade > 0 ? valorTotal / quantidade : 0);

    return `      <det nItem="${index + 1}">
        <prod>
          <cProd>${index + 1}</cProd>
          <xProd>${escapeXml(item.descricao)}</xProd>
          <NCM>${onlyDigits(item.ncm) || '00000000'}</NCM>
          <CFOP>${escapeXml(notaFiscal.cfop)}</CFOP>
          <uCom>UN</uCom>
          <qCom>${formatDecimal(quantidade)}</qCom>
          <vUnCom>${formatDecimal(valorUnitario)}</vUnCom>
          <vProd>${formatDecimal(valorTotal)}</vProd>
        </prod>
        <imposto>
          <ICMS><ICMS40><orig>0</orig><CST>41</CST></ICMS40></ICMS>
        </imposto>
      </det>`;
  }).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<!-- XML de prática operacional gerado pelo Simulador COMEX. -->
<nfeProc versao="4.00" xmlns="http://www.portalfiscal.inf.br/nfe">
  <NFe>
    <infNFe Id="NFe${escapeXml(notaFiscal.chave)}" versao="4.00">
      <ide>
        <cUF>35</cUF>
        <natOp>${escapeXml(notaFiscal.naturezaOperacao)}</natOp>
        <mod>${escapeXml(notaFiscal.modelo || '55')}</mod>
        <serie>${escapeXml(notaFiscal.serie)}</serie>
        <nNF>${escapeXml(notaFiscal.numero)}</nNF>
        <dhEmi>${dhEmi}</dhEmi>
        <tpNF>${tpNF}</tpNF>
        <idDest>${notaFiscal.tipo === 'EXPORTACAO' ? '3' : '1'}</idDest>
        <cMunFG>3550308</cMunFG>
        <tpImp>1</tpImp>
        <tpEmis>1</tpEmis>
        <cDV>${String(notaFiscal.chave || '').slice(-1)}</cDV>
        <tpAmb>2</tpAmb>
        <finNFe>1</finNFe>
        <indFinal>0</indFinal>
        <indPres>9</indPres>
        <procEmi>0</procEmi>
        <verProc>SIMULADOR-COMEX</verProc>
      </ide>
      <emit>
        <CNPJ>${onlyDigits(notaFiscal.emitenteCnpj)}</CNPJ>
        <xNome>${escapeXml(notaFiscal.emitenteNome)}</xNome>
      </emit>
      <dest>
        ${destDocTag}
        <xNome>${escapeXml(notaFiscal.destinatarioNome)}</xNome>
      </dest>
${itensXml}
      <total>
        <ICMSTot>
          <vProd>${formatDecimal(notaFiscal.valorProdutos)}</vProd>
          <vNF>${formatDecimal(notaFiscal.valorNota)}</vNF>
        </ICMSTot>
      </total>
      <infAdic>
        <infCpl>${escapeXml(`XML de prática operacional gerado pelo Simulador COMEX. Operação: ${notaFiscal.operationId || 'n/d'}. Status: ${notaFiscal.status}.`)}</infCpl>
      </infAdic>
    </infNFe>
  </NFe>
  <protNFe versao="4.00">
    <infProt>
      <tpAmb>2</tpAmb>
      <chNFe>${escapeXml(notaFiscal.chave)}</chNFe>
      <dhRecbto>${new Date().toISOString()}</dhRecbto>
      <nProt>SIM${Date.now()}</nProt>
      <cStat>100</cStat>
      <xMotivo>Autorizado para prática operacional no Simulador COMEX</xMotivo>
    </infProt>
  </protNFe>
</nfeProc>
`;
}

function downloadTextFile(filename, content) {
  const blob = new Blob([content], { type: 'application/xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function buildInitialItems(activeOperation) {
  const documentos = activeOperation?.documentos || {};
  const invoiceItems = documentos.invoice?.items;
  const declarationItems = documentos.due?.itens || documentos.duimp?.itens || [];
  const sourceItems = Array.isArray(invoiceItems) && invoiceItems.length ? invoiceItems : declarationItems;

  if (!Array.isArray(sourceItems) || sourceItems.length === 0) {
    return [{ id: 1, descricao: '', ncm: '', quantidade: '', valorUnitario: '', valorTotal: '' }];
  }

  return sourceItems.map((item, index) => {
    const quantidade = Number(item.qty || item.quantidade || 0);
    const total = Number(item.total || item.valorFOB || item.valorVMLE || item.valorTotal || 0);
    const valorUnitario = quantidade > 0 && total > 0 ? total / quantidade : Number(item.unitPrice || item.valorUnitario || 0);

    return {
      id: index + 1,
      descricao: item.desc || item.descricao || '',
      ncm: item.ncm || '',
      quantidade: quantidade || '',
      valorUnitario: valorUnitario ? valorUnitario.toFixed(2) : '',
      valorTotal: total ? total.toFixed(2) : '',
    };
  });
}

function buildInitialForm(activeOperation, activeEmpresa, activeEmpresaExterior) {
  const isExport = activeOperation?.tipo !== 'IMPORTACAO';
  const empresaBR = activeEmpresa || activeOperation?.empresaBR;
  const empresaExterior = activeEmpresaExterior || activeOperation?.empresaExterior;
  const numero = String(Math.floor(1000 + Math.random() * 899999)).padStart(9, '0');
  const serie = '1';

  return {
    tipo: isExport ? 'EXPORTACAO' : 'IMPORTACAO',
    numero,
    serie,
    dataEmissao: new Date().toISOString().slice(0, 10),
    naturezaOperacao: isExport ? 'Venda de mercadoria para exportação' : 'Entrada de mercadoria importada',
    cfop: isExport ? '7.101' : '3.101',
    emitenteNome: empresaBR?.razaoSocial || '',
    emitenteCnpj: empresaBR?.cnpj || '',
    destinatarioNome: isExport ? empresaExterior?.nome || '' : empresaBR?.razaoSocial || '',
    destinatarioDocumento: isExport ? empresaExterior?.pais || '' : empresaBR?.cnpj || '',
    chave: '',
    itens: buildInitialItems(activeOperation),
  };
}

function validateForm(formData) {
  const errors = {};
  if (!formData.emitenteNome) errors.emitenteNome = 'Informe o emitente';
  if (!formData.emitenteCnpj) errors.emitenteCnpj = 'Informe o CNPJ do emitente';
  if (!formData.destinatarioNome) errors.destinatarioNome = 'Informe o destinatario';
  if (!formData.numero) errors.numero = 'Informe o numero da NF-e';
  if (!formData.serie) errors.serie = 'Informe a serie';
  if (formData.tipo === 'EXPORTACAO' && !String(formData.cfop).startsWith('7')) {
    errors.cfop = 'Exportacao deve usar CFOP iniciado por 7';
  }
  if (formData.tipo === 'IMPORTACAO' && !String(formData.cfop).startsWith('3')) {
    errors.cfop = 'Importacao deve usar CFOP iniciado por 3';
  }
  if (!formData.itens.some(item => item.descricao && Number(item.valorTotal || 0) > 0)) {
    errors.itens = 'Adicione pelo menos um item com descrição e valor';
  }
  return errors;
}

export default function NotaFiscalModule({
  activeEmpresa,
  activeEmpresaExterior,
  activeOperation,
  saveDocument,
  addOperationEvent,
}) {
  const [formData, setFormData] = useState(() => buildInitialForm(activeOperation, activeEmpresa, activeEmpresaExterior));
  const [errors, setErrors] = useState({});
  const [lastGeneratedKey, setLastGeneratedKey] = useState('');
  const [xmlMessage, setXmlMessage] = useState('');
  const existingNFe = activeOperation?.documentos?.notaFiscal;
  const cfops = formData.tipo === 'EXPORTACAO' ? cfopsExportacao : cfopsImportacao;

  useEffect(() => {
    setFormData(buildInitialForm(activeOperation, activeEmpresa, activeEmpresaExterior));
    setErrors({});
    setLastGeneratedKey('');
    setXmlMessage('');
  }, [activeOperation?.id, activeEmpresa, activeEmpresaExterior]);

  const totals = useMemo(() => {
    const valorProdutos = formData.itens.reduce((sum, item) => sum + Number(item.valorTotal || 0), 0);
    return {
      valorProdutos,
      valorNota: valorProdutos,
    };
  }, [formData.itens]);

  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setErrors(prev => ({ ...prev, [field]: undefined }));
  };

  const updateItem = (id, field, value) => {
    setFormData(prev => ({
      ...prev,
      itens: prev.itens.map(item => {
        if (item.id !== id) return item;
        const next = { ...item, [field]: value };
        if (field === 'quantidade' || field === 'valorUnitario') {
          const quantidade = Number(field === 'quantidade' ? value : next.quantidade || 0);
          const unitario = Number(field === 'valorUnitario' ? value : next.valorUnitario || 0);
          next.valorTotal = quantidade && unitario ? (quantidade * unitario).toFixed(2) : next.valorTotal;
        }
        return next;
      }),
    }));
  };

  const addItem = () => {
    setFormData(prev => ({
      ...prev,
      itens: [
        ...prev.itens,
        { id: Date.now(), descricao: '', ncm: '', quantidade: '', valorUnitario: '', valorTotal: '' },
      ],
    }));
  };

  const removeItem = (id) => {
    setFormData(prev => ({
      ...prev,
      itens: prev.itens.length === 1 ? prev.itens : prev.itens.filter(item => item.id !== id),
    }));
  };

  const emitNFe = () => {
    const validationErrors = validateForm(formData);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    const chave = generateNFeKey({
      cnpj: formData.emitenteCnpj,
      numero: formData.numero,
      serie: formData.serie,
      date: new Date(`${formData.dataEmissao}T12:00:00`),
    });
    const notaFiscal = buildNotaFiscalPayload(formData, totals, chave, activeOperation);

    saveDocument?.('notaFiscal', notaFiscal);
    addOperationEvent?.({
      tipo: 'DOCUMENTO',
      descricao: `NF-e ${notaFiscal.numero}/${notaFiscal.serie} autorizada e vinculada à operação ${activeOperation?.id || 'atual'}.`,
    });
    setLastGeneratedKey(chave);
  };

  const exportXml = () => {
    const validationErrors = validateForm(formData);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    const chave = existingNFe?.chave || lastGeneratedKey || generateNFeKey({
      cnpj: formData.emitenteCnpj,
      numero: formData.numero,
      serie: formData.serie,
      date: new Date(`${formData.dataEmissao}T12:00:00`),
    });
    const notaFiscal = buildNotaFiscalPayload(
      formData,
      totals,
      chave,
      activeOperation,
      existingNFe?.chave ? existingNFe.status || 'AUTORIZADA' : 'XML_GERADO',
    );
    const filename = `nfe-${onlyDigits(notaFiscal.chave) || notaFiscal.numero}.xml`;

    downloadTextFile(filename, buildNFeXml(notaFiscal));
    setXmlMessage(`XML exportado: ${filename}`);
  };

  const exportDanfePdf = () => {
    const validationErrors = validateForm(formData);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    const chave = existingNFe?.chave || lastGeneratedKey || generateNFeKey({
      cnpj: formData.emitenteCnpj,
      numero: formData.numero,
      serie: formData.serie,
      date: new Date(`${formData.dataEmissao}T12:00:00`),
    });

    exportSimplePdf({
      filename: `danfe-${onlyDigits(chave) || formData.numero}.pdf`,
      title: 'DANFE - DOCUMENTO AUXILIAR DA NF-e',
      subtitle: 'DANFE simplificado gerado pelo Simulador COMEX para prática operacional.',
      metadata: [
        { label: 'NF-e', value: `${formData.numero}/${formData.serie}` },
        { label: 'Chave', value: chave },
        { label: 'Data emissao', value: formData.dataEmissao },
        { label: 'Tipo', value: formData.tipo },
        { label: 'Operação', value: activeOperation?.id || '-' },
      ],
      sections: [
        {
          title: 'Identificacao',
          rows: [
            { label: 'Natureza da operação', value: formData.naturezaOperacao },
            { label: 'CFOP', value: formData.cfop },
            { label: 'Emitente', value: formData.emitenteNome },
            { label: 'CNPJ emitente', value: formData.emitenteCnpj },
            { label: 'Destinatario', value: formData.destinatarioNome },
            { label: 'Documento/Pais destinatario', value: formData.destinatarioDocumento },
          ],
        },
      ],
      tables: [
        {
          title: 'Itens da NF-e',
          columns: [
            { key: 'descricao', label: 'Descrição', width: 40 },
            { key: 'ncm', label: 'NCM', width: 12 },
            { key: 'quantidade', label: 'Qtd', width: 10 },
            { key: 'valorUnitario', label: 'Unitario', width: 14 },
            { key: 'valorTotal', label: 'Total', width: 14 },
          ],
          rows: formData.itens.map(item => ({
            descricao: item.descricao || '-',
            ncm: item.ncm || '-',
            quantidade: item.quantidade || '-',
            valorUnitario: pdfFormatters.money(item.valorUnitario),
            valorTotal: pdfFormatters.money(item.valorTotal),
          })),
        },
      ],
      notes: [
        `Valor total da NF-e: R$ ${pdfFormatters.money(totals.valorNota)}`,
        'DANFE simplificado para prática operacional no Simulador COMEX.',
      ],
    });
  };

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#071D41' }}>Nota Fiscal Eletronica (NF-e)</h2>
          <p style={{ fontSize: 13, color: '#888', marginTop: 4 }}>
            Emissão fiscal simulada com chave de 44 dígitos, CFOP e DANFE simplificado.
          </p>
          {activeOperation && (
            <div style={{ fontSize: 12, color: '#555', marginTop: 6 }}>
              Operação vinculada: <strong>{activeOperation.id}</strong> ({activeOperation.tipo})
            </div>
          )}
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          <button className="gov-btn gov-btn-outline gov-btn-lg" onClick={exportXml}>
            <Download size={16} /> Exportar XML
          </button>
          <button className="gov-btn gov-btn-outline gov-btn-lg" onClick={exportDanfePdf}>
            <Download size={16} /> Exportar DANFE PDF
          </button>
          <button className="gov-btn gov-btn-success gov-btn-lg" onClick={emitNFe}>
            <CheckCircle2 size={16} /> Autorizar NF-e
          </button>
        </div>
      </div>

      {existingNFe && (
        <div className="gov-alert gov-alert-info" style={{ marginBottom: 16 }}>
          <FileText size={16} />
          <span>
            NF-e já vinculada: <strong>{existingNFe.numero}/{existingNFe.serie}</strong> - chave {existingNFe.chave}
          </span>
        </div>
      )}

      {lastGeneratedKey && (
        <div className="gov-alert gov-alert-success" style={{ marginBottom: 16 }}>
          <CheckCircle2 size={16} />
          <span>NF-e autorizada com chave {lastGeneratedKey}</span>
        </div>
      )}

      {xmlMessage && (
        <div className="gov-alert gov-alert-info" style={{ marginBottom: 16 }}>
          <Download size={16} />
          <span>{xmlMessage}</span>
        </div>
      )}

      <div className="gov-card" style={{ marginBottom: 16 }}>
        <div className="gov-card-header">
          <h3>Dados gerais</h3>
          <span className={`gov-badge ${formData.tipo === 'EXPORTACAO' ? 'gov-badge-info' : 'gov-badge-warning'}`}>
            {formData.tipo}
          </span>
        </div>
        <div className="gov-card-body">
          <div className="gov-form-row cols-4">
            <div className="gov-field">
              <label className="gov-label">Tipo</label>
              <select className="gov-input" value={formData.tipo} onChange={e => updateField('tipo', e.target.value)}>
                <option value="EXPORTACAO">Saida - Exportacao</option>
                <option value="IMPORTACAO">Entrada - Importacao</option>
              </select>
            </div>
            <div className="gov-field">
              <label className="gov-label gov-label-req">Número</label>
              <input className={`gov-input ${errors.numero ? 'error' : ''}`} value={formData.numero} onChange={e => updateField('numero', e.target.value)} />
              {errors.numero && <div className="gov-field-error">{errors.numero}</div>}
            </div>
            <div className="gov-field">
              <label className="gov-label gov-label-req">Serie</label>
              <input className={`gov-input ${errors.serie ? 'error' : ''}`} value={formData.serie} onChange={e => updateField('serie', e.target.value)} />
              {errors.serie && <div className="gov-field-error">{errors.serie}</div>}
            </div>
            <div className="gov-field">
              <label className="gov-label">Data de emissao</label>
              <input type="date" className="gov-input" value={formData.dataEmissao} onChange={e => updateField('dataEmissao', e.target.value)} />
            </div>
          </div>

          <div className="gov-form-row cols-2" style={{ marginTop: 12 }}>
            <div className="gov-field">
              <label className="gov-label gov-label-req">Natureza da operação</label>
              <input className="gov-input" value={formData.naturezaOperacao} onChange={e => updateField('naturezaOperacao', e.target.value)} />
            </div>
            <div className="gov-field">
              <label className="gov-label gov-label-req">CFOP</label>
              <select className={`gov-input ${errors.cfop ? 'error' : ''}`} value={formData.cfop} onChange={e => updateField('cfop', e.target.value)}>
                {cfops.map(cfop => <option key={cfop.code} value={cfop.code}>{cfop.code} - {cfop.desc}</option>)}
              </select>
              {errors.cfop && <div className="gov-field-error">{errors.cfop}</div>}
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
              <label className="gov-label gov-label-req">Emitente</label>
              <input className={`gov-input ${errors.emitenteNome ? 'error' : ''}`} value={formData.emitenteNome} onChange={e => updateField('emitenteNome', e.target.value)} />
              {errors.emitenteNome && <div className="gov-field-error">{errors.emitenteNome}</div>}
            </div>
            <div className="gov-field">
              <label className="gov-label gov-label-req">CNPJ emitente</label>
              <input className={`gov-input ${errors.emitenteCnpj ? 'error' : ''}`} value={formData.emitenteCnpj} onChange={e => updateField('emitenteCnpj', e.target.value)} />
              {errors.emitenteCnpj && <div className="gov-field-error">{errors.emitenteCnpj}</div>}
            </div>
          </div>
          <div className="gov-form-row cols-2" style={{ marginTop: 12 }}>
            <div className="gov-field">
              <label className="gov-label gov-label-req">Destinatario</label>
              <input className={`gov-input ${errors.destinatarioNome ? 'error' : ''}`} value={formData.destinatarioNome} onChange={e => updateField('destinatarioNome', e.target.value)} />
              {errors.destinatarioNome && <div className="gov-field-error">{errors.destinatarioNome}</div>}
            </div>
            <div className="gov-field">
              <label className="gov-label">Documento / Pais</label>
              <input className="gov-input" value={formData.destinatarioDocumento} onChange={e => updateField('destinatarioDocumento', e.target.value)} />
            </div>
          </div>
        </div>
      </div>

      <div className="gov-card" style={{ marginBottom: 16 }}>
        <div className="gov-card-header">
          <h3>Itens da NF-e</h3>
          <button className="gov-btn gov-btn-sm gov-btn-outline" onClick={addItem}>
            <Plus size={14} /> Adicionar item
          </button>
        </div>
        <div className="gov-card-body">
          {errors.itens && (
            <div className="gov-alert gov-alert-danger" style={{ marginBottom: 12 }}>
              <AlertCircle size={16} />
              <span>{errors.itens}</span>
            </div>
          )}

          {formData.itens.map(item => (
            <div key={item.id} className="gov-form-row cols-5" style={{ marginBottom: 8 }}>
              <div className="gov-field">
                <input className="gov-input" placeholder="Descrição" value={item.descricao} onChange={e => updateItem(item.id, 'descricao', e.target.value)} />
              </div>
              <div className="gov-field">
                <input className="gov-input" placeholder="NCM" value={item.ncm} onChange={e => updateItem(item.id, 'ncm', e.target.value)} />
              </div>
              <div className="gov-field">
                <input type="number" className="gov-input" placeholder="Qtd" value={item.quantidade} onChange={e => updateItem(item.id, 'quantidade', e.target.value)} />
              </div>
              <div className="gov-field">
                <input type="number" className="gov-input" placeholder="Unitario" value={item.valorUnitario} onChange={e => updateItem(item.id, 'valorUnitario', e.target.value)} />
              </div>
              <div className="gov-field" style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 8 }}>
                <input type="number" className="gov-input" placeholder="Total" value={item.valorTotal} onChange={e => updateItem(item.id, 'valorTotal', e.target.value)} />
                <button className="gov-btn gov-btn-sm gov-btn-danger" onClick={() => removeItem(item.id)}><Trash2 size={14} /></button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="gov-card">
        <div className="gov-card-header">
          <h3>DANFE simplificado</h3>
          <span className="gov-badge gov-badge-neutral">Simulação fiscal</span>
        </div>
        <div className="gov-card-body">
          <div style={{ border: '2px solid #071D41', borderRadius: 8, padding: 20, background: 'white' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, borderBottom: '2px solid #071D41', paddingBottom: 12, marginBottom: 12 }}>
              <div>
                <div style={{ fontSize: 18, fontWeight: 900, color: '#071D41' }}>DANFE - Documento Auxiliar da NF-e</div>
                <div style={{ fontSize: 12, color: '#555' }}>Documento fiscal de prática operacional</div>
              </div>
              <div style={{ textAlign: 'right', fontFamily: 'monospace', fontWeight: 800 }}>
                NF-e {formData.numero}/{formData.serie}
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, fontSize: 13, marginBottom: 12 }}>
              <div><strong>Emitente:</strong> {formData.emitenteNome || '-'}</div>
              <div><strong>Destinatario:</strong> {formData.destinatarioNome || '-'}</div>
              <div><strong>Natureza:</strong> {formData.naturezaOperacao}</div>
              <div><strong>CFOP:</strong> {formData.cfop}</div>
            </div>
            <table className="gov-table">
              <thead>
                <tr>
                  <th>Descricao</th>
                  <th>NCM</th>
                  <th>Qtd</th>
                  <th style={{ textAlign: 'right' }}>Total</th>
                </tr>
              </thead>
              <tbody>
                {formData.itens.map(item => (
                  <tr key={`danfe-${item.id}`}>
                    <td>{item.descricao || '-'}</td>
                    <td>{item.ncm || '-'}</td>
                    <td>{item.quantidade || '-'}</td>
                    <td style={{ textAlign: 'right', fontWeight: 700 }}>
                      R$ {Number(item.valorTotal || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 12, fontSize: 18, fontWeight: 900, color: '#168821' }}>
              Valor da NF-e: R$ {totals.valorNota.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
