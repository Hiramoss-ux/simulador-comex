import React, { useEffect, useMemo, useState } from 'react';
import { RefreshCw, Save, ShieldCheck } from 'lucide-react';
import { cotacoesPTAX } from '../data/cambio';

const HEDGE_INSTRUMENTS = {
  NDF: {
    label: 'NDF',
    desc: 'Contrato sem entrega fisica de moeda. No vencimento, liquida apenas a diferenca entre taxa protegida e taxa de mercado.',
  },
  FORWARD: {
    label: 'Forward',
    desc: 'Contrato a termo com taxa travada para uma liquidação futura.',
  },
  OPTION: {
    label: 'Opcao',
    desc: 'Protecao com direito, mas nao obrigacao, de exercer a taxa protegida. Inclui premio estimado.',
  },
};

const BANCOS_HEDGE = [
  'Banco do Brasil S.A.',
  'Itau Unibanco S.A.',
  'Banco Bradesco S.A.',
  'Banco Santander',
  'Banco Safra S.A.',
  'Citibank N.A.',
];

const brlFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

function toNumber(value) {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  const parsed = Number(String(value || '').replace(',', '.'));
  return Number.isFinite(parsed) ? parsed : 0;
}

function addDays(days) {
  const date = new Date();
  date.setDate(date.getDate() + Number(days || 0));
  return date.toISOString().slice(0, 10);
}

function getLatestPTAX(moeda) {
  const cotacao = cotacoesPTAX.find(item => item.moeda === moeda);
  if (!cotacao || !cotacao.historico.length) return null;
  return cotacao.historico[cotacao.historico.length - 1];
}

function getInvoiceTotal(invoice) {
  if (!Array.isArray(invoice?.items)) return 0;
  return invoice.items.reduce((sum, item) => sum + toNumber(item.total), 0);
}

function getSuggestedCurrency(activeOperation) {
  const docs = activeOperation?.documentos || {};
  return docs.purchaseOrder?.moeda
    || docs.proforma?.moeda
    || docs.due?.moeda
    || docs.duimp?.moeda
    || docs.contratoCambio?.moeda
    || 'USD';
}

function getSuggestedValue(activeOperation) {
  const docs = activeOperation?.documentos || {};
  const candidates = [
    docs.purchaseOrder?.valorTotal,
    docs.proforma?.valorTotal,
    docs.invoice ? getInvoiceTotal(docs.invoice) : 0,
    docs.due?.valorFOB,
    docs.duimp?.valorCIF,
    docs.notaFiscal?.valorTotal,
    docs.contratoCambio?.valor,
  ];

  return candidates.find(value => toNumber(value) > 0) || '';
}

function getDocumentReference(activeOperation) {
  const docs = activeOperation?.documentos || {};
  return docs.due?.numero
    || docs.duimp?.numero
    || docs.invoice?.number
    || docs.purchaseOrder?.numero
    || docs.proforma?.numero
    || docs.notaFiscal?.numero
    || activeOperation?.id
    || '';
}

function buildInitialHedgeForm(activeOperation) {
  const exposicao = activeOperation?.tipo === 'IMPORTACAO' ? 'PAGAR' : 'RECEBER';
  const moeda = getSuggestedCurrency(activeOperation);
  const spot = getLatestPTAX(moeda)?.venda || 0;
  const protectedRate = spot ? spot * 1.02 : 0;
  const scenarioRate = spot
    ? spot * (exposicao === 'PAGAR' ? 1.07 : 0.93)
    : 0;

  return {
    instrumento: 'NDF',
    exposicao,
    moeda,
    valorME: getSuggestedValue(activeOperation),
    coberturaPercentual: '80',
    taxaSpot: spot ? spot.toFixed(4) : '',
    taxaProtegida: protectedRate ? protectedRate.toFixed(4) : '',
    taxaCenario: scenarioRate ? scenarioRate.toFixed(4) : '',
    prazoDias: '90',
    premioPercentual: '1.20',
    banco: 'Banco Safra S.A.',
    documentoVinculado: getDocumentReference(activeOperation),
    observacoes: '',
  };
}

