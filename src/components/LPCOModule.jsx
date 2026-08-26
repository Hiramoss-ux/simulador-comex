import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ShieldAlert, Building, FileText, Plus, Check, X, AlertTriangle, Clock,
  Send, Gavel, Link2, History, Search, ArrowRight,
} from 'lucide-react';
import {
  CATALOGO_EXIGENCIAS,
  MODELOS_LPCO,
  PRAZO_CANCELAMENTO_AUTOMATICO_DIAS,
  STATUS_LPCO,
  STATUS_LPCO_INFO,
  avaliarTratamentoAdministrativo,
  cancelar,
  confirmarPagamentoTaxa,
  contarExigenciasAbertas,
  criarPedidoLPCO,
  deferir,
  getModeloLPCO,
  iniciarAnalise,
  indeferir,
  interporRecurso,
  listarExigenciasPossiveis,
  registrarExigencia,
  registrarPedido,
  responderExigencia,
  rotularCampo,
  sugerirModelosPorNCM,
  validarPedido,
  vincularDuimp,
} from '../services/lpcoService';
import { ORGAOS_ANUENTES, getOrgaoAnuente, sugerirAnuentesPorNCM } from '../data/anuentes/orgaosAnuentes';
import { extrairSementeCenario } from '../services/scenarioSeedService';
import { exigenciasDoCenario, riscosDaOperacao } from '../services/scenarioRiskService';
import PainelRiscosCenario from './PainelRiscosCenario';

const GRAVIDADE_BADGE = {
  alta: 'gov-badge-danger',
  media: 'gov-badge-warning',
  baixa: 'gov-badge-info',
};

/**
 * Pedido de partida. Quando a operação veio do Gerador de Cenários, nasce com a
 * NCM e a quantidade daquele cenário; fora disso, cai no caso de referência do
 * simulador.
 */
function pedidoDemonstracao(activeOperation, activeEmpresa) {
  const semente = extrairSementeCenario(activeOperation);
  const modelosSugeridos = semente?.ncm ? sugerirModelosPorNCM(semente.ncm, sugerirAnuentesPorNCM) : [];
  const modeloId = modelosSugeridos[0]?.id || 'I-MAPA-VEG';

  // Cada órgão exige um conjunto diferente de campos. Preenchemos todos os
  // possíveis: o modelo escolhido depende da NCM do cenário, e faltar um campo
  // deixaria o pedido travado em rascunho sem explicação na tela.
  const dados = {
    ncm: semente?.ncmFormatado || '0802.12.00',
    produtoCatalogo: '0000000045',
    produtoVersao: 2,
    fabricante: activeOperation?.empresaExterior?.nome || 'Fabricante cadastrado no Operador Estrangeiro',
    paisOrigem: 'US',
    paisAquisicao: 'US',
    quantidade: semente?.quantidade ?? 20000,
    estabelecimentoHabilitado: 'Estabelecimento habilitado no país de origem',
    finalidade: 'Comercial',
    categoriaRegulatoria: '80 — Alimento e insumo para uso humano',
    registroAnvisa: '1.2345.6789',
    certificadoConformidade: 'OCP-2026-000123',
    cadastroTecnicoFederal: 'CTF-0000001',
    certificadoRegistro: 'CR-EX-000123',
    licencaFuncionamento: 'LF-PF-000123',
  };

  const pedido = criarPedidoLPCO({
    modeloId,
    requerente: activeEmpresa?.razaoSocial || activeOperation?.empresaBR?.razaoSocial || 'IMPORTADORA MODELO LTDA',
    cnpjRequerente: activeEmpresa?.cnpj || activeOperation?.empresaBR?.cnpj || '12.345.678/0001-90',
    dados,
  });

  const emAnalise = iniciarAnalise(registrarPedido(pedido));

  // O cenário deixa de ser enunciado: o risco que ele descreve vira exigência
  // de verdade, com o texto do anuente e a origem visível para o usuário.
  const doCenario = exigenciasDoCenario(riscosDaOperacao(activeOperation), emAnalise.orgaoId);
  if (doCenario.length === 0) return emAnalise;

  return doCenario.reduce((atual, item) => {
    const exigencia = listarExigenciasPossiveis(atual.orgaoId).find(e => e.id === item.exigenciaId);
    if (!exigencia) return atual;
    return registrarExigencia(atual, { ...exigencia, origemCenario: item.riscoLabel });
  }, emAnalise);
}

