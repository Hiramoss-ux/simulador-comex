import React, { useEffect, useMemo, useState } from 'react';
import {
  Award, BookOpen, Building2, CheckCircle, FileText, Globe,
  Info, Plus, Save, Send, Trash2, AlertTriangle, Download,
} from 'lucide-react';
import { exportSimplePdf, pdfFormatters } from '../utils/pdfExport';

// ── Acordos comerciais com regras de origem mockadas (educacional) ──────────
const ACORDOS = [
  {
    id: 'mercosul',
    nome: 'Mercosul (ACE-18)',
    tipo: 'preferencial',
    paises: ['AR', 'PY', 'UY'],
    descricao: 'União aduaneira com livre comércio entre os Estados Partes. Regra: salto tarifário ou conteúdo regional ≥ 60%.',
    regraGeral: 'Salto de 4 dígitos da NCM (CTH) ou conteúdo regional Mercosul ≥ 60% (FOB).',
    entidades: ['FIESP', 'FIRJAN', 'CIESP', 'AEB', 'FIEMG'],
  },
  {
    id: 'aladi',
    nome: 'ALADI (AAP / ACE)',
    tipo: 'preferencial',
    paises: ['CL', 'MX', 'CO', 'PE', 'EC', 'BO', 'VE', 'CU'],
    descricao: 'Associação Latino-Americana de Integração — acordos bilaterais com tarifa preferencial.',
    regraGeral: 'Critério A (totalmente obtida) ou B (substancialmente transformada) com 50–60% de conteúdo regional dependendo do acordo.',
    entidades: ['FIESP', 'FIRJAN', 'AEB'],
  },
  {
    id: 'mercosul-israel',
    nome: 'Mercosul-Israel',
    tipo: 'preferencial',
    paises: ['IL'],
    descricao: 'Acordo de livre comércio com Israel. Vigente desde 2010.',
    regraGeral: 'Critério de salto tarifário a 4 dígitos ou conteúdo regional ≥ 60% (CIF).',
    entidades: ['FIESP', 'AEB'],
  },
  {
    id: 'mercosul-egito',
    nome: 'Mercosul-Egito',
    tipo: 'preferencial',
    paises: ['EG'],
    descricao: 'Acordo de livre comércio Mercosul-Egito. Vigente desde 2017, com cronograma de desgravação tarifária.',
    regraGeral: 'CTH (mudança de classificação tarifária) ou conteúdo regional ≥ 60%.',
    entidades: ['FIESP', 'AEB'],
  },
  {
    id: 'mercosul-india',
    nome: 'Mercosul-Índia (PTA)',
    tipo: 'preferencial',
    paises: ['IN'],
    descricao: 'Preferencial Trade Agreement entre Mercosul e Índia, com lista positiva de produtos.',
    regraGeral: 'Conteúdo regional Mercosul ≥ 60% (CIF) e produto na lista positiva do acordo.',
    entidades: ['FIESP', 'AEB'],
  },
  {
    id: 'aladi-cuba',
    nome: 'ALADI ACE-62 (Cuba)',
    tipo: 'preferencial',
    paises: ['CU'],
    descricao: 'Acordo de Complementação Econômica Brasil-Cuba.',
    regraGeral: 'Critério A ou B com conteúdo regional ≥ 50%.',
    entidades: ['FIESP', 'FIRJAN'],
  },
  {
    id: 'naopreferencial',
    nome: 'Não-Preferencial (ICC)',
    tipo: 'naopreferencial',
    paises: ['*'],
    descricao: 'Certificado de origem não-preferencial — uso geral para mercados sem acordo (EUA, UE, China, etc.). Usado em casos de antidumping ou exigência de comprovação de origem.',
    regraGeral: 'Origem da última transformação substancial. Sem benefício tarifário.',
    entidades: ['FIESP', 'FIRJAN', 'CIESP', 'FIEMG', 'Câmaras de Comércio'],
  },
];

const CRITERIOS = [
  { id: 'A', label: 'A — Totalmente obtida', descricao: 'Mercadoria integralmente produzida no território da parte exportadora (e.g., minerais extraídos, produtos agrícolas colhidos, animais nascidos e criados).' },
  { id: 'B', label: 'B — Substancialmente transformada', descricao: 'Mercadoria fabricada com insumos importados, mas com mudança de classificação tarifária (geralmente NCM a 4 dígitos) ou processo significativo.' },
  { id: 'C', label: 'C — Conteúdo regional mínimo', descricao: 'Mercadoria com conteúdo regional (matéria-prima e/ou mão de obra local) atingindo o percentual exigido pelo acordo (geralmente 50–60% do valor FOB).' },
  { id: 'D', label: 'D — Regra específica de origem (REO)', descricao: 'Aplicação de regra específica para o produto/NCM, definida no anexo do acordo (e.g., setor automotivo, têxtil).' },
];