function calculateHedge(form) {
  const valorME = toNumber(form.valorME);
  const coberturaPercentual = Math.min(Math.max(toNumber(form.coberturaPercentual), 0), 100);
  const taxaSpot = toNumber(form.taxaSpot);
  const taxaProtegida = toNumber(form.taxaProtegida);
  const taxaCenario = toNumber(form.taxaCenario);
  const premioPercentual = form.instrumento === 'OPTION' ? toNumber(form.premioPercentual) : 0;
  const valorCobertoME = valorME * (coberturaPercentual / 100);
  const valorAbertoME = Math.max(valorME - valorCobertoME, 0);
  const semHedgeBRL = valorME * taxaCenario;
  const ajusteBruto = form.exposicao === 'RECEBER'
    ? (taxaProtegida - taxaCenario) * valorCobertoME
    : (taxaCenario - taxaProtegida) * valorCobertoME;
  const ajusteDerivativo = form.instrumento === 'OPTION' ? Math.max(ajusteBruto, 0) : ajusteBruto;
  const premioBRL = valorCobertoME * taxaSpot * (premioPercentual / 100);
  const resultadoBRL = form.exposicao === 'RECEBER'
    ? semHedgeBRL + ajusteDerivativo - premioBRL
    : semHedgeBRL - ajusteDerivativo + premioBRL;
  const impactoProtecao = form.exposicao === 'RECEBER'
    ? resultadoBRL - semHedgeBRL
    : semHedgeBRL - resultadoBRL;
  const taxaEfetiva = valorME > 0 ? resultadoBRL / valorME : 0;

  return {
    valorME,
    coberturaPercentual,
    taxaSpot,
    taxaProtegida,
    taxaCenario,
    premioPercentual,
    valorCobertoME,
    valorAbertoME,
    semHedgeBRL,
    ajusteBruto,
    ajusteDerivativo,
    premioBRL,
    resultadoBRL,
    impactoProtecao,
    taxaEfetiva,
  };
}