/**
 * Retoma os pedidos já gravados na operação. Sem isso, cada visita ao módulo
 * recomeçava do zero e o painel da cadeia na DUIMP lia um retrato antigo.
 */
function hidratarPedidos(activeOperation, activeEmpresa) {
  const salvos = activeOperation?.documentos?.lpco;
  if (Array.isArray(salvos) && salvos.length > 0) return salvos;
  return [pedidoDemonstracao(activeOperation, activeEmpresa)];
}

function BadgeStatus({ status }) {
  const info = STATUS_LPCO_INFO[status] || STATUS_LPCO_INFO.RASCUNHO;
  return <span className={`gov-badge ${info.badge}`}>{info.label}</span>;
}

export default function LPCOModule({ activeEmpresa, activeOperation, saveDocument, addOperationEvent, navigateTo }) {
  const [tab, setTab] = useState('pedidos');
  const [pedidos, setPedidos] = useState(() => hidratarPedidos(activeOperation, activeEmpresa));
  const [selecionadoNumero, setSelecionadoNumero] = useState(null);
  const [showNovo, setShowNovo] = useState(false);
  const [respostaExigencia, setRespostaExigencia] = useState({});
  const [buscaNCM, setBuscaNCM] = useState('');
  const [orgaoAberto, setOrgaoAberto] = useState('mapa');

  const [novo, setNovo] = useState({ modeloId: '', dados: {} });

  const selecionado = useMemo(
    () => pedidos.find(pedido => pedido.numero === selecionadoNumero) || pedidos[0] || null,
    [pedidos, selecionadoNumero],
  );

  const tratamento = useMemo(() => avaliarTratamentoAdministrativo(pedidos), [pedidos]);

  const modeloNovo = useMemo(() => getModeloLPCO(novo.modeloId), [novo.modeloId]);

  const sugestoesNCM = useMemo(() => {
    if (!buscaNCM.trim()) return [];
    return sugerirModelosPorNCM(buscaNCM, sugerirAnuentesPorNCM);
  }, [buscaNCM]);

  // Recarrega quando o usuário troca de operação no switcher.
  const operacaoId = activeOperation?.id ?? null;
  const operacaoAnterior = useRef(operacaoId);
  useEffect(() => {
    if (operacaoAnterior.current === operacaoId) return;
    operacaoAnterior.current = operacaoId;
    setPedidos(hidratarPedidos(activeOperation, activeEmpresa));
    setSelecionadoNumero(null);
  }, [operacaoId, activeOperation, activeEmpresa]);

  /** Toda transição volta para a operação — é o que mantém o painel da cadeia vivo. */
  const persistir = useCallback((lista) => {
    setPedidos(lista);
    saveDocument?.('lpco', lista);
  }, [saveDocument]);

  const aplicar = useCallback((transformar, descricaoEvento) => {
    if (!selecionado) return;

    persistir(pedidos.map(pedido => (pedido.numero === selecionado.numero ? transformar(pedido) : pedido)));

    if (descricaoEvento) {
      addOperationEvent?.({ tipo: 'LPCO', descricao: descricaoEvento });
    }
  }, [addOperationEvent, pedidos, persistir, selecionado]);

  const criarNovo = () => {
    const pedido = criarPedidoLPCO({
      modeloId: novo.modeloId,
      dados: novo.dados,
      requerente: activeEmpresa?.razaoSocial || 'Importadora do simulador',
      cnpjRequerente: activeEmpresa?.cnpj || '',
    });

    if (!pedido) return;

    persistir([pedido, ...pedidos]);
    setSelecionadoNumero(pedido.numero);
    setShowNovo(false);
    setNovo({ modeloId: '', dados: {} });
    addOperationEvent?.({ tipo: 'LPCO', descricao: `Pedido de LPCO ${pedido.numero} criado (${pedido.orgaoSigla}).` });
  };

  const validacaoSelecionado = selecionado ? validarPedido(selecionado) : null;
  const previo = Boolean(selecionado?.previoAoEmbarque);
  const orgaoSelecionado = selecionado ? getOrgaoAnuente(selecionado.orgaoId) : null;

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#071D41' }}>Tratamento Administrativo (LPCO)</h2>
          <p style={{ fontSize: 13, color: '#888', marginTop: 4 }}>
            Licenças, Permissões, Certificados e Outros documentos — do pedido à vinculação na declaração
          </p>
          {activeOperation && (
            <div style={{ fontSize: 12, color: '#555', marginTop: 6 }}>
              Operação vinculada: <strong>{activeOperation.id}</strong>
            </div>
          )}
        </div>
        <button className="gov-btn gov-btn-primary" onClick={() => setShowNovo(true)}>
          <Plus size={16} /> Novo pedido de LPCO
        </button>
      </div>

      <div className={`gov-alert ${tratamento.liberado ? 'gov-alert-success' : 'gov-alert-warning'}`} style={{ marginBottom: 16, alignItems: 'flex-start' }}>
        {tratamento.liberado ? <Check size={16} /> : <AlertTriangle size={16} />}
        <div>
          <strong>Tratamento administrativo: {tratamento.liberado ? 'liberado' : 'pendente'}</strong>
          {tratamento.impedimentos.length > 0 && (
            <ul style={{ margin: '6px 0 0', paddingLeft: 18, fontSize: 12, lineHeight: 1.6 }}>
              {tratamento.impedimentos.map((item, i) => <li key={i}>{item}</li>)}
            </ul>
          )}
          {tratamento.observacoes.length > 0 && (
            <ul style={{ margin: '6px 0 0', paddingLeft: 18, fontSize: 12, lineHeight: 1.6, color: '#666' }}>
              {tratamento.observacoes.map((item, i) => <li key={i}>{item}</li>)}
            </ul>
          )}
        </div>
      </div>

      <PainelRiscosCenario activeOperation={activeOperation} />

      <div className="gov-tabs" style={{ marginBottom: 16 }}>
        <button className={`gov-tab ${tab === 'pedidos' ? 'active' : ''}`} onClick={() => setTab('pedidos')}>
          <FileText size={16} /> Meus pedidos
        </button>
        <button className={`gov-tab ${tab === 'orgaos' ? 'active' : ''}`} onClick={() => setTab('orgaos')}>
          <Building size={16} /> Órgãos anuentes
        </button>
        <button className={`gov-tab ${tab === 'ncm' ? 'active' : ''}`} onClick={() => setTab('ncm')}>
          <Search size={16} /> Quem anui esta NCM?
        </button>
      </div>

      {tab === 'pedidos' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(230px, 300px) 1fr', gap: 16, alignItems: 'start' }}>
          <div className="gov-card" style={{ padding: 12 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#555', marginBottom: 8 }}>
              PEDIDOS ({pedidos.length})
            </div>
            {pedidos.map(pedido => {
              const ativo = selecionado?.numero === pedido.numero;
              const abertas = contarExigenciasAbertas(pedido);

              return (
                <button
                  key={pedido.numero}
                  type="button"
                  onClick={() => setSelecionadoNumero(pedido.numero)}
                  style={{
                    display: 'block', width: '100%', textAlign: 'left', padding: 10, marginBottom: 6,
                    borderRadius: 8, cursor: 'pointer',
                    border: ativo ? '2px solid #1351B4' : '1px solid #E0E0E0',
                    background: ativo ? '#F0F6FF' : '#fff',
                  }}
                >
                  <div style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: 12, color: '#1351B4' }}>{pedido.numero}</div>
                  <div style={{ fontSize: 11, color: '#555', margin: '3px 0' }}>{pedido.modeloNome}</div>
                  <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                    <BadgeStatus status={pedido.status} />
                    {abertas > 0 && (
                      <span className="gov-badge gov-badge-danger" style={{ fontSize: 10 }}>{abertas} exigência(s)</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {selecionado ? (
            <div>
              <div className="gov-card" style={{ padding: 16, marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
                  <div>
                    <div style={{ fontFamily: 'monospace', fontSize: 16, fontWeight: 800, color: '#1351B4' }}>{selecionado.numero}</div>
                    <div style={{ fontSize: 12, color: '#666', marginTop: 2 }}>
                      {selecionado.orgaoSigla} · {selecionado.modeloNome}
                    </div>
                    <div style={{ fontSize: 12, color: '#555', marginTop: 4, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                      <span>NCM <strong style={{ fontFamily: 'monospace' }}>{selecionado.dados.ncm || '—'}</strong></span>
                      <span>Produto <strong style={{ fontFamily: 'monospace' }}>{selecionado.dados.produtoCatalogo || '—'}</strong> v{selecionado.dados.produtoVersao ?? '—'}</span>
                      {selecionado.dados.quantidade != null && <span>Qtd <strong>{selecionado.dados.quantidade}</strong></span>}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <BadgeStatus status={selecionado.status} />
                    <div style={{ fontSize: 11, color: '#666', marginTop: 4 }}>
                      <Clock size={11} /> Prazo estimado: {selecionado.prazoEstimadoDias} dias
                    </div>
                  </div>
                </div>

                <div style={{ fontSize: 12, color: '#555', lineHeight: 1.6 }}>
                  {STATUS_LPCO_INFO[selecionado.status]?.descricao}
                </div>

                {selecionado && (
                  <div className={`gov-alert ${previo ? 'gov-alert-warning' : 'gov-alert-info'}`} style={{ marginTop: 12, alignItems: 'flex-start' }}>
                    <AlertTriangle size={16} />
                    <div>
                      <strong>{previo ? 'Modelo prévio ao embarque.' : 'Anuência antes do despacho.'}</strong>{' '}
                      {previo
                        ? 'O deferimento precisa ser anterior ao embarque no exterior.'
                        : 'Pode ser obtida com a carga já embarcada, antes do desembaraço.'}
                      <div style={{ fontSize: 11, marginTop: 4, lineHeight: 1.6 }}>
                        Impede o desembaraço: <strong>{selecionado.impedeDesembaraco ? 'sim' : 'não'}</strong>
                        {' · '}Passível de inspeção: <strong>{selecionado.passivelInspecao ? 'sim' : 'não'}</strong>
                        {' · '}Exige taxa: <strong>{selecionado.requerTaxa ? 'sim' : 'não'}</strong>
                        {' · '}Retificável: <strong>{selecionado.retificavel}</strong>
                        {' · '}TA <strong>{selecionado.numeroTA}</strong>
                      </div>
                    </div>
                  </div>
                )}

                {validacaoSelecionado && !validacaoSelecionado.valido && (
                  <div className="gov-alert gov-alert-danger" style={{ marginTop: 12, alignItems: 'flex-start' }}>
                    <X size={16} />
                    <div>
                      <strong>Pedido incompleto para o {selecionado.orgaoSigla}:</strong>
                      <ul style={{ margin: '6px 0 0', paddingLeft: 18, fontSize: 12, lineHeight: 1.6 }}>
                        {validacaoSelecionado.pendencias.map((item, i) => <li key={i}>{item}</li>)}
                      </ul>
                    </div>
                  </div>
                )}

                {selecionado.erroSubmissao && (
                  <div className="gov-alert gov-alert-danger" style={{ marginTop: 12 }}>
                    <X size={16} />
                    <span>O órgão não aceita o pedido enquanto houver campo obrigatório em branco.</span>
                  </div>
                )}

                {selecionado.erroTransicao && (
                  <div className="gov-alert gov-alert-danger" style={{ marginTop: 12 }}>
                    <X size={16} />
                    <span>{selecionado.erroTransicao}</span>
                  </div>
                )}

                {selecionado.motivoIndeferimento && (
                  <div className="gov-alert gov-alert-danger" style={{ marginTop: 12 }}>
                    <Gavel size={16} />
                    <span><strong>Motivo do indeferimento:</strong> {selecionado.motivoIndeferimento}</span>
                  </div>
                )}

                {selecionado.duimpsVinculadas.length > 0 && (
                  <div className="gov-alert gov-alert-success" style={{ marginTop: 12 }}>
                    <Link2 size={16} />
                    <span>
                      Vinculado a <strong>{selecionado.duimpsVinculadas.map(d => d.numero).join(', ')}</strong>.
                      {selecionado.fimVigencia && <> Vigente até {selecionado.fimVigencia}.</>}
                    </span>
                  </div>
                )}
              </div>

              <div className="gov-card" style={{ padding: 16, marginBottom: 12 }}>
                <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 10, color: '#071D41' }}>Ações</div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button className="gov-btn gov-btn-primary gov-btn-sm"
                    disabled={selecionado.status !== STATUS_LPCO.RASCUNHO}
                    onClick={() => aplicar(registrarPedido, `Pedido ${selecionado.numero} registrado no Portal Único.`)}>
                    <Send size={14} /> Registrar pedido
                  </button>

                  <button className="gov-btn gov-btn-outline gov-btn-sm"
                    disabled={selecionado.status !== STATUS_LPCO.AGUARDANDO_PAGAMENTO}
                    onClick={() => aplicar(confirmarPagamentoTaxa, `Taxa de anuência confirmada no LPCO ${selecionado.numero}.`)}>
                    Confirmar taxa
                  </button>

                  <button className="gov-btn gov-btn-outline gov-btn-sm"
                    disabled={selecionado.status !== STATUS_LPCO.PARA_ANALISE}
                    onClick={() => aplicar(iniciarAnalise, `Pedido ${selecionado.numero} em análise.`)}>
                    Iniciar análise
                  </button>

                  <button className="gov-btn gov-btn-success gov-btn-sm"
                    disabled={![STATUS_LPCO.EM_ANALISE].includes(selecionado.status)}
                    onClick={() => aplicar(deferir, `LPCO ${selecionado.numero} deferido pelo ${selecionado.orgaoSigla}.`)}>
                    <Check size={14} /> Deferir
                  </button>

                  <button className="gov-btn gov-btn-danger gov-btn-sm"
                    disabled={![STATUS_LPCO.EM_ANALISE, STATUS_LPCO.EXIGENCIA].includes(selecionado.status)}
                    onClick={() => aplicar(
                      pedido => indeferir(pedido, 'Exigência não cumprida no prazo do órgão.'),
                      `LPCO ${selecionado.numero} indeferido.`,
                    )}>
                    <Gavel size={14} /> Indeferir
                  </button>

                  <button className="gov-btn gov-btn-outline gov-btn-sm"
                    disabled={selecionado.status !== STATUS_LPCO.INDEFERIDO}
                    onClick={() => aplicar(
                      pedido => interporRecurso(pedido, 'Recurso apresentado pelo importador.'),
                      `Recurso interposto no LPCO ${selecionado.numero}.`,
                    )}>
                    Recorrer
                  </button>

                  <button className="gov-btn gov-btn-outline gov-btn-sm"
                    disabled={selecionado.status !== STATUS_LPCO.DEFERIDO}
                    onClick={() => aplicar(
                      pedido => vincularDuimp(pedido, {
                        numero: activeOperation?.documentos?.duimp?.numero || '26BR0001126569',
                        dataRegistro: new Date().toISOString().slice(0, 10),
                        produtoCodigo: pedido.dados.produtoCatalogo,
                        produtoVersao: pedido.dados.produtoVersao,
                        paisAquisicao: pedido.dados.paisAquisicao,
                        quantidade: Number(pedido.dados.quantidade) || 0,
                      }),
                      `LPCO ${selecionado.numero} vinculado à Duimp.`,
                    )}>
                    <Link2 size={14} /> Vincular à Duimp
                  </button>

                  <button className="gov-btn gov-btn-secondary gov-btn-sm"
                    disabled={[STATUS_LPCO.DEFERIDO, STATUS_LPCO.INDEFERIDO, STATUS_LPCO.CANCELADO].includes(selecionado.status)}
                    onClick={() => aplicar(pedido => cancelar(pedido, ''), `LPCO ${selecionado.numero} cancelado.`)}>
                    Cancelar
                  </button>
                </div>

                <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid #EEE' }}>
                  <div style={{ fontSize: 11, color: '#888', marginBottom: 6 }}>
                    Abrir exigência típica do {selecionado.orgaoSigla} para treinar o cumprimento:
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {listarExigenciasPossiveis(selecionado.orgaoId).map(exigencia => {
                      const jaAberta = selecionado.exigencias.some(item => item.id === exigencia.id);

                      return (
                        <button key={exigencia.id} className="gov-btn gov-btn-secondary gov-btn-sm"
                          style={{ textAlign: 'left', justifyContent: 'flex-start', height: 'auto', padding: '8px 10px', whiteSpace: 'normal' }}
                          disabled={jaAberta || [STATUS_LPCO.DEFERIDO, STATUS_LPCO.INDEFERIDO, STATUS_LPCO.CANCELADO].includes(selecionado.status)}
                          onClick={() => aplicar(
                            pedido => registrarExigencia(pedido, exigencia),
                            `Exigência aberta no LPCO ${selecionado.numero}.`,
                          )}>
                          <span className={`gov-badge ${GRAVIDADE_BADGE[exigencia.gravidade]}`}
                            style={{ fontSize: 9, marginRight: 6, flexShrink: 0, whiteSpace: 'nowrap' }}>
                            {exigencia.gravidade}
                          </span>
                          <span style={{ fontSize: 11, lineHeight: 1.5 }}>{exigencia.texto}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {selecionado.exigencias.length > 0 && (
                <div className="gov-card" style={{ padding: 16, marginBottom: 12 }}>
                  <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 10, color: '#071D41' }}>
                    Exigências ({contarExigenciasAbertas(selecionado)} em aberto)
                  </div>

                  {selecionado.exigencias.map(exigencia => (
                    <div key={exigencia.id} style={{
                      padding: 10, borderRadius: 8, marginBottom: 8,
                      background: exigencia.respondidaEm ? '#F0FDF4' : '#FFFBEB',
                      border: `1px solid ${exigencia.respondidaEm ? '#BBF7D0' : '#FDE68A'}`,
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'flex-start' }}>
                        <div style={{ fontSize: 12, lineHeight: 1.6, color: '#333' }}>{exigencia.texto}</div>
                        <span className={`gov-badge ${exigencia.respondidaEm ? 'gov-badge-success' : GRAVIDADE_BADGE[exigencia.gravidade]}`} style={{ fontSize: 10, flexShrink: 0 }}>
                          {exigencia.respondidaEm ? 'respondida' : `${PRAZO_CANCELAMENTO_AUTOMATICO_DIAS}d`}
                        </span>
                      </div>

                      {exigencia.respondidaEm ? (
                        <div style={{ fontSize: 11, color: '#166534', marginTop: 6 }}>
                          Resposta: {exigencia.resposta || 'sem detalhamento'}
                        </div>
                      ) : (
                        <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
                          <input
                            className="gov-input"
                            style={{ fontSize: 12 }}
                            placeholder="Descreva o que foi apresentado ao órgão…"
                            value={respostaExigencia[exigencia.id] || ''}
                            onChange={e => setRespostaExigencia(prev => ({ ...prev, [exigencia.id]: e.target.value }))}
                          />
                          <button className="gov-btn gov-btn-success gov-btn-sm" style={{ flexShrink: 0 }}
                            onClick={() => {
                              aplicar(
                                pedido => responderExigencia(pedido, exigencia.id, respostaExigencia[exigencia.id] || ''),
                                `Exigência respondida no LPCO ${selecionado.numero}.`,
                              );
                              setRespostaExigencia(prev => ({ ...prev, [exigencia.id]: '' }));
                            }}>
                            <Check size={14} /> Responder
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {orgaoSelecionado && (
                <div className="gov-card" style={{ padding: 16, marginBottom: 12 }}>
                  <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 10, color: '#071D41' }}>
                    Documentos exigidos pelo {orgaoSelecionado.sigla}
                  </div>
                  {orgaoSelecionado.documentos.map(documento => (
                    <div key={documento.id} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', padding: '6px 0', borderBottom: '1px solid #F5F5F5' }}>
                      <span className={`gov-badge ${documento.obrigatorio ? 'gov-badge-danger' : 'gov-badge-neutral'}`} style={{ fontSize: 9, flexShrink: 0 }}>
                        {documento.obrigatorio ? 'obrigatório' : 'condicional'}
                      </span>
                      <div>
                        <div style={{ fontSize: 12, fontWeight: 600, color: '#333' }}>{documento.nome}</div>
                        <div style={{ fontSize: 11, color: '#666', lineHeight: 1.5 }}>{documento.atencao}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="gov-card" style={{ padding: 16 }}>
                <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 10, color: '#071D41' }}>
                  <History size={14} /> Histórico
                </div>
                {[...selecionado.historico].reverse().map((item, i) => (
                  <div key={i} style={{ display: 'flex', gap: 10, padding: '6px 0', borderBottom: '1px solid #F5F5F5', fontSize: 12 }}>
                    <span style={{ color: '#888', flexShrink: 0, fontFamily: 'monospace', fontSize: 11 }}>
                      {new Date(item.data).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <span style={{ color: '#333', lineHeight: 1.5 }}>{item.descricao}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="gov-empty-state">Nenhum pedido de LPCO cadastrado.</div>
          )}
        </div>
      )}

      {tab === 'orgaos' && (
        <div>
          <div className="gov-tabs" style={{ marginBottom: 12, flexWrap: 'wrap' }}>
            {ORGAOS_ANUENTES.map(orgao => (
              <button key={orgao.id} className={`gov-tab ${orgaoAberto === orgao.id ? 'active' : ''}`}
                onClick={() => setOrgaoAberto(orgao.id)}>
                {orgao.sigla}
              </button>
            ))}
          </div>

          {(() => {
            const orgao = getOrgaoAnuente(orgaoAberto);
            if (!orgao) return null;

            return (
              <div className="gov-card" style={{ padding: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
                  <div>
                    <div style={{ fontSize: 16, fontWeight: 800, color: '#1351B4' }}>{orgao.sigla}</div>
                    <div style={{ fontSize: 12, color: '#666' }}>{orgao.nome}</div>
                  </div>
                  <span className={`gov-badge ${orgao.baseReal ? 'gov-badge-success' : 'gov-badge-neutral'}`}>
                    {orgao.baseReal ? 'com operação real de referência' : 'base de estudo'}
                  </span>
                </div>

                <p style={{ fontSize: 12, color: '#555', lineHeight: 1.6 }}><strong>Escopo:</strong> {orgao.escopo}</p>
                <p style={{ fontSize: 12, color: '#555', lineHeight: 1.6 }}><strong>Quando exige:</strong> {orgao.quandoExige}</p>
                <p style={{ fontSize: 12, color: '#555', lineHeight: 1.6 }}><strong>Sistema:</strong> {orgao.sistema}</p>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16, marginTop: 14 }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 12, marginBottom: 6, color: '#071D41' }}>Fluxo de conferência</div>
                    <ol style={{ paddingLeft: 18, fontSize: 11, color: '#555', lineHeight: 1.8, margin: 0 }}>
                      {orgao.fluxoConferencia.map((etapa, i) => <li key={i}>{etapa}</li>)}
                    </ol>
                  </div>

                  <div>
                    <div style={{ fontWeight: 700, fontSize: 12, marginBottom: 6, color: '#B91C1C' }}>Erros que travam carga</div>
                    <ul style={{ paddingLeft: 18, fontSize: 11, color: '#555', lineHeight: 1.8, margin: 0 }}>
                      {orgao.errosComuns.map((erro, i) => <li key={i}>{erro}</li>)}
                    </ul>
                  </div>
                </div>

                <div className="gov-alert gov-alert-info" style={{ marginTop: 14 }}>
                  <Clock size={16} />
                  <span><strong>Impacto no prazo:</strong> {orgao.impactoPrazo}</span>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {tab === 'ncm' && (
        <div>
          <div className="gov-card" style={{ padding: 16, marginBottom: 12 }}>
            <div className="gov-field">
              <label className="gov-label">NCM da mercadoria</label>
              <input className="gov-input" placeholder="Ex: 0802.12.00" value={buscaNCM}
                onChange={e => setBuscaNCM(e.target.value)} />
              <span className="gov-field-hint">
                A sugestão parte do capítulo da NCM. É ponto de partida do treino, não resposta oficial:
                a exigência real vem do tratamento administrativo da NCM no Portal Único.
              </span>
            </div>
          </div>

          {buscaNCM.trim() && (
            sugestoesNCM.length > 0 ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 12 }}>
                {sugestoesNCM.map(modelo => {
                  const orgao = getOrgaoAnuente(modelo.orgaoId);


                  return (
                    <div key={modelo.id} className="gov-card" style={{ padding: 16 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 8 }}>
                        <span style={{ fontSize: 15, fontWeight: 800, color: '#1351B4' }}>{orgao?.sigla}</span>
                        <span className={`gov-badge ${modelo.previoAoEmbarque ? 'gov-badge-warning' : 'gov-badge-info'}`} style={{ fontSize: 10 }}>
                          {modelo.previoAoEmbarque ? 'prévio ao embarque' : 'antes do despacho'}
                        </span>
                      </div>
                      <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 6 }}>{modelo.nome}</div>
                      <div style={{ fontSize: 11, color: '#666', lineHeight: 1.6 }}>
                        Prazo estimado: {modelo.prazoEstimadoDias} dias
                        {modelo.passivelInspecao && ' · passível de inspeção'}
                        {modelo.requerTaxa && ' · exige taxa'}
                      </div>
                      <button className="gov-btn gov-btn-outline gov-btn-sm" style={{ marginTop: 10 }}
                        onClick={() => {
                          setNovo({ modeloId: modelo.id, dados: { ncm: buscaNCM } });
                          setShowNovo(true);
                        }}>
                        Abrir pedido <ArrowRight size={12} />
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="gov-alert gov-alert-info">
                <Check size={16} />
                <span>
                  Nenhum anuente mapeado para o capítulo desta NCM. Isso <strong>não</strong> significa ausência de
                  tratamento administrativo — confirme no Portal Único antes de concluir.
                </span>
              </div>
            )
          )}
        </div>
      )}

      {showNovo && (
        <div className="gov-modal-overlay" onClick={() => setShowNovo(false)}>
          <div className="gov-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 640 }}>
            <div className="gov-modal-header">
              <h3>Novo pedido de LPCO</h3>
              <button className="gov-modal-close" onClick={() => setShowNovo(false)}><X size={16} /></button>
            </div>
            <div className="gov-modal-body">
              <div className="gov-field">
                <label className="gov-label gov-label-req">Modelo de LPCO</label>
                <select className="gov-input" value={novo.modeloId}
                  onChange={e => setNovo({ modeloId: e.target.value, dados: novo.dados })}>
                  <option value="">Selecione o modelo adequado…</option>
                  {MODELOS_LPCO.map(modelo => (
                    <option key={modelo.id} value={modelo.id}>
                      {getOrgaoAnuente(modelo.orgaoId)?.sigla} — {modelo.nome}
                    </option>
                  ))}
                </select>
              </div>

              {modeloNovo && (
                <>
                  <div className={`gov-alert ${modeloNovo.previoAoEmbarque ? 'gov-alert-warning' : 'gov-alert-info'}`} style={{ marginBottom: 12, alignItems: 'flex-start' }}>
                    <AlertTriangle size={16} />
                    <div>
                      <strong>{modeloNovo.previoAoEmbarque ? 'Modelo prévio ao embarque.' : 'Anuência antes do despacho.'}</strong>{' '}
                      TA {modeloNovo.numeroTA} · validade padrão {modeloNovo.validadePadraoDias} dias
                      {modeloNovo.requerTaxa && ' · exige taxa de anuência'}
                    </div>
                  </div>

                  <div style={{ fontSize: 12, fontWeight: 700, color: '#071D41', marginBottom: 8 }}>
                    Campos exigidos por este órgão
                  </div>

                  <div className="gov-form-row cols-2">
                    {modeloNovo.camposObrigatorios.map(campo => (
                      <div className="gov-field" key={campo}>
                        <label className="gov-label gov-label-req">{rotularCampo(campo)}</label>
                        <input className="gov-input" value={novo.dados[campo] || ''}
                          onChange={e => setNovo(prev => ({ ...prev, dados: { ...prev.dados, [campo]: e.target.value } }))} />
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
            <div className="gov-modal-footer">
              <button className="gov-btn gov-btn-secondary" onClick={() => setShowNovo(false)}>Cancelar</button>
              <button className="gov-btn gov-btn-primary" onClick={criarNovo} disabled={!novo.modeloId}>
                <Check size={16} /> Criar pedido
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