// Países (ISO-2 → nome em PT)
const PAISES_NOMES = {
  AR: 'Argentina', PY: 'Paraguai', UY: 'Uruguai', CL: 'Chile', MX: 'México',
  CO: 'Colômbia', PE: 'Peru', EC: 'Equador', BO: 'Bolívia', VE: 'Venezuela',
  CU: 'Cuba', IL: 'Israel', EG: 'Egito', IN: 'Índia',
  US: 'Estados Unidos', CN: 'China', DE: 'Alemanha', JP: 'Japão',
  FR: 'França', IT: 'Itália', ES: 'Espanha', GB: 'Reino Unido',
  PT: 'Portugal', NL: 'Países Baixos',
};

// Status do CO
const STATUS_LABELS = {
  RASCUNHO: 'Rascunho',
  SOLICITADO: 'Solicitado à entidade',
  EMITIDO: 'Emitido',
  USADO: 'Usado em desembaraço',
  EXPIRADO: 'Expirado',
};

const STATUS_COLORS = {
  RASCUNHO:   { bg: '#F0F0F0', cor: '#555' },
  SOLICITADO: { bg: '#FEF3C7', cor: '#B45309' },
  EMITIDO:    { bg: '#DCEFD8', cor: '#0C5621' },
  USADO:      { bg: '#E0EDFF', cor: '#1351B4' },
  EXPIRADO:   { bg: '#FEE2E2', cor: '#7F1D1D' },
};

// ── Helpers ─────────────────────────────────────────────────────────────────
function gerarNumeroCO(acordoId) {
  const ano = new Date().getFullYear().toString().slice(-2);
  const seq = String(Math.floor(Math.random() * 99999)).padStart(5, '0');
  const prefixo = acordoId === 'naopreferencial' ? 'CO' : acordoId.slice(0, 2).toUpperCase();
  return `${prefixo}-${ano}-${seq}`;
}

function getAcordo(id) {
  return ACORDOS.find(a => a.id === id);
}

function inferirAcordoSugerido(paisDestino) {
  if (!paisDestino) return '';
  return ACORDOS.find(a => a.paises.includes(paisDestino))?.id || 'naopreferencial';
}

function dataHoje() {
  return new Date().toISOString().slice(0, 10);
}

function dataValidade(diasFrente = 180) {
  const d = new Date();
  d.setDate(d.getDate() + diasFrente);
  return d.toISOString().slice(0, 10);
}

function buildCertificadoPdfDefinition({ form, acordo, criterio, empresa, importador, activeOperation }) {
  const numero = form.numero || 'rascunho';
  const paisDestino = PAISES_NOMES[form.paisDestino] || form.paisDestino || '-';
  const tipoOrigem = acordo?.tipo === 'preferencial' ? 'Origem Preferencial' : 'Origem Não-Preferencial';

  return {
    filename: `certificado-origem-${numero}.pdf`,
    title: 'CERTIFICADO DE ORIGEM',
    subtitle: `${acordo?.nome || 'Acordo Comercial'} - ${tipoOrigem}. Simulação documental do Simulador COMEX.`,
    metadata: [
      { label: 'Número', value: numero },
      { label: 'Status', value: STATUS_LABELS[form.status] || form.status },
      { label: 'Operação', value: activeOperation?.id || '-' },
      { label: 'Entidade emissora', value: form.entidade || '-' },
    ],
    sections: [
      {
        title: 'Partes',
        rows: [
          { label: 'Exportador', value: empresa?.razaoSocial || 'Empresa Brasileira' },
          { label: 'CNPJ exportador', value: empresa?.cnpj || '-' },
          { label: 'Importador / Consignatario', value: importador?.nome || '-' },
          { label: 'Pais de destino', value: paisDestino },
        ],
      },
      {
        title: 'Origem e acordo',
        rows: [
          { label: 'Acordo', value: acordo?.nome || form.acordo || '-' },
          { label: 'Tipo', value: tipoOrigem },
          { label: 'Critério', value: criterio?.label || form.criterio || '-' },
          { label: 'Regra geral', value: acordo?.regraGeral || '-' },
        ],
      },
      {
        title: 'Mercadoria',
        rows: [
          { label: 'Descricao', value: form.mercadoria || '-' },
          { label: 'NCM', value: form.ncm || '-' },
          { label: 'Quantidade', value: `${form.quantidade || 0} ${form.unidade || ''}` },
          { label: 'Valor FOB', value: `${form.moeda || ''} ${pdfFormatters.money(form.valorFOB)}` },
        ],
      },
      {
        title: 'Embarque e validade',
        rows: [
          { label: 'Transporte', value: form.transporte || '-' },
          { label: 'Porto de embarque', value: form.portoEmbarque || '-' },
          { label: 'Porto de destino', value: form.portoDestino || '-' },
          { label: 'Data de emissao', value: form.dataEmissao || '-' },
          { label: 'Validade', value: form.dataValidade || '-' },
        ],
      },
    ],
    notes: [
      criterio?.descricao || '',
      form.observacoes || 'Certificado gerado para prática operacional.',
      'Em operações reais, carimbo e assinatura devem ser emitidos por entidade habilitada.',
    ].filter(Boolean),
  };
}

