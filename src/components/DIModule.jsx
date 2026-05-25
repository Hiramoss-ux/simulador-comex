import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, FileText, Save } from 'lucide-react';
import { cfopsImportacao, incoterms, moedas, paises, urfs, viasTransporte } from '../data/comexReferenceData';

const STATUS_OPTIONS = [
  'RASCUNHO',
  'REGISTRADA',
  'EM_CONFERENCIA',
  'DESEMBARACADA',
  'CANCELADA',
];

const DI_VS_DUIMP = [
  {
    tema: 'Modelo operacional',
    di: 'Documento legado orientado por adicoes e dados distribuidos entre sistemas.',
    duimp: 'Modelo integrado do Portal Unico, com dados reaproveitados no catalogo, LPCO e documentos.',
  },
  {
    tema: 'Tratamento administrativo',
    di: 'Licenciamento e anuencias historicamente tratados em fluxos apartados.',
    duimp: 'LPCO/LI e controles administrativos tendem a ser integrados ao fluxo unico.',
  },
  {
    tema: 'Dados da mercadoria',
    di: 'Enfase em adicoes, NCM, VMLE, frete, seguro, peso e descricao por adicao.',
    duimp: 'Maior foco em item/catalogo, atributos e reuso de dados para reduzir retrabalho.',
  },
  {
    tema: 'Uso no simulador',
    di: 'Referência operacional para entender o modelo anterior de importação.',
    duimp: 'Modulo principal e moderno de declaracao de importacao no projeto.',
  },
];

function onlyDigits(value) {
  return String(value || '').replace(/\D/g, '');
}

function generateDINumber() {
  const year = String(new Date().getFullYear()).slice(-2);
  const seq = String(Math.floor(1000000 + Math.random() * 8999999));
  return `${year}/${seq}-0`;
}

function getFirstItem(activeOperation) {
  const docs = activeOperation?.documentos || {};
  const sources = [
    docs.duimp?.itens,
    docs.invoice?.items,
    docs.purchaseOrder?.items,
    docs.proforma?.items,
    docs.notaFiscal?.itens,
  ];
  const source = sources.find(items => Array.isArray(items) && items.length > 0);
  return source?.[0] || {};
}

function getCountryLabel(code) {
  return paises.find(pais => pais.code === code)?.name || code || '-';
}

function getUrLabel(code) {
  return urfs.find(urf => urf.code === code)?.name || code || '-';
}

function getViaLabel(code) {
  return viasTransporte.find(via => via.code === code)?.name || code || '-';
}

