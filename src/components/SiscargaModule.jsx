import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Ship, Anchor, Lock, Unlock, PackageCheck, Calculator, AlertTriangle,
  Plus, Check, X, ArrowRight, FileWarning, Truck, BookOpen, Layers,
} from 'lucide-react';
import {
  AFRMM_AVISO,
  HIPOTESES_DESONERACAO,
  STATUS_CE,
  TIPOS_BLOQUEIO,
  TIPOS_CE,
  TIPOS_NAVEGACAO,
  aplicarBloqueio,
  avaliarProntidaoParaDeclaracao,
  avaliarProntidaoParaEntrega,
  calcularAFRMM,
  criarCE,
  descreverEtapasCarga,
  entregarCarga,
  registrarPagamentoAFRMM,
  registrarPresencaCarga,
  removerBloqueio,
} from '../services/siscargaService';
import { armadores, portosInternacionais } from '../data/logistica';
import { extrairSementeCenario } from '../services/scenarioSeedService';
import { resumirRiscos } from '../services/scenarioRiskService';
import PainelRiscosCenario from './PainelRiscosCenario';

const BRL = valor =>
  Number(valor || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const STATUS_BADGE = {
  [STATUS_CE.MANIFESTADO]: { label: 'Manifestado', badge: 'gov-badge-neutral' },
  [STATUS_CE.DESCONSOLIDADO]: { label: 'Desconsolidado', badge: 'gov-badge-info' },
  [STATUS_CE.AGUARDANDO_ATRACACAO]: { label: 'Aguardando atracação', badge: 'gov-badge-info' },
  [STATUS_CE.PRESENCA_REGISTRADA]: { label: 'Presença registrada', badge: 'gov-badge-warning' },
  [STATUS_CE.ENTREGUE]: { label: 'Entregue', badge: 'gov-badge-success' },
};

const PORTOS_BR = [
  { code: 'BRSSZ', nome: 'Santos' },
  { code: 'BRRIG', nome: 'Rio Grande' },
  { code: 'BRPNG', nome: 'Paranaguá' },
  { code: 'BRITJ', nome: 'Itajaí' },
  { code: 'BRSUA', nome: 'Suape' },
  { code: 'BRVIX', nome: 'Vitória' },
  { code: 'BRRIO', nome: 'Rio de Janeiro' },
  { code: 'BRMAO', nome: 'Manaus' },
];

/**
 * CE de partida. Vindo de um cenário, carrega a mercadoria e a rota daquele
 * caso; fora disso, cai na operação real de amêndoa usada como gabarito do
 * motor de custos.
 */
function ceDemonstracao(activeOperation, activeEmpresa) {
  const semente = extrairSementeCenario(activeOperation);

  const mercadoria = semente?.descricao
    ? `${semente.descricao}${semente.ncmFormatado ? ` — NCM ${semente.ncmFormatado}` : ''}`
    : 'Amêndoa sem casca — NCM 0802.12.00';

  const ce = criarCE({
    tipo: TIPOS_CE.HOUSE.id,
    manifesto: '25MAN0004417',
    escala: '25ESC009812',
    navio: 'MSC IRINA',
    portoOrigem: semente?.portoOrigem || 'USOAK',
    portoDestino: semente?.portoDestino || 'BRSSZ',
    consignatario: activeEmpresa?.razaoSocial || activeOperation?.empresaBR?.razaoSocial || 'IMPORTADORA MODELO LTDA',
    cnpjConsignatario: activeEmpresa?.cnpj || activeOperation?.empresaBR?.cnpj || '12.345.678/0001-90',
    mercadoria,
    pesoBruto: semente?.quantidade ?? 20000,
    volumes: 1000,
    freteBase: 16950.09,
    despesasPortuarias: 1192.04,
    tipoNavegacao: 'LONGO_CURSO',
  });

  const comAfrmm = aplicarBloqueio(ce, 'AFRMM', 'AFRMM e TUM ainda não recolhidos no Mercante.');

  // Os riscos do cenário viram bloqueio de verdade, com o motivo e o caminho
  // de saída — em vez de ficarem só no enunciado do caso.
  return resumirRiscos(activeOperation).bloqueios.reduce(
    (atual, bloqueio) => aplicarBloqueio(atual, bloqueio.tipo, bloqueio.motivo),
    comAfrmm,
  );
}

/**
 * Retoma os CE já gravados na operação. Sem isso, cada visita recomeçava do
 * zero e a DUIMP lia um retrato antigo da carga.
 */
function hidratarCEs(activeOperation, activeEmpresa) {
  const salvos = activeOperation?.documentos?.ceMercante;
  if (Array.isArray(salvos) && salvos.length > 0) return salvos;
  return [ceDemonstracao(activeOperation, activeEmpresa)];
}

function EtapaTrilha({ etapa, ultima }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, flex: 1, minWidth: 150 }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div
          style={{
            width: 30, height: 30, borderRadius: '50%', display: 'flex', alignItems: 'center',
            justifyContent: 'center', flexShrink: 0, fontWeight: 700, fontSize: 13,
            background: etapa.concluida ? '#168821' : '#E0EDFF',
            color: etapa.concluida ? '#fff' : '#1351B4',
          }}
        >
          {etapa.concluida ? <Check size={16} /> : '•'}
        </div>
        {!ultima && <div style={{ width: 2, flex: 1, minHeight: 18, background: etapa.concluida ? '#168821' : '#E0EDFF' }} />}
      </div>
      <div style={{ paddingBottom: 14 }}>
        <div style={{ fontWeight: 600, fontSize: 13, color: '#071D41' }}>{etapa.label}</div>
        <div style={{ fontSize: 11, color: '#666', lineHeight: 1.5, marginTop: 2 }}>{etapa.detalhe}</div>
      </div>
    </div>
  );
}