// ── Componente principal ────────────────────────────────────────────────────
export default function CertificadoOrigemModule({
  activeOperation, activeEmpresa, activeEmpresaExterior,
  saveDocument, addOperationEvent,
}) {
  const [tab, setTab] = useState('emitir');
  const certificadoSalvo = activeOperation?.documentos?.certificadoOrigem || null;

  // Form state
  const [form, setForm] = useState(() => ({
    acordo:        '',
    criterio:      'B',
    numero:        '',
    dataEmissao:   dataHoje(),
    dataValidade:  dataValidade(180),
    entidade:      '',
    paisDestino:   '',
    mercadoria:    '',
    ncm:           '',
    quantidade:    '',
    unidade:       'kg',
    valorFOB:      '',
    moeda:         'USD',
    transporte:    'Marítimo',
    portoEmbarque: '',
    portoDestino:  '',
    observacoes:   '',
    status:        'RASCUNHO',
  }));

  const [errors, setErrors] = useState({});
  const [feedback, setFeedback] = useState(null);

  // Pré-popular ao montar com dados da operação
  useEffect(() => {
    if (!activeOperation) return;

    const docs = activeOperation.documentos || {};
    const proforma = docs.proforma;
    const invoice = docs.invoice;
    const due = docs.due;
    const itens = invoice?.itens || proforma?.itens || due?.itens || [];

    // País de destino: prioriza DU-E (paisDestino), depois empresaExterior
    const paisDestino = due?.paisDestino || activeEmpresaExterior?.pais || activeEmpresaExterior?.codigoPais || '';

    setForm(prev => ({
      ...prev,
      acordo: prev.acordo || inferirAcordoSugerido(paisDestino),
      paisDestino: prev.paisDestino || paisDestino,
      mercadoria: prev.mercadoria || itens[0]?.descricao || '',
      ncm: prev.ncm || itens[0]?.ncm || due?.itens?.[0]?.ncm || '',
      quantidade: prev.quantidade || (itens[0]?.quantidade ?? ''),
      valorFOB: prev.valorFOB || (proforma?.totalFOB ?? invoice?.total ?? ''),
      moeda: prev.moeda || proforma?.moeda || invoice?.moeda || 'USD',
      portoEmbarque: prev.portoEmbarque || 'Santos/SP',
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeOperation?.id]);

  // Carregar certificado salvo (se existir) → modo "exibir"
  useEffect(() => {
    if (certificadoSalvo && certificadoSalvo.numero) {
      setForm(prev => ({ ...prev, ...certificadoSalvo }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [certificadoSalvo?.numero]);

  const acordoAtual = useMemo(() => getAcordo(form.acordo), [form.acordo]);
  const isEmitido = form.status === 'EMITIDO' || form.status === 'USADO';

  const update = (campo, valor) => setForm(p => ({ ...p, [campo]: valor }));

  const validar = () => {
    const e = {};
    if (!form.acordo) e.acordo = 'Selecione o acordo comercial';
    if (!form.paisDestino) e.paisDestino = 'Informe o país de destino';
    if (!form.mercadoria) e.mercadoria = 'Descreva a mercadoria';
    if (!form.ncm || form.ncm.replace(/\D/g, '').length < 6) e.ncm = 'NCM com pelo menos 6 dígitos';
    if (!form.quantidade) e.quantidade = 'Informe a quantidade';
    if (!form.valorFOB) e.valorFOB = 'Informe o valor FOB';
    if (!form.entidade) e.entidade = 'Selecione a entidade emissora';
    if (form.acordo && acordoAtual?.paises[0] !== '*' && !acordoAtual?.paises.includes(form.paisDestino)) {
      e.paisDestino = `Este acordo não cobre ${form.paisDestino}. Países: ${acordoAtual?.paises.join(', ')}`;
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const solicitar = () => {
    if (!validar()) return;
    const novo = { ...form, status: 'SOLICITADO', dataSolicitacao: dataHoje() };
    setForm(novo);
    saveDocument?.('certificadoOrigem', novo);
    addOperationEvent?.({
      tipo: 'CERTIFICADO',
      descricao: `Certificado de Origem solicitado à ${novo.entidade} — acordo ${acordoAtual?.nome}.`,
    });
    setFeedback({ tipo: 'sucesso', msg: 'Solicitação enviada à entidade emissora. Aguardando emissão.' });
  };

  const emitir = () => {
    if (!validar()) return;
    const numero = form.numero || gerarNumeroCO(form.acordo);
    const novo = {
      ...form,
      numero,
      status: 'EMITIDO',
      dataEmissao: form.dataEmissao || dataHoje(),
    };
    setForm(novo);
    saveDocument?.('certificadoOrigem', novo);
    addOperationEvent?.({
      tipo: 'CERTIFICADO',
      descricao: `Certificado de Origem ${numero} emitido pela ${novo.entidade} — acordo ${acordoAtual?.nome}.`,
    });
    setFeedback({ tipo: 'sucesso', msg: `Certificado ${numero} emitido com sucesso!` });
    setTab('visualizar');
  };

  const limpar = () => {
    setForm({
      acordo: '', criterio: 'B', numero: '', dataEmissao: dataHoje(), dataValidade: dataValidade(180),
      entidade: '', paisDestino: '', mercadoria: '', ncm: '', quantidade: '', unidade: 'kg',
      valorFOB: '', moeda: 'USD', transporte: 'Marítimo', portoEmbarque: '', portoDestino: '',
      observacoes: '', status: 'RASCUNHO',
    });
    setErrors({});
    setFeedback(null);
  };

  const exportarPdf = () => {
    if (!validar()) return;

    exportSimplePdf(buildCertificadoPdfDefinition({
      form,
      acordo: acordoAtual,
      criterio: CRITERIOS.find(c => c.id === form.criterio),
      empresa: activeEmpresa,
      importador: activeEmpresaExterior,
      activeOperation,
    }));
  };

  // ── Render ─────────────────────────────────────────────────────────────
  return (
    <div className="fade-in">
      {/* Cabeçalho */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18, flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#071D41', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Award size={20} color="#1351B4" /> Certificado de Origem
          </h2>
          <p style={{ fontSize: 13, color: '#888', marginTop: 4 }}>
            Comprovação de origem da mercadoria para acordos preferenciais (Mercosul, ALADI) ou não-preferenciais.
          </p>
          {activeOperation && (
            <div style={{ fontSize: 12, color: '#555', marginTop: 6 }}>
              Operação vinculada: <strong>{activeOperation.id}</strong>
              {certificadoSalvo?.numero && (
                <> • CO <strong style={{ fontFamily: 'monospace', color: '#1351B4' }}>{certificadoSalvo.numero}</strong></>
              )}
            </div>
          )}
        </div>
        {form.status !== 'RASCUNHO' && (
          <span style={{
            fontSize: 12, fontWeight: 700, padding: '6px 14px', borderRadius: 14,
            background: STATUS_COLORS[form.status].bg, color: STATUS_COLORS[form.status].cor,
          }}>
            {STATUS_LABELS[form.status]}
          </span>
        )}
      </div>

      {/* Tabs */}
      <div className="gov-tabs" style={{ marginBottom: 16 }}>
        <button className={`gov-tab ${tab === 'emitir' ? 'active' : ''}`} onClick={() => setTab('emitir')}>
          <FileText size={16} /> {isEmitido ? 'Editar' : 'Emitir Certificado'}
        </button>
        <button className={`gov-tab ${tab === 'visualizar' ? 'active' : ''}`} onClick={() => setTab('visualizar')}>
          <Award size={16} /> Visualizar
        </button>
        <button className={`gov-tab ${tab === 'acordos' ? 'active' : ''}`} onClick={() => setTab('acordos')}>
          <Globe size={16} /> Acordos & Regras
        </button>
        <button className={`gov-tab ${tab === 'criterios' ? 'active' : ''}`} onClick={() => setTab('criterios')}>
          <BookOpen size={16} /> Critérios
        </button>
      </div>

      {/* Feedback */}
      {feedback && (
        <div className={`gov-alert gov-alert-${feedback.tipo === 'sucesso' ? 'success' : 'warning'}`} style={{ marginBottom: 16 }}>
          {feedback.tipo === 'sucesso' ? <CheckCircle size={16} /> : <AlertTriangle size={16} />}
          <span>{feedback.msg}</span>
        </div>
      )}

      {/* TAB: Emitir */}
      {tab === 'emitir' && (
        <>
          {/* Recomendação automática */}
          {form.paisDestino && acordoAtual && (
            <div className="gov-alert gov-alert-info" style={{ marginBottom: 16 }}>
              <Info size={16} />
              <span>
                <strong>{acordoAtual.nome}</strong> — {acordoAtual.regraGeral}
              </span>
            </div>
          )}

          <div className="gov-card" style={{ padding: 20, marginBottom: 16 }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: '#071D41', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Globe size={15} color="#1351B4" /> Acordo e Regra de Origem
            </h3>

            <div className="gov-form-row cols-2">
              <div className="gov-field">
                <label className="gov-label gov-label-req">Acordo Comercial</label>
                <select className="gov-input" value={form.acordo} onChange={e => update('acordo', e.target.value)} disabled={isEmitido}>
                  <option value="">Selecione o acordo...</option>
                  {ACORDOS.map(a => (
                    <option key={a.id} value={a.id}>
                      [{a.tipo === 'preferencial' ? 'P' : 'NP'}] {a.nome}
                    </option>
                  ))}
                </select>
                {errors.acordo && <small style={{ color: '#C0392B' }}>{errors.acordo}</small>}
              </div>
              <div className="gov-field">
                <label className="gov-label gov-label-req">Critério de Origem</label>
                <select className="gov-input" value={form.criterio} onChange={e => update('criterio', e.target.value)} disabled={isEmitido}>
                  {CRITERIOS.map(c => (
                    <option key={c.id} value={c.id}>{c.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="gov-form-row cols-2">
              <div className="gov-field">
                <label className="gov-label gov-label-req">País de Destino</label>
                <select className="gov-input" value={form.paisDestino} onChange={e => update('paisDestino', e.target.value)} disabled={isEmitido}>
                  <option value="">Selecione...</option>
                  {Object.entries(PAISES_NOMES).map(([code, nome]) => (
                    <option key={code} value={code}>{nome} ({code})</option>
                  ))}
                </select>
                {errors.paisDestino && <small style={{ color: '#C0392B' }}>{errors.paisDestino}</small>}
              </div>
              <div className="gov-field">
                <label className="gov-label gov-label-req">Entidade Emissora</label>
                <select className="gov-input" value={form.entidade} onChange={e => update('entidade', e.target.value)} disabled={isEmitido}>
                  <option value="">Selecione...</option>
                  {(acordoAtual?.entidades || ['FIESP', 'FIRJAN']).map(ent => (
                    <option key={ent} value={ent}>{ent}</option>
                  ))}
                </select>
                {errors.entidade && <small style={{ color: '#C0392B' }}>{errors.entidade}</small>}
              </div>
            </div>
          </div>

          <div className="gov-card" style={{ padding: 20, marginBottom: 16 }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: '#071D41', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
              <FileText size={15} color="#1351B4" /> Mercadoria
            </h3>

            <div className="gov-field" style={{ marginBottom: 12 }}>
              <label className="gov-label gov-label-req">Descrição da Mercadoria</label>
              <textarea
                className="gov-input"
                rows={2}
                value={form.mercadoria}
                onChange={e => update('mercadoria', e.target.value)}
                placeholder="Ex: Calçados de couro masculino, modelo social, cor preta"
                disabled={isEmitido}
              />
              {errors.mercadoria && <small style={{ color: '#C0392B' }}>{errors.mercadoria}</small>}
            </div>

            <div className="gov-form-row cols-3">
              <div className="gov-field">
                <label className="gov-label gov-label-req">NCM</label>
                <input
                  className="gov-input" value={form.ncm}
                  onChange={e => update('ncm', e.target.value)}
                  placeholder="6403.99.00" disabled={isEmitido}
                />
                {errors.ncm && <small style={{ color: '#C0392B' }}>{errors.ncm}</small>}
              </div>
              <div className="gov-field">
                <label className="gov-label gov-label-req">Quantidade</label>
                <input
                  className="gov-input" type="number" value={form.quantidade}
                  onChange={e => update('quantidade', e.target.value)}
                  disabled={isEmitido}
                />
                {errors.quantidade && <small style={{ color: '#C0392B' }}>{errors.quantidade}</small>}
              </div>
              <div className="gov-field">
                <label className="gov-label">Unidade</label>
                <select className="gov-input" value={form.unidade} onChange={e => update('unidade', e.target.value)} disabled={isEmitido}>
                  <option value="kg">kg</option>
                  <option value="un">un</option>
                  <option value="par">par</option>
                  <option value="m">m</option>
                  <option value="m²">m²</option>
                  <option value="m³">m³</option>
                  <option value="L">L</option>
                  <option value="t">t</option>
                </select>
              </div>
            </div>

            <div className="gov-form-row cols-2">
              <div className="gov-field">
                <label className="gov-label gov-label-req">Valor FOB</label>
                <input
                  className="gov-input" type="number" value={form.valorFOB}
                  onChange={e => update('valorFOB', e.target.value)}
                  disabled={isEmitido}
                />
                {errors.valorFOB && <small style={{ color: '#C0392B' }}>{errors.valorFOB}</small>}
              </div>
              <div className="gov-field">
                <label className="gov-label">Moeda</label>
                <select className="gov-input" value={form.moeda} onChange={e => update('moeda', e.target.value)} disabled={isEmitido}>
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                  <option value="BRL">BRL</option>
                  <option value="ARS">ARS</option>
                </select>
              </div>
            </div>
          </div>

          <div className="gov-card" style={{ padding: 20, marginBottom: 16 }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: '#071D41', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Building2 size={15} color="#1351B4" /> Embarque e Validade
            </h3>

            <div className="gov-form-row cols-3">
              <div className="gov-field">
                <label className="gov-label">Transporte</label>
                <select className="gov-input" value={form.transporte} onChange={e => update('transporte', e.target.value)} disabled={isEmitido}>
                  <option>Marítimo</option>
                  <option>Aéreo</option>
                  <option>Rodoviário</option>
                  <option>Ferroviário</option>
                </select>
              </div>
              <div className="gov-field">
                <label className="gov-label">Porto de Embarque</label>
                <input
                  className="gov-input" value={form.portoEmbarque}
                  onChange={e => update('portoEmbarque', e.target.value)}
                  placeholder="Santos/SP" disabled={isEmitido}
                />
              </div>
              <div className="gov-field">
                <label className="gov-label">Porto de Destino</label>
                <input
                  className="gov-input" value={form.portoDestino}
                  onChange={e => update('portoDestino', e.target.value)}
                  placeholder="Buenos Aires/AR" disabled={isEmitido}
                />
              </div>
            </div>

            <div className="gov-form-row cols-2">
              <div className="gov-field">
                <label className="gov-label">Data de Emissão</label>
                <input
                  className="gov-input" type="date" value={form.dataEmissao}
                  onChange={e => update('dataEmissao', e.target.value)}
                  disabled={isEmitido}
                />
              </div>
              <div className="gov-field">
                <label className="gov-label">Validade</label>
                <input
                  className="gov-input" type="date" value={form.dataValidade}
                  onChange={e => update('dataValidade', e.target.value)}
                  disabled={isEmitido}
                />
              </div>
            </div>

            <div className="gov-field">
              <label className="gov-label">Observações</label>
              <textarea
                className="gov-input" rows={2} value={form.observacoes}
                onChange={e => update('observacoes', e.target.value)}
                placeholder="Informações adicionais (opcional)"
                disabled={isEmitido}
              />
            </div>
          </div>

          {/* Botões de ação */}
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
            {!isEmitido && (
              <>
                <button className="gov-btn gov-btn-secondary" onClick={limpar}>
                  <Trash2 size={14} /> Limpar
                </button>
                <button className="gov-btn gov-btn-secondary" onClick={solicitar}>
                  <Send size={14} /> Solicitar à entidade
                </button>
                <button className="gov-btn gov-btn-primary" onClick={emitir}>
                  <Save size={14} /> Emitir Certificado
                </button>
              </>
            )}
            {isEmitido && (
              <button className="gov-btn gov-btn-secondary" onClick={() => setTab('visualizar')}>
                <Award size={14} /> Visualizar Certificado
              </button>
            )}
          </div>
        </>
      )}

      {/* TAB: Visualizar */}
      {tab === 'visualizar' && (
        <CertificadoView form={form} acordo={acordoAtual} criterio={CRITERIOS.find(c => c.id === form.criterio)} empresa={activeEmpresa} importador={activeEmpresaExterior} onExportPdf={exportarPdf} />
      )}

      {/* TAB: Acordos */}
      {tab === 'acordos' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {ACORDOS.map(a => (
            <div key={a.id} className="gov-card" style={{
              padding: 18,
              borderLeft: `4px solid ${a.tipo === 'preferencial' ? '#0C5621' : '#7B2D8B'}`,
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
                <h3 style={{ fontSize: 15, fontWeight: 700, color: '#071D41' }}>{a.nome}</h3>
                <span style={{
                  fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 4,
                  background: a.tipo === 'preferencial' ? '#DCEFD8' : '#F3E6F7',
                  color: a.tipo === 'preferencial' ? '#0C5621' : '#7B2D8B',
                }}>
                  {a.tipo === 'preferencial' ? 'PREFERENCIAL' : 'NÃO-PREFERENCIAL'}
                </span>
              </div>
              <p style={{ fontSize: 13, color: '#444', lineHeight: 1.6, margin: '0 0 10px' }}>{a.descricao}</p>
              <div style={{ background: '#F8FAFB', padding: 10, borderRadius: 6, marginBottom: 10 }}>
                <strong style={{ fontSize: 12, color: '#071D41' }}>Regra de origem: </strong>
                <span style={{ fontSize: 12, color: '#555' }}>{a.regraGeral}</span>
              </div>
              <div style={{ fontSize: 12, color: '#555' }}>
                <strong>Países cobertos:</strong>{' '}
                {a.paises[0] === '*' ? 'Qualquer país' : a.paises.map(p => PAISES_NOMES[p] || p).join(', ')}
              </div>
              <div style={{ fontSize: 12, color: '#555', marginTop: 4 }}>
                <strong>Entidades emissoras:</strong> {a.entidades.join(', ')}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB: Critérios */}
      {tab === 'criterios' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="gov-alert gov-alert-info">
            <Info size={16} />
            <span>O critério de origem indica <strong>como a mercadoria adquiriu a origem do país exportador</strong>. É campo obrigatório no certificado e deve ser comprovável em fiscalização posterior.</span>
          </div>
          {CRITERIOS.map(c => (
            <div key={c.id} className="gov-card" style={{ padding: 16 }}>
              <h3 style={{ fontSize: 14, fontWeight: 700, color: '#1351B4', marginBottom: 6 }}>{c.label}</h3>
              <p style={{ fontSize: 13, color: '#444', lineHeight: 1.6, margin: 0 }}>{c.descricao}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Sub-componente: visual do certificado emitido ───────────────────────────
function CertificadoView({ form, acordo, criterio, empresa, importador, onExportPdf }) {
  if (!form.numero && form.status !== 'EMITIDO') {
    return (
      <div className="gov-card" style={{ padding: 40, textAlign: 'center' }}>
        <Award size={48} color="#D4D9E0" />
        <p style={{ color: '#888', marginTop: 12 }}>Nenhum certificado emitido ainda. Vá para "Emitir Certificado" para começar.</p>
      </div>
    );
  }

  return (
    <div className="gov-card" style={{ padding: 0, overflow: 'hidden' }}>
      {/* Cabeçalho oficial */}
      <div style={{
        background: 'linear-gradient(135deg, #1351B4 0%, #071D41 100%)',
        color: 'white', padding: '20px 24px',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <div>
            <div style={{ fontSize: 11, opacity: 0.85, letterSpacing: 1 }}>CERTIFICADO DE ORIGEM</div>
            <h2 style={{ margin: '4px 0 0', fontSize: 18, fontWeight: 700 }}>
              {acordo?.nome || 'Acordo Comercial'}
            </h2>
            <div style={{ fontSize: 12, opacity: 0.85, marginTop: 4 }}>
              {acordo?.tipo === 'preferencial' ? 'Origem Preferencial' : 'Origem Não-Preferencial'}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 11, opacity: 0.85 }}>Nº DO CERTIFICADO</div>
            <div style={{ fontSize: 18, fontWeight: 700, fontFamily: 'monospace' }}>{form.numero}</div>
          </div>
        </div>
      </div>

      {/* Corpo */}
      <div style={{ padding: 24 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#888', textTransform: 'uppercase', marginBottom: 4 }}>Exportador</div>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#071D41' }}>{empresa?.razaoSocial || 'Empresa Brasileira'}</div>
            <div style={{ fontSize: 12, color: '#555', marginTop: 2 }}>
              CNPJ: {empresa?.cnpj || '—'}
              {empresa?.endereco && <><br />{empresa.endereco}</>}
            </div>
          </div>
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#888', textTransform: 'uppercase', marginBottom: 4 }}>Importador / Consignatário</div>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#071D41' }}>{importador?.nome || '—'}</div>
            <div style={{ fontSize: 12, color: '#555', marginTop: 2 }}>
              {PAISES_NOMES[form.paisDestino] || form.paisDestino || '—'}
            </div>
          </div>
        </div>

        <div style={{ borderTop: '1px solid #E8ECF0', borderBottom: '1px solid #E8ECF0', padding: '14px 0', margin: '16px 0' }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#888', textTransform: 'uppercase', marginBottom: 6 }}>Mercadoria</div>
          <div style={{ fontSize: 14, color: '#071D41', lineHeight: 1.5, marginBottom: 8 }}>{form.mercadoria}</div>
          <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', fontSize: 12, color: '#555' }}>
            <div><strong>NCM:</strong> {form.ncm}</div>
            <div><strong>Quantidade:</strong> {form.quantidade} {form.unidade}</div>
            <div><strong>Valor FOB:</strong> {form.moeda} {Number(form.valorFOB || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 16 }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#888', textTransform: 'uppercase', marginBottom: 4 }}>Critério de Origem</div>
            <div style={{
              fontSize: 13, fontWeight: 700, color: '#0C5621',
              background: '#DCEFD8', padding: '6px 12px', borderRadius: 4, display: 'inline-block',
            }}>
              {criterio?.label || form.criterio}
            </div>
            <p style={{ fontSize: 11, color: '#555', marginTop: 6, lineHeight: 1.4 }}>
              {criterio?.descricao}
            </p>
          </div>
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#888', textTransform: 'uppercase', marginBottom: 4 }}>Embarque</div>
            <div style={{ fontSize: 13, color: '#071D41' }}>
              <strong>Via:</strong> {form.transporte}<br />
              <strong>De:</strong> {form.portoEmbarque || '—'}<br />
              <strong>Para:</strong> {form.portoDestino || '—'}
            </div>
          </div>
        </div>

        {form.observacoes && (
          <div style={{ background: '#F8FAFB', padding: 12, borderRadius: 6, marginBottom: 16 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#888', textTransform: 'uppercase', marginBottom: 4 }}>Observações</div>
            <div style={{ fontSize: 13, color: '#444', lineHeight: 1.5 }}>{form.observacoes}</div>
          </div>
        )}

        {/* Rodapé com emissão */}
        <div style={{
          marginTop: 20, paddingTop: 16, borderTop: '2px solid #E8ECF0',
          display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20,
        }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#888', textTransform: 'uppercase', marginBottom: 4 }}>Entidade Emissora</div>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#071D41' }}>{form.entidade}</div>
            <div style={{ fontSize: 12, color: '#555', marginTop: 2 }}>
              Emissão: {form.dataEmissao ? new Date(form.dataEmissao).toLocaleDateString('pt-BR') : '—'}<br />
              Validade: {form.dataValidade ? new Date(form.dataValidade).toLocaleDateString('pt-BR') : '—'}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{
              border: '2px dashed #1351B4', padding: '20px 12px', borderRadius: 6,
              background: '#F0F6FF', color: '#1351B4', fontSize: 11, fontWeight: 600,
            }}>
              [ CARIMBO E ASSINATURA ]<br />
              <span style={{ fontSize: 10, fontWeight: 400, opacity: 0.7 }}>Simulação documental</span>
            </div>
          </div>
        </div>

        <div style={{ marginTop: 20, textAlign: 'right' }}>
          <button className="gov-btn gov-btn-secondary" onClick={onExportPdf}>
            <Download size={14} /> Exportar PDF
          </button>
        </div>
      </div>
    </div>
  );
}