function buildInitialForm(activeOperation, activeEmpresa, activeEmpresaExterior) {
  const docs = activeOperation?.documentos || {};
  if (docs.di) return docs.di;

  const duimp = docs.duimp || {};
  const firstItem = getFirstItem(activeOperation);
  const empresaBR = activeEmpresa || activeOperation?.empresaBR;
  const empresaExterior = activeEmpresaExterior || activeOperation?.empresaExterior;
  const paisOrigem = duimp.paisOrigem || empresaExterior?.pais || 'CN';
  const valorVMLE = Number(
    firstItem.valorVMLE
    || firstItem.valorFOB
    || firstItem.valorTotal
    || firstItem.total
    || duimp.valorCIF
    || 0,
  );
  const valorFrete = Number(firstItem.valorFrete || activeOperation?.financeiro?.frete || 0);
  const valorSeguro = Number(firstItem.valorSeguro || activeOperation?.financeiro?.seguro || 0);

  return {
    numero: generateDINumber(),
    status: 'RASCUNHO',
    dataRegistro: new Date().toISOString().slice(0, 10),
    referenciaDuimp: duimp.numero || '',
    importadorNome: empresaBR?.razaoSocial || duimp.importador || '',
    importadorCnpj: empresaBR?.cnpj || duimp.cnpj || '',
    fornecedorNome: empresaExterior?.nome || duimp.fornecedorNome || '',
    paisOrigem,
    paisProcedencia: duimp.paisProcedencia || paisOrigem,
    urfDespacho: duimp.urfDespacho || duimp.urf || '',
    viaTransporte: duimp.viaTransporte || '01',
    incoterm: duimp.incoterm || docs.invoice?.incoterm || 'CIF',
    moeda: duimp.moeda || docs.invoice?.moeda || 'USD',
    cfop: '3.102',
    formaPagamento: duimp.formaPagamento || 'REMESSA',
    ncm: firstItem.ncm || duimp.ncm || '',
    descricaoMercadoria: firstItem.descricao || firstItem.desc || duimp.descMerc || '',
    quantidade: firstItem.quantidade || firstItem.qty || '',
    unidade: firstItem.unidade || 'UN',
    pesoLiquido: firstItem.pesoLiq || firstItem.pesoLiquido || '',
    pesoBruto: firstItem.pesoBruto || firstItem.pesoLiq || '',
    valorVMLE: valorVMLE || '',
    valorFrete: valorFrete || '',
    valorSeguro: valorSeguro || '',
    adicoes: [
      {
        id: 1,
        numero: '001',
        ncm: firstItem.ncm || duimp.ncm || '',
        descricao: firstItem.descricao || firstItem.desc || duimp.descMerc || '',
        valorVMLE: valorVMLE || '',
      },
    ],
    observacoes: 'DI legacy criada para comparação operacional. No projeto, a DUIMP é o fluxo principal moderno.',
  };
}

function validateForm(formData) {
  const errors = {};
  if (!formData.importadorNome) errors.importadorNome = 'Informe o importador';
  if (!formData.importadorCnpj) errors.importadorCnpj = 'Informe o CNPJ do importador';
  if (!formData.fornecedorNome) errors.fornecedorNome = 'Informe o fornecedor';
  if (onlyDigits(formData.ncm).length < 6) errors.ncm = 'Informe uma NCM com pelo menos 6 digitos';
  if (!formData.descricaoMercadoria) errors.descricaoMercadoria = 'Informe a descricao da mercadoria';
  if (Number(formData.valorVMLE || 0) <= 0) errors.valorVMLE = 'Informe o VMLE';
  return errors;
}

function getStatusBadge(status) {
  if (status === 'DESEMBARACADA') return 'gov-badge-success';
  if (status === 'CANCELADA') return 'gov-badge-danger';
  if (status === 'EM_CONFERENCIA') return 'gov-badge-warning';
  if (status === 'REGISTRADA') return 'gov-badge-info';
  return 'gov-badge-neutral';
}