function formatME(value, moeda = 'USD') {
  return `${moeda} ${toNumber(value).toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function getStoredHedges(activeOperation) {
  const docs = activeOperation?.documentos || {};
  return Array.isArray(docs.hedgeCambio) ? docs.hedgeCambio : [];
}

function mergeHedges(stored, local, activeOperationId) {
  const merged = new Map();
  [...stored, ...local.filter(item => item.operationId === activeOperationId)].forEach(item => {
    const key = item.id || item.numero;
    if (key) merged.set(key, item);
  });

  return [...merged.values()].sort((a, b) => String(b.data || '').localeCompare(String(a.data || '')));
}

export default function HedgeCalculator({ activeOperation, saveDocument, addOperationEvent }) {
  const [form, setForm] = useState(() => buildInitialHedgeForm(activeOperation));
  const [error, setError] = useState('');
  const [localHedges, setLocalHedges] = useState([]);

  useEffect(() => {
    setForm(buildInitialHedgeForm(activeOperation));
    setError('');
  }, [activeOperation?.id]);

  const calculo = useMemo(() => calculateHedge(form), [form]);
  const hedgesRegistrados = useMemo(() => {
    return mergeHedges(getStoredHedges(activeOperation), localHedges, activeOperation?.id);
  }, [activeOperation, localHedges]);

  const updateField = (field, value) => {
    setForm(prev => {
      const next = { ...prev, [field]: value };

      if (field === 'moeda') {
        const spot = getLatestPTAX(value)?.venda || 0;
        next.taxaSpot = spot ? spot.toFixed(4) : '';
        next.taxaProtegida = spot ? (spot * 1.02).toFixed(4) : '';
        next.taxaCenario = spot
          ? (spot * (next.exposicao === 'PAGAR' ? 1.07 : 0.93)).toFixed(4)
          : '';
      }

      if (field === 'exposicao') {
        const spot = toNumber(next.taxaSpot) || getLatestPTAX(next.moeda)?.venda || 0;
        next.taxaCenario = spot
          ? (spot * (value === 'PAGAR' ? 1.07 : 0.93)).toFixed(4)
          : next.taxaCenario;
      }

      return next;
    });
  };

  const registrarHedge = () => {
    setError('');

    if (!activeOperation) {
      setError('Crie ou selecione uma operacao antes de registrar hedge.');
      return;
    }

    if (calculo.valorME <= 0) {
      setError('Informe um valor em moeda estrangeira maior que zero.');
      return;
    }

    if (calculo.taxaProtegida <= 0 || calculo.taxaCenario <= 0) {
      setError('Informe taxa protegida e taxa de cenario validas.');
      return;
    }

    if (calculo.coberturaPercentual <= 0) {
      setError('Informe uma cobertura maior que zero.');
      return;
    }

    const numero = `${form.instrumento}-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`;
    const hedge = {
      id: `${numero}-${activeOperation.id}`,
      numero,
      tipo: form.instrumento,
      exposicao: form.exposicao,
      data: new Date().toISOString().slice(0, 10),
      vencimento: addDays(form.prazoDias),
      moeda: form.moeda,
      valorME: parseFloat(calculo.valorME.toFixed(2)),
      coberturaPercentual: calculo.coberturaPercentual,
      valorCobertoME: parseFloat(calculo.valorCobertoME.toFixed(2)),
      valorAbertoME: parseFloat(calculo.valorAbertoME.toFixed(2)),
      taxaSpot: parseFloat(calculo.taxaSpot.toFixed(4)),
      taxaProtegida: parseFloat(calculo.taxaProtegida.toFixed(4)),
      taxaCenario: parseFloat(calculo.taxaCenario.toFixed(4)),
      prazoDias: toNumber(form.prazoDias),
      premioPercentual: calculo.premioPercentual,
      premioBRL: parseFloat(calculo.premioBRL.toFixed(2)),
      ajusteBruto: parseFloat(calculo.ajusteBruto.toFixed(2)),
      ajusteDerivativo: parseFloat(calculo.ajusteDerivativo.toFixed(2)),
      ajusteNDF: parseFloat(calculo.ajusteDerivativo.toFixed(2)),
      resultadoBRL: parseFloat(calculo.resultadoBRL.toFixed(2)),
      impactoProtecao: parseFloat(calculo.impactoProtecao.toFixed(2)),
      taxaEfetiva: parseFloat(calculo.taxaEfetiva.toFixed(4)),
      banco: form.banco,
      documentoVinculado: form.documentoVinculado || activeOperation.id,
      observacoes: form.observacoes,
      status: 'CONTRATADO',
      operationId: activeOperation.id,
    };

    setLocalHedges(prev => [hedge, ...prev]);
    saveDocument?.('hedgeCambio', hedge, { append: true });
    addOperationEvent?.({
      tipo: 'CAMBIO',
      descricao: `${hedge.tipo} ${hedge.numero} registrado para proteger ${formatME(hedge.valorCobertoME, hedge.moeda)} na operacao ${activeOperation.id}.`,
    });
  };

  const impactoColor = calculo.impactoProtecao >= 0 ? '#168821' : '#E52207';

  return (
    <div>
      <div className="gov-alert gov-alert-info" style={{ marginBottom: 16 }}>
        <ShieldCheck size={18} />
        <span>Hedge cambial para prática financeira. NDF liquida apenas a diferença financeira; não há entrega física de moeda.</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12, marginBottom: 16 }}>
        {Object.entries(HEDGE_INSTRUMENTS).map(([code, item]) => (
          <button
            key={code}
            type="button"
            className="gov-card"
            onClick={() => updateField('instrumento', code)}
            style={{
              textAlign: 'left',
              padding: 16,
              border: form.instrumento === code ? '2px solid #1351B4' : '1px solid #dfe5ef',
              background: form.instrumento === code ? '#F0F6FF' : '#fff',
              cursor: 'pointer',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 8 }}>
              <strong style={{ color: '#071D41' }}>{item.label}</strong>
              <span className="gov-badge gov-badge-info">{code}</span>
            </div>
            <p style={{ fontSize: 12, color: '#555', lineHeight: 1.5, margin: 0 }}>{item.desc}</p>
          </button>
        ))}
      </div>

      <div className="gov-card" style={{ marginBottom: 16 }}>
        <div className="gov-card-header">
          <h3>Calculadora de hedge</h3>
          <button className="gov-btn gov-btn-secondary gov-btn-sm" onClick={() => setForm(buildInitialHedgeForm(activeOperation))}>
            <RefreshCw size={14} /> Recarregar sugestoes
          </button>
        </div>
        <div className="gov-card-body">
          <div className="gov-form-row cols-3">
            <div className="gov-field">
              <label className="gov-label">Instrumento</label>
              <select className="gov-input" value={form.instrumento} onChange={e => updateField('instrumento', e.target.value)}>
                {Object.entries(HEDGE_INSTRUMENTS).map(([code, item]) => <option key={code} value={code}>{code} - {item.label}</option>)}
              </select>
            </div>
            <div className="gov-field">
              <label className="gov-label">Exposicao cambial</label>
              <select className="gov-input" value={form.exposicao} onChange={e => updateField('exposicao', e.target.value)}>
                <option value="RECEBER">Receber moeda estrangeira (exportacao)</option>
                <option value="PAGAR">Pagar moeda estrangeira (importacao)</option>
              </select>
            </div>
            <div className="gov-field">
              <label className="gov-label">Moeda</label>
              <select className="gov-input" value={form.moeda} onChange={e => updateField('moeda', e.target.value)}>
                {cotacoesPTAX.map(cotacao => <option key={cotacao.moeda} value={cotacao.moeda}>{cotacao.moeda} - {cotacao.nome}</option>)}
              </select>
            </div>
          </div>

          <div className="gov-form-row cols-3">
            <div className="gov-field">
              <label className="gov-label">Valor da exposicao</label>
              <input type="number" className="gov-input" value={form.valorME} onChange={e => updateField('valorME', e.target.value)} />
            </div>
            <div className="gov-field">
              <label className="gov-label">Cobertura (%)</label>
              <input type="number" className="gov-input" value={form.coberturaPercentual} onChange={e => updateField('coberturaPercentual', e.target.value)} />
            </div>
            <div className="gov-field">
              <label className="gov-label">Prazo em dias</label>
              <input type="number" className="gov-input" value={form.prazoDias} onChange={e => updateField('prazoDias', e.target.value)} />
            </div>
          </div>

          <div className="gov-form-row cols-3">
            <div className="gov-field">
              <label className="gov-label">Taxa spot/PTAX</label>
              <input type="number" step="0.0001" className="gov-input" value={form.taxaSpot} onChange={e => updateField('taxaSpot', e.target.value)} />
            </div>
            <div className="gov-field">
              <label className="gov-label">Taxa protegida</label>
              <input type="number" step="0.0001" className="gov-input" value={form.taxaProtegida} onChange={e => updateField('taxaProtegida', e.target.value)} />
            </div>
            <div className="gov-field">
              <label className="gov-label">Taxa de cenario</label>
              <input type="number" step="0.0001" className="gov-input" value={form.taxaCenario} onChange={e => updateField('taxaCenario', e.target.value)} />
            </div>
          </div>

          <div className="gov-form-row cols-3">
            <div className="gov-field">
              <label className="gov-label">Premio da opcao (%)</label>
              <input type="number" step="0.01" className="gov-input" value={form.premioPercentual}
                onChange={e => updateField('premioPercentual', e.target.value)}
                disabled={form.instrumento !== 'OPTION'} />
              <div className="gov-field-hint">Usado somente quando o instrumento for Opcao.</div>
            </div>
            <div className="gov-field">
              <label className="gov-label">Banco</label>
              <select className="gov-input" value={form.banco} onChange={e => updateField('banco', e.target.value)}>
                {BANCOS_HEDGE.map(banco => <option key={banco}>{banco}</option>)}
              </select>
            </div>
            <div className="gov-field">
              <label className="gov-label">Documento vinculado</label>
              <input className="gov-input" value={form.documentoVinculado} onChange={e => updateField('documentoVinculado', e.target.value)} />
            </div>
          </div>

          <div className="gov-field">
            <label className="gov-label">Observacoes</label>
            <textarea className="gov-input" rows={2} value={form.observacoes}
              onChange={e => updateField('observacoes', e.target.value)}
              placeholder="Ex: proteger fluxo de caixa, hedge parcial, cenario conservador..." />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, marginTop: 16 }}>
            <div style={{ padding: 14, background: '#F8FAFB', borderRadius: 8 }}>
              <div style={{ fontSize: 12, color: '#555' }}>Valor protegido</div>
              <strong style={{ fontSize: 18, color: '#071D41' }}>{formatME(calculo.valorCobertoME, form.moeda)}</strong>
            </div>
            <div style={{ padding: 14, background: '#F8FAFB', borderRadius: 8 }}>
              <div style={{ fontSize: 12, color: '#555' }}>Sem hedge no cenario</div>
              <strong style={{ fontSize: 18, color: '#071D41' }}>{brlFormatter.format(calculo.semHedgeBRL)}</strong>
            </div>
            <div style={{ padding: 14, background: '#F8FAFB', borderRadius: 8 }}>
              <div style={{ fontSize: 12, color: '#555' }}>Resultado com hedge</div>
              <strong style={{ fontSize: 18, color: '#1351B4' }}>{brlFormatter.format(calculo.resultadoBRL)}</strong>
            </div>
            <div style={{ padding: 14, background: calculo.impactoProtecao >= 0 ? '#E6F4EA' : '#FDEAEA', borderRadius: 8 }}>
              <div style={{ fontSize: 12, color: '#555' }}>Impacto da protecao</div>
              <strong style={{ fontSize: 18, color: impactoColor }}>{brlFormatter.format(calculo.impactoProtecao)}</strong>
            </div>
          </div>

          <div style={{ marginTop: 12, padding: 12, background: '#F8FAFB', borderRadius: 8, fontSize: 12, color: '#555' }}>
            Taxa efetiva estimada: <strong>R$ {calculo.taxaEfetiva.toFixed(4)}</strong> por 1 {form.moeda}.
            Ajuste financeiro estimado: <strong>{brlFormatter.format(calculo.ajusteDerivativo)}</strong>.
            {form.instrumento === 'OPTION' && <> Premio estimado: <strong>{brlFormatter.format(calculo.premioBRL)}</strong>.</>}
          </div>

          {error && (
            <div className="gov-alert gov-alert-danger" style={{ marginTop: 16 }}>
              <span>{error}</span>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
            <button className="gov-btn gov-btn-primary" onClick={registrarHedge}>
              <Save size={16} /> Registrar hedge
            </button>
          </div>
        </div>
      </div>

      <div className="gov-card">
        <div className="gov-card-header">
          <h3>Hedges vinculados a operacao</h3>
        </div>
        {hedgesRegistrados.length > 0 ? (
          <table className="gov-table">
            <thead>
              <tr>
                <th>Numero</th>
                <th>Tipo</th>
                <th>Exposicao</th>
                <th>Documento</th>
                <th>Valor protegido</th>
                <th>Taxa protegida</th>
                <th>Impacto</th>
                <th>Vencimento</th>
              </tr>
            </thead>
            <tbody>
              {hedgesRegistrados.map(hedge => (
                <tr key={hedge.id || hedge.numero}>
                  <td style={{ fontFamily: 'monospace', fontWeight: 700, color: '#1351B4' }}>{hedge.numero}</td>
                  <td><span className="gov-badge gov-badge-info">{hedge.tipo}</span></td>
                  <td>{hedge.exposicao}</td>
                  <td style={{ fontSize: 12 }}>{hedge.documentoVinculado || '-'}</td>
                  <td style={{ fontWeight: 700 }}>{formatME(hedge.valorCobertoME, hedge.moeda)}</td>
                  <td style={{ fontFamily: 'monospace' }}>{toNumber(hedge.taxaProtegida).toFixed(4)}</td>
                  <td style={{ fontWeight: 800, color: toNumber(hedge.impactoProtecao) >= 0 ? '#168821' : '#E52207' }}>
                    {brlFormatter.format(toNumber(hedge.impactoProtecao))}
                  </td>
                  <td>{new Date(`${hedge.vencimento}T12:00:00`).toLocaleDateString('pt-BR')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div style={{ padding: 24, color: '#888', textAlign: 'center' }}>
            Nenhum NDF, forward ou opcao registrado para a operacao ativa.
          </div>
        )}
      </div>
    </div>
  );
}
