import React, { useState, useMemo } from 'react';
import { Calculator, AlertCircle, ShieldCheck, RefreshCw } from 'lucide-react';
import { moedas } from '../data/comexReferenceData';
import { ICMS_PADRAO, TAXA_SISCOMEX_FIXA } from '../data/declarationSamples';
import { getFullNCMList } from '../utils/useNCMList';
import NCMCombobox from './NCMCombobox';
import { AVISO_TEC_DESCONHECIDA, aliquotaII, rotularTEC } from '../services/ncmTecService';
import {
  REGIMES_PIS_COFINS,
  calcularTributosImportacao,
  getRegimePisCofins,
  sugerirRegimePisCofins,
} from '../services/importTaxService';

const REGIME_AUTOMATICO = 'auto';

export default function CustoSimulador() {
  const [form, setForm] = useState({
    ncm: '', moeda: 'USD', valorFOB: '', valorFrete: '',
    valorSeguro: '', icmsUF: ICMS_PADRAO.toString(),
    regimePisCofins: REGIME_AUTOMATICO,
  });

  const update = (f, v) => setForm(prev => ({ ...prev, [f]: v }));
  const ncmOptions = getFullNCMList();

  const result = useMemo(() => {
    const ncmData = ncmOptions.find(n => n.code === form.ncm);
    const moedaData = moedas.find(m => m.code === form.moeda);
    const fob = parseFloat(form.valorFOB) || 0;
    const frete = parseFloat(form.valorFrete) || 0;
    const seguro = parseFloat(form.valorSeguro) || 0;
    const taxa = moedaData?.taxaCambio || 1;
    const icmsRate = Math.min(Math.max(parseFloat(form.icmsUF) || 18, 0), 99);

    if (fob <= 0) return null;

    const cif = fob + frete + seguro;
    const cifBRL = cif * taxa;
    const { aliquota: aliqII, apurado: iiApurado } = aliquotaII(ncmData);
    const aliqIPI = ncmData?.ipi || 0;

    const regimeSugerido = sugerirRegimePisCofins(form.ncm);
    const regimeAplicado = form.regimePisCofins === REGIME_AUTOMATICO ? regimeSugerido : form.regimePisCofins;

    const tributos = calcularTributosImportacao({
      valorAduaneiroBRL: cifBRL,
      aliqII,
      aliqIPI,
      regimePisCofins: regimeAplicado,
      icmsRate,
      taxaSiscomex: TAXA_SISCOMEX_FIXA,
    });

    const percTributos = cifBRL > 0 ? (tributos.totalTributos / cifBRL * 100) : 0;

    return {
      fob, frete, seguro, cif, cifBRL, taxa,
      aliqII, aliqIPI,
      aliqPIS: tributos.aliqPIS,
      aliqCOFINS: tributos.aliqCOFINS,
      ii: tributos.ii,
      ipi: tributos.ipi,
      pis: tributos.pis,
      cofins: tributos.cofins,
      icms: tributos.icms,
      icmsRate: tributos.icmsRate,
      taxaSiscomex: tributos.taxaSiscomex,
      totalTributos: tributos.totalTributos,
      custoTotal: tributos.custoTotal,
      iiApurado,
      percTributos,
      regimeAplicado,
      regimeSugerido,
      fundamentoPisCofins: tributos.fundamentoPisCofins,
      ncmDesc: ncmData?.desc || 'NCM não selecionada',
    };
  }, [form, ncmOptions]);

  const fmt = (v) => v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    <div className="fade-in">
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, color: '#071D41' }}>Simulador de Custos de Importação</h2>
        <p style={{ fontSize: 13, color: '#888', marginTop: 4 }}>Calcule o custo total estimado de uma importação, incluindo tributos federais e estaduais</p>
      </div>

      <div className="gov-alert gov-alert-info">
        <AlertCircle size={16} />
        <span>Os cálculos são <strong>estimativas educacionais</strong>. Alíquotas e taxas de câmbio são aproximadas. Consulte um despachante aduaneiro para valores oficiais.</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Input Card */}
        <div className="gov-card">
          <div className="gov-card-header">
            <h3><Calculator size={16} style={{ marginRight: 6 }} /> Dados da Operação</h3>
            <button className="gov-btn gov-btn-sm gov-btn-secondary" onClick={() => setForm({ ncm: '', moeda: 'USD', valorFOB: '', valorFrete: '', valorSeguro: '', icmsUF: ICMS_PADRAO.toString(), regimePisCofins: REGIME_AUTOMATICO })}>
              <RefreshCw size={12} /> Limpar
            </button>
          </div>
          <div className="gov-card-body">
            <div className="gov-field">
              <label className="gov-label gov-label-req">NCM da Mercadoria</label>
              <NCMCombobox
                value={form.ncm}
                ncmList={ncmOptions}
                placeholder="Busque por NCM, produto ou descrição TIPI..."
                onSelect={(ncm) => update('ncm', ncm?.code || '')}
              />
            </div>
            <div className="gov-field">
              <label className="gov-label gov-label-req">Moeda</label>
              <select className="gov-input" value={form.moeda} onChange={e => update('moeda', e.target.value)}>
                {moedas.map(m => <option key={m.code} value={m.code}>{m.code} - {m.name} (Taxa: {m.taxaCambio})</option>)}
              </select>
            </div>
            <div className="gov-field">
              <label className="gov-label gov-label-req">Valor FOB ({form.moeda})</label>
              <input type="number" className="gov-input" placeholder="0.00" value={form.valorFOB} onChange={e => update('valorFOB', e.target.value)} />
              <div className="gov-field-hint">Valor da mercadoria na condição FOB (Free On Board)</div>
            </div>
            <div className="gov-form-row cols-2">
              <div className="gov-field">
                <label className="gov-label">Frete Internacional ({form.moeda})</label>
                <input type="number" className="gov-input" placeholder="0.00" value={form.valorFrete} onChange={e => update('valorFrete', e.target.value)} />
              </div>
              <div className="gov-field">
                <label className="gov-label">Seguro ({form.moeda})</label>
                <input type="number" className="gov-input" placeholder="0.00" value={form.valorSeguro} onChange={e => update('valorSeguro', e.target.value)} />
              </div>
            </div>
            <div className="gov-field">
              <label className="gov-label">Alíquota ICMS do Estado (%)</label>
              <input type="number" className="gov-input" value={form.icmsUF} onChange={e => update('icmsUF', e.target.value)} />
              <div className="gov-field-hint">Padrão: 18% (verificar alíquota do estado de destino)</div>
            </div>
            <div className="gov-field">
              <label className="gov-label">Regime de PIS/COFINS-Importação</label>
              <select className="gov-input" value={form.regimePisCofins} onChange={e => update('regimePisCofins', e.target.value)}>
                <option value={REGIME_AUTOMATICO}>Automático pela NCM</option>
                {Object.values(REGIMES_PIS_COFINS).map(regime => (
                  <option key={regime.id} value={regime.id}>{regime.rotulo}</option>
                ))}
              </select>
              <div className="gov-field-hint">
                {result?.regimeAplicado
                  ? getRegimePisCofins(result.regimeAplicado).fundamento
                  : 'Frutas e hortaliças dos capítulos 7 e 8 da TIPI têm alíquotas reduzidas.'}
              </div>
            </div>
          </div>
        </div>

        {/* Result Card */}
        <div className="gov-card">
          <div className="gov-card-header">
            <h3>📊 Composição de Custos</h3>
          </div>
          <div className="gov-card-body">
            {!result ? (
              <div className="gov-empty-state">
                <Calculator size={48} />
                <p>Preencha os dados ao lado para calcular.</p>
              </div>
            ) : (
              <div>
                {/* Valor da Mercadoria */}
                <div style={{ fontSize: 12, fontWeight: 700, color: '#071D41', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 }}>
                  Valor da Mercadoria
                </div>
                <div className="cost-result-item"><label>FOB ({form.moeda})</label><span>{fmt(result.fob)}</span></div>
                <div className="cost-result-item"><label>Frete ({form.moeda})</label><span>{fmt(result.frete)}</span></div>
                <div className="cost-result-item"><label>Seguro ({form.moeda})</label><span>{fmt(result.seguro)}</span></div>
                <div className="cost-result-item" style={{ fontWeight: 700, borderBottom: '2px solid #1351B4' }}>
                  <label>CIF ({form.moeda})</label><span>{fmt(result.cif)}</span>
                </div>
                <div className="cost-result-item"><label>Taxa de Câmbio</label><span>1 {form.moeda} = R$ {result.taxa}</span></div>
                <div className="cost-result-item" style={{ fontWeight: 700, color: '#1351B4' }}>
                  <label>CIF em R$</label><span>R$ {fmt(result.cifBRL)}</span>
                </div>

                {/* Tributos */}
                <div style={{ fontSize: 12, fontWeight: 700, color: '#071D41', textTransform: 'uppercase', letterSpacing: 0.5, marginTop: 20, marginBottom: 8 }}>
                  Tributos
                </div>
                <div className="cost-result-item"><label>II — Imposto de Importação ({result.aliqII}%)</label><span>R$ {fmt(result.ii)}</span></div>
                <div className="cost-result-item"><label>IPI — Imposto sobre Prod. Ind. ({result.aliqIPI}%)</label><span>R$ {fmt(result.ipi)}</span></div>
                <div className="cost-result-item"><label>PIS-Importação ({result.aliqPIS}%)</label><span>R$ {fmt(result.pis)}</span></div>
                <div className="cost-result-item"><label>COFINS-Importação ({result.aliqCOFINS}%)</label><span>R$ {fmt(result.cofins)}</span></div>
                <div className="cost-result-item"><label>ICMS ({result.icmsRate}%) — por dentro</label><span>R$ {fmt(result.icms)}</span></div>
                <div className="cost-result-item"><label>Taxa Siscomex</label><span>R$ {fmt(result.taxaSiscomex)}</span></div>
                <div className="cost-result-item" style={{ fontWeight: 700, borderBottom: '2px solid #E52207', color: '#E52207' }}>
                  <label>Total Tributos</label><span>R$ {fmt(result.totalTributos)}</span>
                </div>

                {/* Total */}
                <div style={{ marginTop: 20, padding: 16, background: '#071D41', borderRadius: 8, color: 'white' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', opacity: 0.7 }}>Custo Total Estimado</div>
                      <div style={{ fontSize: 28, fontWeight: 800 }}>R$ {fmt(result.custoTotal)}</div>
                      {!result.iiApurado && (
                        <div style={{ fontSize: 11, color: '#B45309', marginTop: 6, lineHeight: 1.5, maxWidth: 320 }}>
                          Total parcial: o Imposto de Importação não entrou na conta porque a TEC desta NCM não foi conferida.
                        </div>
                      )}
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: 11, opacity: 0.7 }}>Carga tributária</div>
                      <div style={{ fontSize: 20, fontWeight: 800, color: '#FFCD07' }}>{result.percTributos.toFixed(1)}%</div>
                      <div style={{ fontSize: 10, opacity: 0.5 }}>sobre o CIF</div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