export default function DIModule({
  activeEmpresa,
  activeEmpresaExterior,
  activeOperation,
  saveDocument,
  addOperationEvent,
  ensureOperationType,
}) {
  const [formData, setFormData] = useState(() => buildInitialForm(activeOperation, activeEmpresa, activeEmpresaExterior));
  const [errors, setErrors] = useState({});
  const [savedMessage, setSavedMessage] = useState('');

  useEffect(() => {
    ensureOperationType?.('IMPORTACAO');
  }, [ensureOperationType]);

  useEffect(() => {
    setFormData(buildInitialForm(activeOperation, activeEmpresa, activeEmpresaExterior));
    setErrors({});
    setSavedMessage('');
  }, [activeOperation?.id, activeEmpresa, activeEmpresaExterior]);

  const totals = useMemo(() => {
    const vmle = Number(formData.valorVMLE || 0);
    const frete = Number(formData.valorFrete || 0);
    const seguro = Number(formData.valorSeguro || 0);
    const valorAduaneiro = vmle + frete + seguro;
    return {
      vmle,
      frete,
      seguro,
      valorAduaneiro,
      impostoImportacao: valorAduaneiro * 0.12,
      ipi: valorAduaneiro * 0.08,
      pisCofins: valorAduaneiro * 0.1165,
    };
  }, [formData.valorFrete, formData.valorSeguro, formData.valorVMLE]);

  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setErrors(prev => ({ ...prev, [field]: undefined }));
    setSavedMessage('');
  };

  const updateAdicao = (id, field, value) => {
    setFormData(prev => ({
      ...prev,
      adicoes: prev.adicoes.map(adicao => adicao.id === id ? { ...adicao, [field]: value } : adicao),
    }));
  };

  const saveDI = (nextStatus = formData.status) => {
    const validationErrors = validateForm(formData);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    const di = {
      ...formData,
      status: nextStatus,
      ncm: onlyDigits(formData.ncm),
      valorVMLE: Number(formData.valorVMLE || 0),
      valorFrete: Number(formData.valorFrete || 0),
      valorSeguro: Number(formData.valorSeguro || 0),
      valorAduaneiro: totals.valorAduaneiro,
      tributosEstimados: totals.impostoImportacao + totals.ipi + totals.pisCofins,
      operationId: activeOperation?.id || null,
      updatedAt: new Date().toISOString(),
    };

    saveDocument?.('di', di);
    addOperationEvent?.({
      tipo: 'DI',
      descricao: `DI legacy ${di.numero} salva com status ${nextStatus} para estudo comparativo com DUIMP.`,
    });
    setFormData(di);
    setSavedMessage(`DI ${di.numero} salva com status ${nextStatus}.`);
  };

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, marginBottom: 20, flexWrap: 'wrap' }}>
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#071D41' }}>DI Legacy - Declaracao de Importacao</h2>
          <p style={{ fontSize: 13, color: '#666', marginTop: 4 }}>
            Referencia didatica do modelo legado de importacao, comparado com a DUIMP moderna.
          </p>
          {activeOperation && (
            <div style={{ fontSize: 12, color: '#555', marginTop: 6 }}>
              Operação vinculada: <strong>{activeOperation.id}</strong> ({activeOperation.tipo})
            </div>
          )}
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          <button className="gov-btn gov-btn-outline gov-btn-lg" onClick={() => saveDI('RASCUNHO')}>
            <Save size={16} /> Salvar rascunho
          </button>
          <button className="gov-btn gov-btn-primary gov-btn-lg" onClick={() => saveDI('REGISTRADA')}>
            <FileText size={16} /> Registrar DI
          </button>
          <button className="gov-btn gov-btn-success gov-btn-lg" onClick={() => saveDI('DESEMBARACADA')}>
            <CheckCircle2 size={16} /> Desembaracar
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
          DI legacy e mantida aqui apenas para estudo historico. Para o fluxo operacional moderno
          do projeto, use a DUIMP no grupo Importacao.
        </span>
      </div>

      <div className="gov-card" style={{ marginBottom: 16 }}>
        <div className="gov-card-header">
          <h3>DI vs DUIMP</h3>
          <span className="gov-badge gov-badge-info">Referência operacional</span>
        </div>
        <div className="gov-card-body">
          <table className="gov-table">
            <thead>
              <tr>
                <th>Tema</th>
                <th>DI legacy</th>
                <th>DUIMP</th>
              </tr>
            </thead>
            <tbody>
              {DI_VS_DUIMP.map(row => (
                <tr key={row.tema}>
                  <td style={{ fontWeight: 700 }}>{row.tema}</td>
                  <td>{row.di}</td>
                  <td>{row.duimp}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="gov-card" style={{ marginBottom: 16 }}>
        <div className="gov-card-header">
          <h3>Dados gerais da DI</h3>
          <span className={`gov-badge ${getStatusBadge(formData.status)}`}>{formData.status}</span>
        </div>
        <div className="gov-card-body">
          <div className="gov-form-row cols-4">
            <div className="gov-field">
              <label className="gov-label">Numero DI</label>
              <input className="gov-input" value={formData.numero} onChange={e => updateField('numero', e.target.value)} />
            </div>
            <div className="gov-field">
              <label className="gov-label">Status</label>
              <select className="gov-input" value={formData.status} onChange={e => updateField('status', e.target.value)}>
                {STATUS_OPTIONS.map(status => <option key={status} value={status}>{status}</option>)}
              </select>
            </div>
            <div className="gov-field">
              <label className="gov-label">Data registro</label>
              <input type="date" className="gov-input" value={formData.dataRegistro} onChange={e => updateField('dataRegistro', e.target.value)} />
            </div>
            <div className="gov-field">
              <label className="gov-label">Ref. DUIMP</label>
              <input className="gov-input" value={formData.referenciaDuimp} onChange={e => updateField('referenciaDuimp', e.target.value)} />
            </div>
          </div>

          <div className="gov-form-row cols-2" style={{ marginTop: 12 }}>
            <div className="gov-field">
              <label className="gov-label gov-label-req">Importador</label>
              <input className={`gov-input ${errors.importadorNome ? 'error' : ''}`} value={formData.importadorNome} onChange={e => updateField('importadorNome', e.target.value)} />
              {errors.importadorNome && <div className="gov-field-error">{errors.importadorNome}</div>}
            </div>
            <div className="gov-field">
              <label className="gov-label gov-label-req">CNPJ</label>
              <input className={`gov-input ${errors.importadorCnpj ? 'error' : ''}`} value={formData.importadorCnpj} onChange={e => updateField('importadorCnpj', e.target.value)} />
              {errors.importadorCnpj && <div className="gov-field-error">{errors.importadorCnpj}</div>}
            </div>
          </div>

          <div className="gov-form-row cols-3">
            <div className="gov-field">
              <label className="gov-label gov-label-req">Fornecedor</label>
              <input className={`gov-input ${errors.fornecedorNome ? 'error' : ''}`} value={formData.fornecedorNome} onChange={e => updateField('fornecedorNome', e.target.value)} />
              {errors.fornecedorNome && <div className="gov-field-error">{errors.fornecedorNome}</div>}
            </div>
            <div className="gov-field">
              <label className="gov-label">Pais origem</label>
              <select className="gov-input" value={formData.paisOrigem} onChange={e => updateField('paisOrigem', e.target.value)}>
                {paises.map(pais => <option key={pais.code} value={pais.code}>{pais.name}</option>)}
              </select>
            </div>
            <div className="gov-field">
              <label className="gov-label">Pais procedencia</label>
              <select className="gov-input" value={formData.paisProcedencia} onChange={e => updateField('paisProcedencia', e.target.value)}>
                {paises.map(pais => <option key={pais.code} value={pais.code}>{pais.name}</option>)}
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="gov-card" style={{ marginBottom: 16 }}>
        <div className="gov-card-header">
          <h3>Despacho e condicoes comerciais</h3>
        </div>
        <div className="gov-card-body">
          <div className="gov-form-row cols-4">
            <div className="gov-field">
              <label className="gov-label">URF despacho</label>
              <select className="gov-input" value={formData.urfDespacho} onChange={e => updateField('urfDespacho', e.target.value)}>
                <option value="">Selecione...</option>
                {urfs.map(urf => <option key={urf.code} value={urf.code}>{urf.code} - {urf.name}</option>)}
              </select>
            </div>
            <div className="gov-field">
              <label className="gov-label">Via transporte</label>
              <select className="gov-input" value={formData.viaTransporte} onChange={e => updateField('viaTransporte', e.target.value)}>
                {viasTransporte.map(via => <option key={via.code} value={via.code}>{via.code} - {via.name}</option>)}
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
          </div>

          <div className="gov-form-row cols-3">
            <div className="gov-field">
              <label className="gov-label">CFOP entrada</label>
              <select className="gov-input" value={formData.cfop} onChange={e => updateField('cfop', e.target.value)}>
                {cfopsImportacao.map(cfop => <option key={cfop.code} value={cfop.code}>{cfop.code} - {cfop.desc}</option>)}
              </select>
            </div>
            <div className="gov-field">
              <label className="gov-label">Forma pagamento</label>
              <input className="gov-input" value={formData.formaPagamento} onChange={e => updateField('formaPagamento', e.target.value)} />
            </div>
            <div className="gov-field">
              <label className="gov-label">Resumo</label>
              <div style={{ fontSize: 13, color: '#555', paddingTop: 8 }}>
                {getUrLabel(formData.urfDespacho)} / {getViaLabel(formData.viaTransporte)}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="gov-card" style={{ marginBottom: 16 }}>
        <div className="gov-card-header">
          <h3>Adicao simplificada</h3>
          <span className="gov-badge gov-badge-neutral">DI trabalha por adicoes</span>
        </div>
        <div className="gov-card-body">
          <div className="gov-form-row cols-4">
            <div className="gov-field">
              <label className="gov-label gov-label-req">NCM</label>
              <input className={`gov-input ${errors.ncm ? 'error' : ''}`} value={formData.ncm} onChange={e => updateField('ncm', e.target.value)} />
              {errors.ncm && <div className="gov-field-error">{errors.ncm}</div>}
            </div>
            <div className="gov-field">
              <label className="gov-label">Quantidade</label>
              <input type="number" className="gov-input" value={formData.quantidade} onChange={e => updateField('quantidade', e.target.value)} />
            </div>
            <div className="gov-field">
              <label className="gov-label">Unidade</label>
              <input className="gov-input" value={formData.unidade} onChange={e => updateField('unidade', e.target.value)} />
            </div>
            <div className="gov-field">
              <label className="gov-label">Peso liquido</label>
              <input type="number" className="gov-input" value={formData.pesoLiquido} onChange={e => updateField('pesoLiquido', e.target.value)} />
            </div>
          </div>

          <div className="gov-field">
            <label className="gov-label gov-label-req">Descricao mercadoria</label>
            <textarea className={`gov-input ${errors.descricaoMercadoria ? 'error' : ''}`} rows={3} value={formData.descricaoMercadoria} onChange={e => updateField('descricaoMercadoria', e.target.value)} />
            {errors.descricaoMercadoria && <div className="gov-field-error">{errors.descricaoMercadoria}</div>}
          </div>

          <div className="gov-form-row cols-3">
            <div className="gov-field">
              <label className="gov-label gov-label-req">VMLE</label>
              <input type="number" className={`gov-input ${errors.valorVMLE ? 'error' : ''}`} value={formData.valorVMLE} onChange={e => updateField('valorVMLE', e.target.value)} />
              {errors.valorVMLE && <div className="gov-field-error">{errors.valorVMLE}</div>}
            </div>
            <div className="gov-field">
              <label className="gov-label">Frete</label>
              <input type="number" className="gov-input" value={formData.valorFrete} onChange={e => updateField('valorFrete', e.target.value)} />
            </div>
            <div className="gov-field">
              <label className="gov-label">Seguro</label>
              <input type="number" className="gov-input" value={formData.valorSeguro} onChange={e => updateField('valorSeguro', e.target.value)} />
            </div>
          </div>

          {formData.adicoes.map(adicao => (
            <div key={adicao.id} className="gov-card" style={{ padding: 14, marginTop: 8, background: '#F8FAFB' }}>
              <div className="gov-form-row cols-4">
                <div className="gov-field">
                  <label className="gov-label">Adicao</label>
                  <input className="gov-input" value={adicao.numero} onChange={e => updateAdicao(adicao.id, 'numero', e.target.value)} />
                </div>
                <div className="gov-field">
                  <label className="gov-label">NCM adicao</label>
                  <input className="gov-input" value={adicao.ncm} onChange={e => updateAdicao(adicao.id, 'ncm', e.target.value)} />
                </div>
                <div className="gov-field">
                  <label className="gov-label">VMLE adicao</label>
                  <input type="number" className="gov-input" value={adicao.valorVMLE} onChange={e => updateAdicao(adicao.id, 'valorVMLE', e.target.value)} />
                </div>
                <div className="gov-field">
                  <label className="gov-label">Pais</label>
                  <div style={{ fontSize: 13, paddingTop: 9 }}>{getCountryLabel(formData.paisOrigem)}</div>
                </div>
              </div>
              <div className="gov-field" style={{ marginBottom: 0 }}>
                <label className="gov-label">Descricao da adicao</label>
                <input className="gov-input" value={adicao.descricao} onChange={e => updateAdicao(adicao.id, 'descricao', e.target.value)} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="gov-card">
        <div className="gov-card-header">
          <h3>Resumo e tributos estimados</h3>
          <span className="gov-badge gov-badge-warning">Cálculo referencial</span>
        </div>
        <div className="gov-card-body">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 12, marginBottom: 16 }}>
            <div className="gov-card" style={{ padding: 14 }}>
              <div className="gov-label">VMLE</div>
              <strong>{formData.moeda} {totals.vmle.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</strong>
            </div>
            <div className="gov-card" style={{ padding: 14 }}>
              <div className="gov-label">Valor aduaneiro</div>
              <strong>{formData.moeda} {totals.valorAduaneiro.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</strong>
            </div>
            <div className="gov-card" style={{ padding: 14 }}>
              <div className="gov-label">II estimado</div>
              <strong>{formData.moeda} {totals.impostoImportacao.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</strong>
            </div>
            <div className="gov-card" style={{ padding: 14 }}>
              <div className="gov-label">IPI estimado</div>
              <strong>{formData.moeda} {totals.ipi.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</strong>
            </div>
            <div className="gov-card" style={{ padding: 14 }}>
              <div className="gov-label">PIS/COFINS estimado</div>
              <strong>{formData.moeda} {totals.pisCofins.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</strong>
            </div>
          </div>

          <div style={{ border: '2px solid #071D41', borderRadius: 8, padding: 20, background: 'white' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, borderBottom: '2px solid #071D41', paddingBottom: 12, marginBottom: 14 }}>
              <div>
                <div style={{ fontSize: 22, fontWeight: 900, color: '#071D41' }}>DECLARACAO DE IMPORTACAO - DI</div>
                <div style={{ fontSize: 12, color: '#555' }}>Declaração simplificada para prática operacional</div>
              </div>
              <div style={{ textAlign: 'right', fontFamily: 'monospace', fontWeight: 800 }}>
                {formData.numero}<br />
                <span className={`gov-badge ${getStatusBadge(formData.status)}`}>{formData.status}</span>
              </div>
            </div>

            <table className="gov-table">
              <tbody>
                <tr><td style={{ fontWeight: 700 }}>Importador</td><td>{formData.importadorNome || '-'}</td></tr>
                <tr><td style={{ fontWeight: 700 }}>Fornecedor</td><td>{formData.fornecedorNome || '-'}</td></tr>
                <tr><td style={{ fontWeight: 700 }}>Origem / Procedencia</td><td>{getCountryLabel(formData.paisOrigem)} / {getCountryLabel(formData.paisProcedencia)}</td></tr>
                <tr><td style={{ fontWeight: 700 }}>NCM / Mercadoria</td><td>{formData.ncm || '-'} - {formData.descricaoMercadoria || '-'}</td></tr>
                <tr><td style={{ fontWeight: 700 }}>Valor aduaneiro</td><td>{formData.moeda} {totals.valorAduaneiro.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td></tr>
              </tbody>
            </table>
            <p style={{ marginTop: 14, color: '#555', fontSize: 12 }}>{formData.observacoes}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