function PainelImpedimentos({ titulo, resultado }) {
  if (!resultado) return null;

  return (
    <div className={`gov-alert ${resultado.pronto ? 'gov-alert-success' : 'gov-alert-warning'}`} style={{ marginBottom: 12, alignItems: 'flex-start' }}>
      {resultado.pronto ? <Check size={16} /> : <AlertTriangle size={16} />}
      <div>
        <strong>{titulo}: {resultado.pronto ? 'liberado' : 'bloqueado'}</strong>
        {!resultado.pronto && (
          <ul style={{ margin: '6px 0 0', paddingLeft: 18, fontSize: 12, lineHeight: 1.6 }}>
            {resultado.impedimentos.map((impedimento, i) => <li key={i}>{impedimento}</li>)}
          </ul>
        )}
      </div>
    </div>
  );
}

export default function SiscargaModule({ activeEmpresa, activeOperation, saveDocument, addOperationEvent, navigateTo }) {
  const [tab, setTab] = useState('carga');
  const [ces, setCes] = useState(() => hidratarCEs(activeOperation, activeEmpresa));
  const [selecionadoId, setSelecionadoId] = useState(null);
  const [showNovo, setShowNovo] = useState(false);
  const [desembaracada, setDesembaracada] = useState(false);
  const [presencaForm, setPresencaForm] = useState({ recinto: 'Santos', pesoAferido: '', volumesAferidos: '' });

  const [novoCE, setNovoCE] = useState({
    tipo: TIPOS_CE.HOUSE.id,
    navio: '',
    manifesto: '',
    portoOrigem: '',
    portoDestino: 'BRSSZ',
    mercadoria: '',
    pesoBruto: '',
    volumes: '',
    freteBase: '',
    despesasPortuarias: '',
    tipoNavegacao: 'LONGO_CURSO',
    desoneracao: '',
  });

  const [calc, setCalc] = useState({
    freteBase: '16950.09',
    despesasPortuarias: '1192.04',
    tipoNavegacao: 'LONGO_CURSO',
    desoneracao: '',
    quantidadeCEs: '1',
  });

  const selecionado = useMemo(
    () => ces.find(ce => ce.numero === selecionadoId) || ces[0] || null,
    [ces, selecionadoId],
  );

  // Recarrega quando o usuário troca de operação no switcher.
  const operacaoId = activeOperation?.id ?? null;
  const operacaoAnterior = useRef(operacaoId);
  useEffect(() => {
    if (operacaoAnterior.current === operacaoId) return;
    operacaoAnterior.current = operacaoId;
    setCes(hidratarCEs(activeOperation, activeEmpresa));
    setSelecionadoId(null);
  }, [operacaoId, activeOperation, activeEmpresa]);

  /** Toda transição volta para a operação — é o que mantém o painel da cadeia vivo. */
  const persistir = useCallback((lista) => {
    setCes(lista);
    saveDocument?.('ceMercante', lista);
  }, [saveDocument]);

  const atualizarSelecionado = useCallback((transformar, descricaoEvento) => {
    if (!selecionado) return;

    persistir(ces.map(ce => (ce.numero === selecionado.numero ? transformar(ce) : ce)));

    if (descricaoEvento) {
      addOperationEvent?.({ tipo: 'CARGA', descricao: descricaoEvento });
    }
  }, [addOperationEvent, ces, persistir, selecionado]);

  const prontidaoDeclaracao = useMemo(
    () => avaliarProntidaoParaDeclaracao(selecionado),
    [selecionado],
  );

  const prontidaoEntrega = useMemo(
    () => avaliarProntidaoParaEntrega(selecionado, { desembaracada }),
    [desembaracada, selecionado],
  );

  const etapas = useMemo(() => descreverEtapasCarga(selecionado), [selecionado]);

  const resultadoCalc = useMemo(
    () =>
      calcularAFRMM({
        freteBase: parseFloat(calc.freteBase) || 0,
        despesasPortuarias: parseFloat(calc.despesasPortuarias) || 0,
        tipoNavegacao: calc.tipoNavegacao,
        desoneracao: calc.desoneracao || null,
        quantidadeCEs: parseInt(calc.quantidadeCEs, 10) || 1,
      }),
    [calc],
  );

  const criarNovoCE = () => {
    const ce = criarCE({
      ...novoCE,
      consignatario: activeEmpresa?.razaoSocial || 'Importadora do simulador',
      cnpjConsignatario: activeEmpresa?.cnpj || '',
      pesoBruto: parseFloat(novoCE.pesoBruto) || 0,
      volumes: parseInt(novoCE.volumes, 10) || 0,
      freteBase: parseFloat(novoCE.freteBase) || 0,
      despesasPortuarias: parseFloat(novoCE.despesasPortuarias) || 0,
      desoneracao: novoCE.desoneracao || null,
    });

    const comBloqueio = ce.custos.afrmm > 0
      ? aplicarBloqueio(ce, 'AFRMM', 'AFRMM e TUM ainda não recolhidos no Mercante.')
      : ce;

    persistir([comBloqueio, ...ces]);
    setSelecionadoId(comBloqueio.numero);
    setShowNovo(false);
    addOperationEvent?.({ tipo: 'CARGA', descricao: `CE Mercante ${comBloqueio.numero} registrado para ${comBloqueio.mercadoria || 'carga'}.` });

    setNovoCE({
      tipo: TIPOS_CE.HOUSE.id, navio: '', manifesto: '', portoOrigem: '', portoDestino: 'BRSSZ',
      mercadoria: '', pesoBruto: '', volumes: '', freteBase: '', despesasPortuarias: '',
      tipoNavegacao: 'LONGO_CURSO', desoneracao: '',
    });
  };

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#071D41' }}>Controle de Carga (Siscomex Carga / Mercante)</h2>
          <p style={{ fontSize: 13, color: '#888', marginTop: 4 }}>
            CE Mercante, desconsolidação, AFRMM, presença de carga, bloqueios e entrega
          </p>
          {activeOperation && (
            <div style={{ fontSize: 12, color: '#555', marginTop: 6 }}>
              Operação vinculada: <strong>{activeOperation.id}</strong>
            </div>
          )}
        </div>
        <button className="gov-btn gov-btn-primary" onClick={() => setShowNovo(true)}>
          <Plus size={16} /> Novo CE Mercante
        </button>
      </div>

      <div className="gov-alert gov-alert-info" style={{ marginBottom: 16, alignItems: 'flex-start' }}>
        <Ship size={16} />
        <span>
          A carga corre em trilho próprio, paralelo ao da declaração. O ponto que mais derruba
          candidato em entrevista: <strong>a declaração não é parametrizada sem presença de carga</strong>, e a
          <strong> carga não é entregue com AFRMM em aberto</strong>, mesmo já desembaraçada.
        </span>
      </div>

      <PainelRiscosCenario activeOperation={activeOperation} compacto />

      <div className="gov-tabs" style={{ marginBottom: 16 }}>
        <button className={`gov-tab ${tab === 'carga' ? 'active' : ''}`} onClick={() => setTab('carga')}>
          <Anchor size={16} /> Bancada da carga
        </button>
        <button className={`gov-tab ${tab === 'afrmm' ? 'active' : ''}`} onClick={() => setTab('afrmm')}>
          <Calculator size={16} /> Calculadora AFRMM
        </button>
        <button className={`gov-tab ${tab === 'conceitos' ? 'active' : ''}`} onClick={() => setTab('conceitos')}>
          <BookOpen size={16} /> Conceitos de prova
        </button>
      </div>

      {tab === 'carga' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(240px, 320px) 1fr', gap: 16, alignItems: 'start' }}>
          <div className="gov-card" style={{ padding: 12 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#555', marginBottom: 8 }}>
              CEs DA OPERAÇÃO ({ces.length})
            </div>
            {ces.map(ce => {
              const ativo = selecionado?.numero === ce.numero;
              const badge = STATUS_BADGE[ce.status] || STATUS_BADGE[STATUS_CE.MANIFESTADO];

              return (
                <button
                  key={ce.numero}
                  type="button"
                  onClick={() => setSelecionadoId(ce.numero)}
                  style={{
                    display: 'block', width: '100%', textAlign: 'left', padding: 10, marginBottom: 6,
                    borderRadius: 8, cursor: 'pointer',
                    border: ativo ? '2px solid #1351B4' : '1px solid #E0E0E0',
                    background: ativo ? '#F0F6FF' : '#fff',
                  }}
                >
                  <div style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: 12, color: '#1351B4' }}>{ce.numero}</div>
                  <div style={{ fontSize: 11, color: '#555', margin: '3px 0' }}>
                    {TIPOS_CE[ce.tipo]?.label} · {ce.mercadoria || 'sem descrição'}
                  </div>
                  <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', alignItems: 'center' }}>
                    <span className={`gov-badge ${badge.badge}`} style={{ fontSize: 10 }}>{badge.label}</span>
                    {ce.bloqueios.length > 0 && (
                      <span className="gov-badge gov-badge-danger" style={{ fontSize: 10 }}>
                        <Lock size={10} /> {ce.bloqueios.length}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {selecionado ? (
            <div>
              <div className="gov-card" style={{ padding: 16, marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
                  <div>
                    <div style={{ fontFamily: 'monospace', fontSize: 16, fontWeight: 800, color: '#1351B4' }}>{selecionado.numero}</div>
                    <div style={{ fontSize: 12, color: '#666', marginTop: 2 }}>
                      {TIPOS_CE[selecionado.tipo]?.label} · Manifesto {selecionado.manifesto || '—'} · Navio {selecionado.navio || '—'}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 11, color: '#666' }}>AFRMM + TUM</div>
                    <div style={{ fontSize: 16, fontWeight: 800, color: '#071D41' }}>{BRL(selecionado.custos.total)}</div>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 10, fontSize: 12 }}>
                  <div><span style={{ color: '#888' }}>Consignatário</span><br /><strong>{selecionado.consignatario || '—'}</strong></div>
                  <div><span style={{ color: '#888' }}>Rota</span><br /><strong>{selecionado.portoOrigem || '—'} → {selecionado.portoDestino || '—'}</strong></div>
                  <div><span style={{ color: '#888' }}>Peso bruto</span><br /><strong>{selecionado.pesoBruto.toLocaleString('pt-BR')} kg</strong></div>
                  <div><span style={{ color: '#888' }}>Volumes</span><br /><strong>{selecionado.volumes.toLocaleString('pt-BR')}</strong></div>
                </div>
              </div>

              <div className="gov-card" style={{ padding: 16, marginBottom: 12 }}>
                <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 12, color: '#071D41' }}>Trilha da carga</div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  {etapas.map((etapa, i) => (
                    <EtapaTrilha key={etapa.id} etapa={etapa} ultima={i === etapas.length - 1} />
                  ))}
                </div>
              </div>

              <PainelImpedimentos titulo="Parametrização da declaração" resultado={prontidaoDeclaracao} />
              <PainelImpedimentos titulo="Entrega da carga" resultado={prontidaoEntrega} />

              <div className="gov-card" style={{ padding: 16, marginBottom: 12 }}>
                <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 10, color: '#071D41' }}>Ações do despachante</div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button
                    className="gov-btn gov-btn-success gov-btn-sm"
                    disabled={selecionado.afrmmPago}
                    onClick={() => atualizarSelecionado(
                      registrarPagamentoAFRMM,
                      `AFRMM e TUM recolhidos para o CE ${selecionado.numero}.`,
                    )}
                  >
                    <Check size={14} /> {selecionado.afrmmPago ? 'AFRMM recolhido' : 'Recolher AFRMM + TUM'}
                  </button>

                  <button
                    className="gov-btn gov-btn-outline gov-btn-sm"
                    disabled={Boolean(selecionado.presencaCarga)}
                    onClick={() => atualizarSelecionado(
                      ce => registrarPresencaCarga(ce, {
                        recinto: presencaForm.recinto,
                        pesoAferido: parseFloat(presencaForm.pesoAferido) || 0,
                        volumesAferidos: parseInt(presencaForm.volumesAferidos, 10) || 0,
                      }),
                      `Presença de carga registrada para o CE ${selecionado.numero}.`,
                    )}
                  >
                    <PackageCheck size={14} /> Registrar presença de carga
                  </button>

                  <button
                    className={`gov-btn gov-btn-sm ${desembaracada ? 'gov-btn-success' : 'gov-btn-secondary'}`}
                    onClick={() => setDesembaracada(prev => !prev)}
                  >
                    {desembaracada ? 'Declaração desembaraçada' : 'Simular desembaraço'}
                  </button>

                  <button
                    className="gov-btn gov-btn-primary gov-btn-sm"
                    disabled={!prontidaoEntrega.pronto || selecionado.status === STATUS_CE.ENTREGUE}
                    onClick={() => atualizarSelecionado(
                      entregarCarga,
                      `Carga do CE ${selecionado.numero} entregue ao importador.`,
                    )}
                  >
                    <Truck size={14} /> Entregar carga
                  </button>
                </div>

                <div className="gov-form-row cols-3" style={{ marginTop: 12 }}>
                  <div className="gov-field">
                    <label className="gov-label">Recinto alfandegado</label>
                    <input className="gov-input" value={presencaForm.recinto}
                      onChange={e => setPresencaForm(p => ({ ...p, recinto: e.target.value }))} />
                  </div>
                  <div className="gov-field">
                    <label className="gov-label">Peso aferido (kg)</label>
                    <input className="gov-input" type="number" placeholder={String(selecionado.pesoBruto)}
                      value={presencaForm.pesoAferido}
                      onChange={e => setPresencaForm(p => ({ ...p, pesoAferido: e.target.value }))} />
                  </div>
                  <div className="gov-field">
                    <label className="gov-label">Volumes aferidos</label>
                    <input className="gov-input" type="number" placeholder={String(selecionado.volumes)}
                      value={presencaForm.volumesAferidos}
                      onChange={e => setPresencaForm(p => ({ ...p, volumesAferidos: e.target.value }))} />
                  </div>
                </div>

                {selecionado.presencaCarga && (selecionado.presencaCarga.divergenciaPeso || selecionado.presencaCarga.divergenciaVolumes) && (
                  <div className="gov-alert gov-alert-danger" style={{ marginTop: 10 }}>
                    <FileWarning size={16} />
                    <span>
                      Divergência na conferência:{' '}
                      {selecionado.presencaCarga.divergenciaPeso && <strong>peso aferido fora da tolerância de 2%. </strong>}
                      {selecionado.presencaCarga.divergenciaVolumes && <strong>quantidade de volumes diferente do manifestado. </strong>}
                      Retifique o CE antes de registrar a declaração — divergência não resolvida vira exigência.
                    </span>
                  </div>
                )}
              </div>

              <div className="gov-card" style={{ padding: 16 }}>
                <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 10, color: '#071D41' }}>
                  Bloqueios ({selecionado.bloqueios.length})
                </div>

                {selecionado.bloqueios.length === 0 && (
                  <div style={{ fontSize: 12, color: '#666', marginBottom: 10 }}>Nenhum bloqueio ativo neste CE.</div>
                )}

                {selecionado.bloqueios.map(bloqueio => (
                  <div key={bloqueio.tipo} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, padding: 10, background: '#FFF5F5', border: '1px solid #FFD6D6', borderRadius: 8, marginBottom: 6 }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 12, color: '#B91C1C' }}>
                        <Lock size={12} /> {bloqueio.label}
                      </div>
                      <div style={{ fontSize: 11, color: '#666', marginTop: 3, lineHeight: 1.5 }}>{bloqueio.motivo}</div>
                      <div style={{ fontSize: 11, color: '#888', marginTop: 3 }}>
                        Impede desembaraço: <strong>{TIPOS_BLOQUEIO[bloqueio.tipo]?.impedeDesembaraco ? 'sim' : 'não'}</strong>
                        {' · '}Impede entrega: <strong>{TIPOS_BLOQUEIO[bloqueio.tipo]?.impedeEntrega ? 'sim' : 'não'}</strong>
                      </div>
                    </div>
                    <button className="gov-btn gov-btn-outline gov-btn-sm" style={{ flexShrink: 0 }}
                      onClick={() => atualizarSelecionado(
                        ce => removerBloqueio(ce, bloqueio.tipo),
                        `Bloqueio ${bloqueio.label} baixado no CE ${selecionado.numero}.`,
                      )}>
                      <Unlock size={12} /> Baixar
                    </button>
                  </div>
                ))}

                <div style={{ marginTop: 10, paddingTop: 10, borderTop: '1px solid #EEE' }}>
                  <div style={{ fontSize: 11, color: '#888', marginBottom: 6 }}>Aplicar bloqueio para treinar a resolução:</div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {Object.values(TIPOS_BLOQUEIO).map(tipo => (
                      <button key={tipo.id} className="gov-btn gov-btn-secondary gov-btn-sm"
                        disabled={selecionado.bloqueios.some(b => b.tipo === tipo.id)}
                        onClick={() => atualizarSelecionado(
                          ce => aplicarBloqueio(ce, tipo.id),
                          `Bloqueio ${tipo.label} aplicado ao CE ${selecionado.numero}.`,
                        )}>
                        {tipo.id}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="gov-empty-state">Nenhum CE Mercante cadastrado.</div>
          )}
        </div>
      )}

      {tab === 'afrmm' && (
        <div>
          <div className="gov-alert gov-alert-warning" style={{ marginBottom: 16, alignItems: 'flex-start' }}>
            <AlertTriangle size={16} />
            <span>{AFRMM_AVISO}</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 }}>
            <div className="gov-card" style={{ padding: 16 }}>
              <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 12, color: '#071D41' }}>Base de cálculo</div>

              <div className="gov-field">
                <label className="gov-label">Frete marítimo (BRL)</label>
                <input className="gov-input" type="number" value={calc.freteBase}
                  onChange={e => setCalc(p => ({ ...p, freteBase: e.target.value }))} />
              </div>

              <div className="gov-field">
                <label className="gov-label">Despesas portuárias na origem (BRL)</label>
                <input className="gov-input" type="number" value={calc.despesasPortuarias}
                  onChange={e => setCalc(p => ({ ...p, despesasPortuarias: e.target.value }))} />
                <span className="gov-field-hint">
                  A base é a remuneração do transporte, não o frete isolado. Ignorar esta parcela subestima o adicional.
                </span>
              </div>

              <div className="gov-field">
                <label className="gov-label">Tipo de navegação</label>
                <select className="gov-input" value={calc.tipoNavegacao}
                  onChange={e => setCalc(p => ({ ...p, tipoNavegacao: e.target.value }))}>
                  {Object.values(TIPOS_NAVEGACAO).map(tipo => (
                    <option key={tipo.id} value={tipo.id}>
                      {tipo.label} — {(tipo.aliquota * 100).toFixed(0)}%
                    </option>
                  ))}
                </select>
              </div>

              <div className="gov-field">
                <label className="gov-label">Hipótese de desoneração</label>
                <select className="gov-input" value={calc.desoneracao}
                  onChange={e => setCalc(p => ({ ...p, desoneracao: e.target.value }))}>
                  <option value="">Nenhuma — adicional devido</option>
                  {HIPOTESES_DESONERACAO.map(hipotese => (
                    <option key={hipotese.id} value={hipotese.id}>{hipotese.label}</option>
                  ))}
                </select>
              </div>

              <div className="gov-field">
                <label className="gov-label">Quantidade de CEs (TUM)</label>
                <input className="gov-input" type="number" min="1" value={calc.quantidadeCEs}
                  onChange={e => setCalc(p => ({ ...p, quantidadeCEs: e.target.value }))} />
              </div>
            </div>

            <div className="gov-card" style={{ padding: 16 }}>
              <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 12, color: '#071D41' }}>Resultado</div>

              <div className="cost-result-grid">
                <div className="cost-result-item">
                  <span>Base de cálculo</span>
                  <strong>{BRL(resultadoCalc.base)}</strong>
                </div>
                <div className="cost-result-item">
                  <span>Alíquota aplicada</span>
                  <strong>{(resultadoCalc.aliquota * 100).toFixed(0)}%</strong>
                </div>
                <div className="cost-result-item">
                  <span>AFRMM</span>
                  <strong>{BRL(resultadoCalc.afrmm)}</strong>
                </div>
                <div className="cost-result-item">
                  <span>TUM</span>
                  <strong>{BRL(resultadoCalc.tum)}</strong>
                </div>
                <div className="cost-result-item" style={{ borderTop: '2px solid #1351B4', paddingTop: 8 }}>
                  <span><strong>Total a recolher</strong></span>
                  <strong style={{ color: '#1351B4', fontSize: 16 }}>{BRL(resultadoCalc.total)}</strong>
                </div>
              </div>

              {resultadoCalc.desoneracao && (
                <div className="gov-alert gov-alert-success" style={{ marginTop: 12 }}>
                  <Check size={16} />
                  <span>
                    <strong>{resultadoCalc.desoneracao.label}</strong>: {resultadoCalc.desoneracao.detalhe}
                    {' '}A TUM continua devida.
                  </span>
                </div>
              )}

              {resultadoCalc.conferirAliquota && (
                <div className="gov-alert gov-alert-warning" style={{ marginTop: 12 }}>
                  <AlertTriangle size={16} />
                  <span>Alíquota desta modalidade precisa ser confirmada na redação vigente antes de uso real.</span>
                </div>
              )}

              <div style={{ marginTop: 12, padding: 10, background: '#F0F6FF', borderRadius: 8, fontSize: 11, color: '#555', lineHeight: 1.6 }}>
                <strong>Fundamento:</strong> {resultadoCalc.navegacao.fonte}.
                <br />
                <strong>Referência conferida:</strong> na operação real de amêndoa usada como gabarito do
                simulador, frete de {BRL(16950.09)} e AFRMM de {BRL(1451.37)} implicam base de {BRL(18142.13)} — o
                que confirma os 8% e mostra que a base supera o frete puro.
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'conceitos' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 12 }}>
          <div className="gov-card" style={{ padding: 16 }}>
            <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 8, color: '#1351B4' }}>
              <Layers size={14} /> Master x House
            </div>
            <p style={{ fontSize: 12, color: '#555', lineHeight: 1.6 }}>
              O <strong>CE master</strong> é emitido pelo armador em favor do consolidador (NVOCC). O
              <strong> CE house</strong> é emitido pelo consolidador em favor do importador. A declaração se vincula ao
              <strong> house</strong>. Vincular ao master é erro clássico em carga consolidada (LCL).
            </p>
          </div>

          <div className="gov-card" style={{ padding: 16 }}>
            <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 8, color: '#1351B4' }}>
              <PackageCheck size={14} /> Presença de carga
            </div>
            <p style={{ fontSize: 12, color: '#555', lineHeight: 1.6 }}>
              Ato do <strong>depositário</strong> (recinto alfandegado) confirmando a recepção física da carga.
              Sem ela a declaração não é parametrizada — ou seja, não sai canal. Quem registra é o recinto,
              não o despachante nem a Receita.
            </p>
          </div>

          <div className="gov-card" style={{ padding: 16 }}>
            <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 8, color: '#1351B4' }}>
              <Calculator size={14} /> AFRMM
            </div>
            <p style={{ fontSize: 12, color: '#555', lineHeight: 1.6 }}>
              Contribuição de intervenção no domínio econômico sobre a remuneração do transporte aquaviário.
              <strong> Não é tributo da declaração</strong>, mas entra no custo de nacionalização e no numerário.
              Em aberto, gera bloqueio que impede a <strong>entrega</strong> — não o desembaraço.
            </p>
          </div>

          <div className="gov-card" style={{ padding: 16 }}>
            <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 8, color: '#1351B4' }}>
              <Lock size={14} /> Bloqueio x desembaraço
            </div>
            <p style={{ fontSize: 12, color: '#555', lineHeight: 1.6 }}>
              Nem todo bloqueio trava a mesma coisa. <strong>Receita, anuente e judicial</strong> travam o
              desembaraço. <strong>AFRMM e depositário</strong> travam apenas a entrega: a carga pode estar
              desembaraçada e ainda assim não sair do recinto.
            </p>
          </div>

          <div className="gov-card" style={{ padding: 16 }}>
            <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 8, color: '#1351B4' }}>
              <FileWarning size={14} /> Retificação de CE
            </div>
            <p style={{ fontSize: 12, color: '#555', lineHeight: 1.6 }}>
              Divergência de peso ou volume entre manifesto e conferência precisa ser retificada no CE
              <strong> antes</strong> do registro da declaração. Divergência não tratada vira exigência e
              consome free time.
            </p>
          </div>

          <div className="gov-card" style={{ padding: 16 }}>
            <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 8, color: '#1351B4' }}>
              <ArrowRight size={14} /> Ordem da operação
            </div>
            <p style={{ fontSize: 12, color: '#555', lineHeight: 1.6 }}>
              Manifesto → CE → desconsolidação → AFRMM → atracação → descarga → <strong>presença de carga</strong> →
              registro da declaração → parametrização → desembaraço → <strong>entrega</strong>.
            </p>
            {navigateTo && (
              <button className="gov-btn gov-btn-outline gov-btn-sm" style={{ marginTop: 10 }}
                onClick={() => navigateTo('duimp')}>
                Ir para a DUIMP <ArrowRight size={12} />
              </button>
            )}
          </div>
        </div>
      )}

      {showNovo && (
        <div className="gov-modal-overlay" onClick={() => setShowNovo(false)}>
          <div className="gov-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 720 }}>
            <div className="gov-modal-header">
              <h3>Novo CE Mercante</h3>
              <button className="gov-modal-close" onClick={() => setShowNovo(false)}><X size={16} /></button>
            </div>
            <div className="gov-modal-body">
              <div className="gov-form-row cols-2">
                <div className="gov-field">
                  <label className="gov-label gov-label-req">Tipo de CE</label>
                  <select className="gov-input" value={novoCE.tipo}
                    onChange={e => setNovoCE(p => ({ ...p, tipo: e.target.value }))}>
                    {Object.values(TIPOS_CE).map(tipo => (
                      <option key={tipo.id} value={tipo.id}>{tipo.label}</option>
                    ))}
                  </select>
                  <span className="gov-field-hint">{TIPOS_CE[novoCE.tipo]?.descricao}</span>
                </div>
                <div className="gov-field">
                  <label className="gov-label">Navio</label>
                  <select className="gov-input" value={novoCE.navio}
                    onChange={e => setNovoCE(p => ({ ...p, navio: e.target.value }))}>
                    <option value="">Selecione…</option>
                    {armadores.filter(a => a.tipo === 'Marítimo').map(a => (
                      <option key={a.id} value={a.nome}>{a.nome}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="gov-form-row cols-2">
                <div className="gov-field">
                  <label className="gov-label">Porto de origem</label>
                  <select className="gov-input" value={novoCE.portoOrigem}
                    onChange={e => setNovoCE(p => ({ ...p, portoOrigem: e.target.value }))}>
                    <option value="">Selecione…</option>
                    {portosInternacionais.map(porto => (
                      <option key={porto.code} value={porto.code}>{porto.code} — {porto.nome}</option>
                    ))}
                  </select>
                </div>
                <div className="gov-field">
                  <label className="gov-label">Porto de destino</label>
                  <select className="gov-input" value={novoCE.portoDestino}
                    onChange={e => setNovoCE(p => ({ ...p, portoDestino: e.target.value }))}>
                    {PORTOS_BR.map(porto => (
                      <option key={porto.code} value={porto.code}>{porto.code} — {porto.nome}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="gov-field">
                <label className="gov-label gov-label-req">Mercadoria</label>
                <input className="gov-input" placeholder="Ex: Amêndoa sem casca — NCM 0802.12.00"
                  value={novoCE.mercadoria}
                  onChange={e => setNovoCE(p => ({ ...p, mercadoria: e.target.value }))} />
              </div>

              <div className="gov-form-row cols-3">
                <div className="gov-field">
                  <label className="gov-label">Manifesto</label>
                  <input className="gov-input" value={novoCE.manifesto}
                    onChange={e => setNovoCE(p => ({ ...p, manifesto: e.target.value }))} />
                </div>
                <div className="gov-field">
                  <label className="gov-label">Peso bruto (kg)</label>
                  <input className="gov-input" type="number" value={novoCE.pesoBruto}
                    onChange={e => setNovoCE(p => ({ ...p, pesoBruto: e.target.value }))} />
                </div>
                <div className="gov-field">
                  <label className="gov-label">Volumes</label>
                  <input className="gov-input" type="number" value={novoCE.volumes}
                    onChange={e => setNovoCE(p => ({ ...p, volumes: e.target.value }))} />
                </div>
              </div>

              <div className="gov-form-row cols-2">
                <div className="gov-field">
                  <label className="gov-label">Frete marítimo (BRL)</label>
                  <input className="gov-input" type="number" value={novoCE.freteBase}
                    onChange={e => setNovoCE(p => ({ ...p, freteBase: e.target.value }))} />
                </div>
                <div className="gov-field">
                  <label className="gov-label">Despesas portuárias (BRL)</label>
                  <input className="gov-input" type="number" value={novoCE.despesasPortuarias}
                    onChange={e => setNovoCE(p => ({ ...p, despesasPortuarias: e.target.value }))} />
                </div>
              </div>

              <div className="gov-form-row cols-2">
                <div className="gov-field">
                  <label className="gov-label">Tipo de navegação</label>
                  <select className="gov-input" value={novoCE.tipoNavegacao}
                    onChange={e => setNovoCE(p => ({ ...p, tipoNavegacao: e.target.value }))}>
                    {Object.values(TIPOS_NAVEGACAO).map(tipo => (
                      <option key={tipo.id} value={tipo.id}>{tipo.label}</option>
                    ))}
                  </select>
                </div>
                <div className="gov-field">
                  <label className="gov-label">Desoneração do AFRMM</label>
                  <select className="gov-input" value={novoCE.desoneracao}
                    onChange={e => setNovoCE(p => ({ ...p, desoneracao: e.target.value }))}>
                    <option value="">Nenhuma</option>
                    {HIPOTESES_DESONERACAO.map(hipotese => (
                      <option key={hipotese.id} value={hipotese.id}>{hipotese.label}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            <div className="gov-modal-footer">
              <button className="gov-btn gov-btn-secondary" onClick={() => setShowNovo(false)}>Cancelar</button>
              <button className="gov-btn gov-btn-primary" onClick={criarNovoCE} disabled={!novoCE.mercadoria}>
                <Check size={16} /> Registrar CE
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
