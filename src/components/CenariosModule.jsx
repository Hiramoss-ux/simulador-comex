import React, { useState } from 'react';
import { AlertTriangle, Box, CheckCircle2, Dices, FileText, Globe, SlidersHorizontal, Sparkles, Target } from 'lucide-react';
import { chatWithAI } from '../services/aiService';
import { empresasBrasileiras, empresasEstrangeiras } from '../data/empresas';
import { readJsonStorage, STORAGE_KEYS, writeJsonStorage } from '../constants/storage';
import {
  COMEX_SCENARIOS,
  applyScenarioAction,
  buildCampaignLaunch,
  calculateScenarioScorecard,
  createDeterministicScenario,
  getAvailableScenarioActions,
  getCampaignProgressSummary,
  getScenarioCampaigns,
  getScenarioPlaybooks,
  markCampaignScenarioCompleted,
} from '../simulation';

const EMPTY_VALUE = '—';

const DEFAULT_FILTERS = {
  tipo: '',           // '' = qualquer, 'importacao', 'exportacao'
  dificuldade: 'intermediario',
  empresaBrId: '',    // '' = IA escolhe
  empresaExtId: '',   // '' = IA escolhe
  ncmFoco: '',        // ex: '0901.21.00' or keyword like 'café'
  instrucoes: '',     // texto livre do usuario
};

function readCampaignProgress() {
  const parsed = readJsonStorage(STORAGE_KEYS.SCENARIO_CAMPAIGNS, {});
  return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
}

function persistCampaignProgress(progress) {
  writeJsonStorage(STORAGE_KEYS.SCENARIO_CAMPAIGNS, progress);
}

export default function CenariosModule({
  activeOperation,
  navigateTo,
  setActiveEmpresa,
  setActiveEmpresaExterior,
  createOperation,
  addOperationEvent,
}) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [cenario, setCenario] = useState(null);
  const [error, setError] = useState('');
  const [acoesAplicadas, setAcoesAplicadas] = useState([]);
  const [acaoFeedback, setAcaoFeedback] = useState(null);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [showFilters, setShowFilters] = useState(true);
  const [campaignProgress, setCampaignProgress] = useState(readCampaignProgress);

  const updateFilter = (key, value) => setFilters(prev => ({ ...prev, [key]: value }));

  const gerarCenario = async () => {
    setIsGenerating(true);
    setCenario(null);
    setError('');
    setAcoesAplicadas([]);
    setAcaoFeedback(null);

    // Build contextual prompt from filters
    const parts = [`Gere um novo cenário de treinamento de nível "${filters.dificuldade}".`];

    if (filters.tipo) {
      parts.push(`O cenário DEVE ser de ${filters.tipo === 'importacao' ? 'IMPORTAÇÃO' : 'EXPORTAÇÃO'}.`);
    }

    const selectedBR = filters.empresaBrId ? empresasBrasileiras.find(e => e.id === filters.empresaBrId) : null;
    if (selectedBR) {
      parts.push(`A empresa brasileira DEVE ser: "${selectedBR.razaoSocial}", CNPJ ${selectedBR.cnpj}, ${selectedBR.endereco.cidade}-${selectedBR.endereco.uf}. Atividade: ${selectedBR.atividade}. NCMs principais: ${selectedBR.ncmsPrincipais?.join(', ') || 'variados'}. Use exatamente esses dados no campo empresa_br.`);
    }

    const selectedExt = filters.empresaExtId ? empresasEstrangeiras.find(e => e.id === filters.empresaExtId) : null;
    if (selectedExt) {
      parts.push(`A empresa estrangeira DEVE ser: "${selectedExt.nome}", país ${selectedExt.pais}, cidade ${selectedExt.cidade}. Produtos: ${selectedExt.produtosPrincipais?.join(', ') || 'variados'}. Use exatamente esses dados no campo empresa_estrangeira.`);
    }

    if (filters.ncmFoco) {
      parts.push(`A mercadoria deve estar relacionada a NCM ou produto: "${filters.ncmFoco}". Use um NCM real compatível.`);
    }

    if (filters.instrucoes) {
      parts.push(`Instruções adicionais do usuário: "${filters.instrucoes}".`);
    }

    parts.push('Retorne APENAS UM JSON VÁLIDO conforme o formato especificado no seu system prompt. Nenhuma palavra a mais.');

    const prompt = parts.join(' ');

    try {
      const res = await chatWithAI('cenarios', [{ role: 'user', content: prompt }]);
      if (!res.success) throw new Error(res.message);

      const raw = res.message;
      const match = raw.match(/\{[\s\S]*\}/);
      if (!match) throw new Error('A IA não retornou um objeto JSON.');
      const data = JSON.parse(match[0]);

      // Override with selected company data if user chose them
      if (selectedBR) {
        data.empresa_br = {
          razaoSocial: selectedBR.razaoSocial,
          cnpj: selectedBR.cnpj,
          cidade: selectedBR.endereco.cidade,
          uf: selectedBR.endereco.uf,
        };
      }
      if (selectedExt) {
        data.empresa_estrangeira = {
          nome: selectedExt.nome,
          pais: selectedExt.pais,
          cidade: selectedExt.cidade,
        };
      }
      if (filters.tipo && !data.tipo) {
        data.tipo = filters.tipo;
      }

      const required = ['tipo', 'dificuldade', 'titulo', 'descricao', 'empresa_br', 'empresa_estrangeira', 'mercadoria', 'condicoesComerciais', 'logistica'];
      const missing = required.filter(k => !data[k]);
      if (missing.length > 0) throw new Error('JSON incompleto — faltam campos: ' + missing.join(', '));

      setCenario({
        ...data,
        origem: 'ia',
        scorecard: calculateScenarioScorecard(data),
      });
    } catch (err) {
      console.error(err);
      setError('Não foi possível gerar o cenário agora. Use um cenário pronto ou tente novamente em instantes.');
    } finally {
      setIsGenerating(false);
    }
  };

  const carregarCenarioOffline = (scenarioRef) => {
    setIsGenerating(false);
    setError('');
    setAcoesAplicadas([]);
    setAcaoFeedback(null);
    setCenario(createDeterministicScenario(scenarioRef));
  };

  const carregarCampanhaOffline = (campaignId) => {
    const launch = buildCampaignLaunch(campaignId, campaignProgress);
    if (!launch) return;
    if (!launch.scenarioId) {
      setError('Campanha concluída. Reinicie o progresso se quiser refazer a trilha.');
      return;
    }
    setIsGenerating(false);
    setError('');
    setAcoesAplicadas([]);
    setAcaoFeedback(null);
    setCenario({
      ...createDeterministicScenario(launch.scenarioId),
      campanhaOffline: launch.metadata,
    });
  };

  const resetarCampanhaOffline = (campaignId) => {
    const next = { ...campaignProgress };
    delete next[campaignId];
    setCampaignProgress(next);
    persistCampaignProgress(next);
    if (cenario?.campanhaOffline?.id === campaignId) {
      setCenario(null);
      setAcoesAplicadas([]);
      setAcaoFeedback(null);
    }
  };

  const concluirEtapaCampanha = () => {
    const campaignId = cenario?.campanhaOffline?.id;
    const scenarioId = cenario?.id;
    if (!campaignId || !scenarioId) return;

    const nextProgress = markCampaignScenarioCompleted(campaignId, scenarioId, campaignProgress);
    setCampaignProgress(nextProgress);
    persistCampaignProgress(nextProgress);

    const nextLaunch = buildCampaignLaunch(campaignId, nextProgress);
    if (!nextLaunch?.scenarioId) {
      setCenario({
        ...cenario,
        campanhaOffline: {
          ...cenario.campanhaOffline,
          completedCount: nextLaunch?.metadata?.completedCount || cenario.campanhaOffline.totalEtapas,
          percent: 100,
          concluida: true,
        },
      });
      setAcaoFeedback({
        id: `campanha-${campaignId}-concluida`,
        titulo: 'Campanha concluída',
        descricao: 'Todas as etapas desta campanha foram marcadas como concluídas.',
        deltaScore: 0,
        scoreAntes: cenario.scorecard?.score ?? 0,
        scoreDepois: cenario.scorecard?.score ?? 0,
      });
      return;
    }

    setAcoesAplicadas([]);
    setAcaoFeedback({
      id: `campanha-${campaignId}-avanco`,
      titulo: 'Etapa concluída',
      descricao: `Abrindo etapa ${nextLaunch.metadata.etapaAtual}/${nextLaunch.metadata.totalEtapas} da campanha.`,
      deltaScore: 0,
      scoreAntes: cenario.scorecard?.score ?? 0,
      scoreDepois: cenario.scorecard?.score ?? 0,
    });
    setCenario({
      ...createDeterministicScenario(nextLaunch.scenarioId),
      campanhaOffline: nextLaunch.metadata,
    });
  };

  const aplicarAcaoSimulacao = (actionId) => {
    const result = applyScenarioAction(cenario, actionId, acoesAplicadas);
    if (!result.event) return;
    setCenario(result.scenario);
    setAcoesAplicadas(result.history);
    setAcaoFeedback(result.event);
  };

  const iniciarCenario = () => {
    if (!cenario?.empresa_br) return;

    const empresaBR = {
      razaoSocial: cenario.empresa_br.razaoSocial || EMPTY_VALUE,
      cnpj: cenario.empresa_br.cnpj || '',
      cidade: cenario.empresa_br.cidade || '',
      uf: cenario.empresa_br.uf || '',
    };
    const empresaExterior = {
      nome: cenario.empresa_estrangeira?.nome || EMPTY_VALUE,
      pais: cenario.empresa_estrangeira?.pais || '',
      cidade: cenario.empresa_estrangeira?.cidade || '',
    };

    if (createOperation) {
      const tipoOperacao = cenario.tipo === 'importacao' ? 'IMPORTACAO' : 'EXPORTACAO';
      const simulacaoCenario = {
        scenarioId: cenario.id || null,
        titulo: cenario.titulo,
        tipo: cenario.tipo,
        dificuldade: cenario.dificuldade,
        origem: cenario.origem || 'ia',
        scorecard: cenario.scorecard || null,
        indicadores: cenario.indicadores || {},
        eventosBase: cenario.eventos || [],
        problemasPossiveis: cenario.problemas_possiveis || [],
        acoesAplicadas,
        campanhaOffline: cenario.campanhaOffline || null,
        geradoEm: new Date().toISOString(),

        // Sem estes três, o cenário descrevia a operação na tela e os módulos
        // seguintes nasciam em branco. São a semente lida por scenarioSeedService.
        mercadoria: cenario.mercadoria || null,
        condicoesComerciais: cenario.condicoesComerciais || null,
        logistica: cenario.logistica || null,
        etapas: cenario.etapas || [],
      };
      const operation = createOperation(tipoOperacao, {
        nome: cenario.titulo || undefined,
        status: 'EM_ANDAMENTO',
        empresaBR,
        empresaExterior,
        documentos: {
          simulacaoCenario,
        },
      });

      addOperationEvent?.({
        tipo: 'CENARIO',
        descricao: `Cenário carregado: ${cenario.titulo || 'Sem título'} (${operation.id}). Score inicial/atual: ${cenario.scorecard?.score ?? 'N/A'}. Decisões simuladas antes do início: ${acoesAplicadas.length}.`,
      }, operation.id);
    } else {
      setActiveEmpresa?.(empresaBR);
      setActiveEmpresaExterior?.(empresaExterior);
    }

    const firstMod = cenario.etapas?.[0]?.modulo || 'dashboard';
    navigateTo(firstMod);
  };

  const acoesDisponiveis = cenario ? getAvailableScenarioActions(cenario, acoesAplicadas) : [];
  const playbooks = cenario ? getScenarioPlaybooks(cenario) : [];
  const campaigns = getScenarioCampaigns();
  const campaignSummaries = Object.fromEntries(
    campaigns.map(campaign => [campaign.id, getCampaignProgressSummary(campaign.id, campaignProgress)])
  );
  const simulacaoSalva = activeOperation?.documentos?.simulacaoCenario || null;

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#071D41' }}>
            <Sparkles size={18} style={{ marginRight: 8, color: '#6F42C1', verticalAlign: 'middle' }} />
            Gerador de Cenários
          </h2>
          <p style={{ fontSize: 13, color: '#555', marginTop: 4 }}>
            Crie simulações realistas com IA ou carregue casos prontos para treino imediato.
          </p>
        </div>
      </div>

      {simulacaoSalva && !cenario && !isGenerating && (
        <div className="gov-card" style={{ padding: 18, marginBottom: 18, border: '1px solid #D9E3F0', background: '#F8FAFC' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 14, alignItems: 'flex-start', flexWrap: 'wrap' }}>
            <div>
              <span style={{ color: '#1351B4', fontSize: 11, fontWeight: 900, textTransform: 'uppercase' }}>Operação ativa</span>
              <h3 style={{ margin: '5px 0 6px', color: '#071D41', fontSize: 16 }}>
                Simulação salva: {simulacaoSalva.titulo || 'Cenário sem título'}
              </h3>
              <p style={{ margin: 0, color: '#555', fontSize: 13, lineHeight: 1.5 }}>
                Esta operação já possui scorecard, indicadores, riscos e decisões aplicadas.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <span className="gov-badge gov-badge-info">Score {simulacaoSalva.scorecard?.score ?? '-'}</span>
              <span className="gov-badge gov-badge-neutral">{simulacaoSalva.acoesAplicadas?.length || 0} decisão(ões)</span>
              <span className="gov-badge gov-badge-warning">{simulacaoSalva.dificuldade || 'nível'}</span>
            </div>
          </div>

          {Array.isArray(simulacaoSalva.acoesAplicadas) && simulacaoSalva.acoesAplicadas.length > 0 && (
            <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid #E5E7EB', display: 'grid', gap: 6 }}>
              {simulacaoSalva.acoesAplicadas.slice(0, 4).map(event => (
                <div key={event.id || event.actionId} style={{ color: '#555', fontSize: 12, lineHeight: 1.45 }}>
                  {event.resumo || event.titulo}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {!cenario && !isGenerating && (
        <div style={{ display: 'grid', gap: 16 }}>
          <div className="gov-card" style={{ padding: 18, border: '1px solid #D9E3F0', background: '#F8FAFC' }}>
            <h3 style={{ margin: '0 0 8px', color: '#071D41', fontSize: 16 }}>Cenários prontos</h3>
            <p style={{ margin: '0 0 14px', color: '#555', fontSize: 13, lineHeight: 1.5 }}>
              Use casos estruturados com empresas, mercadoria, eventos, riscos, roteiro operacional e scorecard inicial.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <button className="gov-btn gov-btn-outline" onClick={() => carregarCenarioOffline('basico')}>Carregar básico</button>
              <button className="gov-btn gov-btn-outline" onClick={() => carregarCenarioOffline('intermediario')}>Carregar intermediário</button>
              <button className="gov-btn gov-btn-outline" onClick={() => carregarCenarioOffline('avancado')}>Carregar avançado</button>
            </div>
            <div style={{ marginTop: 18, paddingTop: 16, borderTop: '1px solid #D9E3F0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center', flexWrap: 'wrap', marginBottom: 12 }}>
                <div>
                  <strong style={{ display: 'block', color: '#071D41', fontSize: 14 }}>Campanhas guiadas</strong>
                  <span style={{ color: '#555', fontSize: 12 }}>
                    Trilhas prontas com 3 casos em sequência para estudar por etapas.
                  </span>
                </div>
                <span className="gov-badge gov-badge-info">{campaigns.length} campanhas</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 10 }}>
                {campaigns.map(campaign => (
                  <div
                    key={campaign.id}
                    style={{
                      textAlign: 'left',
                      border: '1px solid #D9E3F0',
                      borderRadius: 12,
                      padding: 13,
                      background: '#FFFFFF',
                    }}
                  >
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
                      <span className="gov-badge gov-badge-info">{campaign.nivel}</span>
                      <span className="gov-badge gov-badge-neutral">{campaign.scenarios.length} casos</span>
                      {campaignSummaries[campaign.id]?.concluida && (
                        <span className="gov-badge gov-badge-success">Concluída</span>
                      )}
                    </div>
                    <strong style={{ display: 'block', color: '#071D41', fontSize: 13, lineHeight: 1.35 }}>{campaign.titulo}</strong>
                    <span style={{ display: 'block', color: '#555', fontSize: 12, marginTop: 6, lineHeight: 1.45 }}>
                      {campaign.objetivo}
                    </span>
                    <div style={{ marginTop: 10 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, color: '#555', fontSize: 11, fontWeight: 800 }}>
                        <span>
                          {campaignSummaries[campaign.id]?.completedCount || 0}/{campaignSummaries[campaign.id]?.totalEtapas || campaign.scenarios.length} etapas
                        </span>
                        <span>{campaignSummaries[campaign.id]?.percent || 0}%</span>
                      </div>
                      <div style={{ height: 6, borderRadius: 999, background: '#E5E7EB', overflow: 'hidden', marginTop: 5 }}>
                        <span
                          style={{
                            display: 'block',
                            height: '100%',
                            width: `${campaignSummaries[campaign.id]?.percent || 0}%`,
                            background: campaignSummaries[campaign.id]?.concluida ? '#168821' : '#1351B4',
                          }}
                        />
                      </div>
                    </div>
                    <span style={{ display: 'block', color: '#1351B4', fontSize: 12, marginTop: 8, fontWeight: 800 }}>
                      Próximo caso: {campaignSummaries[campaign.id]?.nextScenario?.titulo || 'campanha concluída'}
                    </span>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
                      <button
                        type="button"
                        className="gov-btn gov-btn-outline gov-btn-sm"
                        onClick={() => carregarCampanhaOffline(campaign.id)}
                        disabled={campaignSummaries[campaign.id]?.concluida}
                      >
                        {(campaignSummaries[campaign.id]?.completedCount || 0) > 0 ? 'Continuar' : 'Começar'}
                      </button>
                      {(campaignSummaries[campaign.id]?.completedCount || 0) > 0 && (
                        <button
                          type="button"
                          className="gov-btn gov-btn-link"
                          onClick={() => resetarCampanhaOffline(campaign.id)}
                          style={{ padding: 0, fontSize: 12 }}
                        >
                          Reiniciar
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ marginTop: 18, paddingTop: 16, borderTop: '1px solid #D9E3F0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center', flexWrap: 'wrap', marginBottom: 12 }}>
                <div>
                  <strong style={{ display: 'block', color: '#071D41', fontSize: 14 }}>Biblioteca de casos prontos</strong>
                  <span style={{ color: '#555', fontSize: 12 }}>
                    Escolha um caso com empresas, mercadoria, riscos, scorecard e roteiro.
                  </span>
                </div>
                <span className="gov-badge gov-badge-info">{COMEX_SCENARIOS.length} cenários</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 10 }}>
                {COMEX_SCENARIOS.map(item => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => carregarCenarioOffline(item.id)}
                    style={{
                      textAlign: 'left',
                      border: '1px solid #D9E3F0',
                      borderRadius: 12,
                      padding: 13,
                      background: '#FFFFFF',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
                      <span className={`gov-badge ${item.tipo === 'exportacao' ? 'gov-badge-info' : 'gov-badge-purple'}`}>
                        {item.tipo === 'exportacao' ? 'Exportação' : 'Importação'}
                      </span>
                      <span className="gov-badge gov-badge-neutral">{item.dificuldade}</span>
                      {item.origemReal && (
                        <span className="gov-badge gov-badge-success" title={item.origemReal}>
                          Caso real
                        </span>
                      )}
                    </div>
                    <strong style={{ display: 'block', color: '#071D41', fontSize: 13, lineHeight: 1.35 }}>{item.titulo}</strong>
                    <span style={{ display: 'block', color: '#555', fontSize: 12, marginTop: 6, lineHeight: 1.45 }}>
                      {item.descricao}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="gov-card" style={{ padding: 20, border: '1px solid #D9E3F0', background: '#FBFCFE' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: showFilters ? 16 : 0, cursor: 'pointer' }}
              onClick={() => setShowFilters(v => !v)}>
              <h3 style={{ margin: 0, color: '#071D41', fontSize: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                <SlidersHorizontal size={18} color="#6F42C1" /> Gerar cenário com IA — Personalização
              </h3>
              <span style={{ fontSize: 12, color: '#1351B4', fontWeight: 600 }}>{showFilters ? '▲ Recolher' : '▼ Expandir'}</span>
            </div>

            {showFilters && (
              <div style={{ display: 'grid', gap: 14 }}>
                <p style={{ margin: 0, color: '#555', fontSize: 13, lineHeight: 1.5 }}>
                  Direcione a IA: escolha tipo de operação, empresas, mercadoria e instruções livres. Quanto mais detalhes, mais focado o cenário.
                </p>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
                  {/* Tipo de operação */}
                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#071D41', marginBottom: 4 }}>
                      Tipo de operação
                    </label>
                    <select className="gov-input" value={filters.tipo} onChange={e => updateFilter('tipo', e.target.value)}>
                      <option value="">Qualquer (IA decide)</option>
                      <option value="importacao">Importação</option>
                      <option value="exportacao">Exportação</option>
                    </select>
                  </div>

                  {/* Dificuldade */}
                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#071D41', marginBottom: 4 }}>
                      Dificuldade
                    </label>
                    <select className="gov-input" value={filters.dificuldade} onChange={e => updateFilter('dificuldade', e.target.value)}>
                      <option value="basico">Básico</option>
                      <option value="intermediario">Intermediário</option>
                      <option value="avancado">Avançado</option>
                    </select>
                  </div>

                  {/* Empresa brasileira */}
                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#071D41', marginBottom: 4 }}>
                      Empresa brasileira
                    </label>
                    <select className="gov-input" value={filters.empresaBrId} onChange={e => updateFilter('empresaBrId', e.target.value)}>
                      <option value="">IA escolhe automaticamente</option>
                      {empresasBrasileiras.map(e => (
                        <option key={e.id} value={e.id}>{e.nomeFantasia || e.razaoSocial} ({e.tipo})</option>
                      ))}
                    </select>
                  </div>

                  {/* Empresa estrangeira */}
                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#071D41', marginBottom: 4 }}>
                      Empresa estrangeira
                    </label>
                    <select className="gov-input" value={filters.empresaExtId} onChange={e => updateFilter('empresaExtId', e.target.value)}>
                      <option value="">IA escolhe automaticamente</option>
                      {empresasEstrangeiras.map(e => (
                        <option key={e.id} value={e.id}>{e.nome} — {e.pais} ({e.tipo})</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* NCM / Produto foco */}
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#071D41', marginBottom: 4 }}>
                    NCM ou produto foco <span style={{ fontWeight: 400, color: '#888' }}>(opcional — ex: "café", "8517.12.31", "eletrônicos")</span>
                  </label>
                  <input
                    className="gov-input"
                    placeholder="Ex: 0901.21.00 ou café especial"
                    value={filters.ncmFoco}
                    onChange={e => updateFilter('ncmFoco', e.target.value)}
                  />
                </div>

                {/* Instruções livres */}
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#071D41', marginBottom: 4 }}>
                    Instruções adicionais para a IA <span style={{ fontWeight: 400, color: '#888' }}>(opcional)</span>
                  </label>
                  <textarea
                    className="gov-input"
                    rows={3}
                    placeholder="Ex: Quero um cenário com Drawback, ou com exigência fiscal no canal vermelho, ou com antidumping..."
                    value={filters.instrucoes}
                    onChange={e => updateFilter('instrucoes', e.target.value)}
                    style={{ resize: 'vertical' }}
                  />
                </div>

                {/* Resumo dos filtros ativos */}
                {(filters.tipo || filters.empresaBrId || filters.empresaExtId || filters.ncmFoco || filters.instrucoes) && (
                  <div style={{ padding: 10, borderRadius: 8, background: '#EEF2FF', border: '1px solid #C7D2FE', fontSize: 12, color: '#3730A3', lineHeight: 1.5 }}>
                    <strong>Filtros ativos:</strong>{' '}
                    {filters.tipo && <span style={{ marginRight: 8 }}>📋 {filters.tipo === 'importacao' ? 'Importação' : 'Exportação'}</span>}
                    {filters.empresaBrId && <span style={{ marginRight: 8 }}>🏢 {empresasBrasileiras.find(e => e.id === filters.empresaBrId)?.nomeFantasia}</span>}
                    {filters.empresaExtId && <span style={{ marginRight: 8 }}>🌍 {empresasEstrangeiras.find(e => e.id === filters.empresaExtId)?.nome}</span>}
                    {filters.ncmFoco && <span style={{ marginRight: 8 }}>📦 {filters.ncmFoco}</span>}
                    {filters.instrucoes && <span>📝 Instrução customizada</span>}
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); setFilters(DEFAULT_FILTERS); }}
                      style={{ marginLeft: 10, background: 'none', border: 'none', color: '#E52207', cursor: 'pointer', fontWeight: 700, fontSize: 12 }}
                    >
                      Limpar filtros
                    </button>
                  </div>
                )}

                {/* Botão de gerar */}
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', paddingTop: 4 }}>
                  <button className="gov-btn gov-btn-primary" onClick={gerarCenario} style={{ padding: '10px 28px' }}>
                    <Sparkles size={16} style={{ marginRight: 6 }} /> Gerar cenário personalizado com IA
                  </button>
                  <button className="gov-btn gov-btn-outline" onClick={() => setFilters(DEFAULT_FILTERS)}>
                    Resetar filtros
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {isGenerating && (
        <div className="gov-card" style={{ padding: 60, textAlign: 'center' }}>
          <Sparkles size={48} color="#6F42C1" style={{ animation: 'pulse 1.5s infinite', margin: '0 auto 20px' }} />
          <h3 style={{ fontSize: 18, fontWeight: 700, color: '#071D41', marginBottom: 8 }}>A IA está criando seu cenário...</h3>
          <p style={{ color: '#555' }}>Gerando empresa, mercadoria, rotas logísticas e desafios operacionais.</p>
        </div>
      )}

      {error && (
        <div className="gov-alert gov-alert-danger" style={{ marginTop: 20 }}>
          <AlertTriangle size={16} />
          <span>{error}</span>
          <button className="gov-btn gov-btn-sm gov-btn-outline" style={{ marginTop: 8 }} onClick={() => setError('')}>Tentar novamente</button>
        </div>
      )}

      {cenario && !isGenerating && (
        <div className="fade-in">
          <div className="gov-card" style={{ marginBottom: 20, borderTop: `4px solid ${cenario.tipo === 'exportacao' ? '#1351B4' : '#6F42C1'}` }}>
            <div className="gov-card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <div style={{ display: 'flex', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
                  <span className={`gov-badge ${cenario.tipo === 'exportacao' ? 'gov-badge-info' : 'gov-badge-purple'}`}>{(cenario.tipo || '').toUpperCase()}</span>
                  <span className="gov-badge gov-badge-warning">Nível: {cenario.dificuldade}</span>
                  <span className="gov-badge gov-badge-neutral">{cenario.origem === 'offline-deterministico' ? 'PRONTO' : 'IA'}</span>
                  {cenario.campanhaOffline && (
                    <span className="gov-badge gov-badge-info">
                      Campanha: {cenario.campanhaOffline.etapaAtual}/{cenario.campanhaOffline.totalEtapas}
                    </span>
                  )}
                </div>
                <h3 style={{ fontSize: 22, fontWeight: 800 }}>{cenario.titulo}</h3>
                <p style={{ marginTop: 8, color: '#555', lineHeight: 1.5 }}>{cenario.descricao}</p>
                {cenario.origemReal && (
                  <p style={{ marginTop: 6, color: '#168821', fontSize: 13, fontWeight: 700 }}>
                    📍 Origem real: {cenario.origemReal}
                  </p>
                )}
                {cenario.campanhaOffline && (
                  <p style={{ marginTop: 8, color: '#1351B4', fontSize: 13, lineHeight: 1.5, fontWeight: 700 }}>
                    {cenario.campanhaOffline.titulo}: {cenario.campanhaOffline.criterioSucesso}
                  </p>
                )}
                {cenario.campanhaOffline && (
                  <div style={{ marginTop: 10, maxWidth: 520 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, color: '#555', fontSize: 11, fontWeight: 800 }}>
                      <span>{cenario.campanhaOffline.completedCount || 0}/{cenario.campanhaOffline.totalEtapas} etapas concluídas</span>
                      <span>{cenario.campanhaOffline.percent || 0}%</span>
                    </div>
                    <div style={{ height: 7, borderRadius: 999, background: '#E5E7EB', overflow: 'hidden', marginTop: 5 }}>
                      <span
                        style={{
                          display: 'block',
                          height: '100%',
                          width: `${cenario.campanhaOffline.percent || 0}%`,
                          background: cenario.campanhaOffline.concluida ? '#168821' : '#1351B4',
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                {cenario.campanhaOffline && !cenario.campanhaOffline.concluida && (
                  <button className="gov-btn gov-btn-primary" onClick={concluirEtapaCampanha}>
                    Concluir etapa e avançar
                  </button>
                )}
                {cenario.campanhaOffline?.concluida && (
                  <button className="gov-btn gov-btn-outline" onClick={() => resetarCampanhaOffline(cenario.campanhaOffline.id)}>
                    Refazer campanha
                  </button>
                )}
                <button className="gov-btn gov-btn-outline" onClick={() => setCenario(null)}>Descartar e gerar novo</button>
              </div>
            </div>
          </div>

          {cenario.scorecard && (
            <div className="gov-card" style={{ padding: 20, marginBottom: 20 }}>
              <h4 style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 15, fontWeight: 700, marginBottom: 12 }}>
                <Target size={18} color="#1351B4" /> Scorecard inicial
              </h4>
              <div style={{ display: 'grid', gridTemplateColumns: 'minmax(140px, 0.6fr) minmax(240px, 1.4fr)', gap: 16, alignItems: 'center' }}>
                <div style={{ padding: 16, borderRadius: 12, background: '#F8FAFC', border: '1px solid #D9E3F0', textAlign: 'center' }}>
                  <span style={{ display: 'block', color: '#555', fontSize: 11, fontWeight: 800, textTransform: 'uppercase' }}>Prontidão</span>
                  <strong style={{ display: 'block', color: '#071D41', fontSize: 34 }}>{cenario.scorecard.score}</strong>
                  <span className="gov-badge gov-badge-info">{cenario.scorecard.nivel}</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 10 }}>
                  {Object.entries(cenario.scorecard.indicadores || {}).map(([key, value]) => (
                    <div key={key} style={{ border: '1px solid #E5E7EB', borderRadius: 10, padding: 10, background: '#fff' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 12, color: '#555', marginBottom: 6 }}>
                        <strong style={{ textTransform: 'capitalize', color: '#071D41' }}>{key}</strong>
                        <span>{value}/100</span>
                      </div>
                      <div style={{ height: 6, borderRadius: 999, background: '#E5E7EB', overflow: 'hidden' }}>
                        <span style={{ display: 'block', height: '100%', width: `${value}%`, background: key === 'risco' ? '#E52207' : '#1351B4' }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="gov-card" style={{ padding: 20, marginBottom: 20, border: '1px solid #D9E3F0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 14, alignItems: 'flex-start', flexWrap: 'wrap', marginBottom: 14 }}>
              <div>
                <h4 style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 15, fontWeight: 700, margin: 0 }}>
                  <Dices size={18} color="#1351B4" /> Ações da simulação
                </h4>
                <p style={{ margin: '6px 0 0', color: '#555', fontSize: 13, lineHeight: 1.5 }}>
                  Clique em decisões operacionais e veja o simulador alterar risco, documentação, custo, prazo e margem.
                </p>
              </div>
              <span className="gov-badge gov-badge-neutral">{acoesAplicadas.length} ação(ões) aplicada(s)</span>
            </div>

            {acaoFeedback && (
              <div style={{
                padding: 12,
                borderRadius: 10,
                background: acaoFeedback.deltaScore >= 0 ? '#F0FDF4' : '#FEF2F2',
                border: `1px solid ${acaoFeedback.deltaScore >= 0 ? '#86EFAC' : '#FCA5A5'}`,
                color: acaoFeedback.deltaScore >= 0 ? '#14532D' : '#7F1D1D',
                marginBottom: 14,
                fontSize: 13,
                lineHeight: 1.5,
              }}>
                <strong>{acaoFeedback.titulo}</strong>: {acaoFeedback.descricao}
                <span style={{ display: 'block', marginTop: 4, fontWeight: 800 }}>
                  Score {acaoFeedback.scoreAntes} → {acaoFeedback.scoreDepois}
                  {acaoFeedback.deltaScore >= 0 ? ` (+${acaoFeedback.deltaScore})` : ` (${acaoFeedback.deltaScore})`}
                </span>
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 10 }}>
              {acoesDisponiveis.map(action => (
                <button
                  key={action.id}
                  type="button"
                  disabled={action.applied}
                  onClick={() => aplicarAcaoSimulacao(action.id)}
                  style={{
                    textAlign: 'left',
                    border: action.tipo === 'risco' ? '1px solid #FCA5A5' : '1px solid #D9E3F0',
                    borderRadius: 12,
                    padding: 13,
                    background: action.applied ? '#F1F5F9' : '#fff',
                    cursor: action.applied ? 'not-allowed' : 'pointer',
                    opacity: action.applied ? 0.7 : 1,
                  }}
                >
                  <span className={`gov-badge ${action.tipo === 'risco' ? 'gov-badge-danger' : 'gov-badge-info'}`}>
                    {action.tipo === 'risco' ? 'RISCO' : action.tipo === 'correcao' ? 'CORREÇÃO' : 'BOA PRÁTICA'}
                  </span>
                  <strong style={{ display: 'block', color: '#071D41', marginTop: 8, fontSize: 13 }}>{action.label}</strong>
                  <span style={{ display: 'block', color: '#555', fontSize: 12, marginTop: 5, lineHeight: 1.45 }}>{action.descricao}</span>
                  {action.applied && <span style={{ display: 'block', color: '#168821', fontWeight: 800, fontSize: 12, marginTop: 8 }}>Aplicada</span>}
                </button>
              ))}
            </div>

            {acoesAplicadas.length > 0 && (
              <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid #E5E7EB' }}>
                <strong style={{ color: '#071D41', fontSize: 13 }}>Histórico de decisões</strong>
                <div style={{ display: 'grid', gap: 6, marginTop: 8 }}>
                  {acoesAplicadas.map(event => (
                    <div key={event.id} style={{ color: '#555', fontSize: 12, lineHeight: 1.45 }}>
                      {new Date(event.createdAt).toLocaleTimeString('pt-BR')} - {event.resumo}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {playbooks.length > 0 && (
            <div className="gov-card" style={{ padding: 20, marginBottom: 20, border: '1px solid #D9E3F0', background: '#FBFCFE' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 14, alignItems: 'flex-start', flexWrap: 'wrap', marginBottom: 14 }}>
                <div>
                  <h4 style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 15, fontWeight: 700, margin: 0 }}>
                    <FileText size={18} color="#1351B4" /> Playbooks de resposta
                  </h4>
                  <p style={{ margin: '6px 0 0', color: '#555', fontSize: 13, lineHeight: 1.5 }}>
                    Roteiros práticos para transformar o problema do cenário em ação profissional.
                  </p>
                </div>
                <span className="gov-badge gov-badge-info">{playbooks.length} roteiro(s)</span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}>
                {playbooks.map(playbook => (
                  <details key={playbook.id} style={{ border: '1px solid #D9E3F0', borderRadius: 12, background: '#fff', padding: 13 }}>
                    <summary style={{ cursor: 'pointer', color: '#071D41', fontWeight: 800, fontSize: 13 }}>
                      {playbook.titulo}
                    </summary>
                    <p style={{ color: '#555', fontSize: 12, lineHeight: 1.45, margin: '10px 0' }}>{playbook.objetivo}</p>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
                      <span className="gov-badge gov-badge-neutral">{playbook.categoria}</span>
                      <span className="gov-badge gov-badge-info">Abrir: {playbook.modulo}</span>
                    </div>
                    <ol style={{ margin: '0 0 10px', paddingLeft: 18, color: '#374151', fontSize: 12, lineHeight: 1.5 }}>
                      {playbook.passos.map((passo, index) => (
                        <li key={`${playbook.id}-passo-${index}`}>{passo}</li>
                      ))}
                    </ol>
                    <div style={{ borderTop: '1px solid #E5E7EB', paddingTop: 10, color: '#555', fontSize: 12, lineHeight: 1.45 }}>
                      <strong style={{ color: '#071D41' }}>Evidências:</strong> {playbook.evidencias.join(', ')}.
                      <br />
                      <strong style={{ color: '#071D41' }}>Sucesso:</strong> {playbook.criterioSucesso}
                    </div>
                  </details>
                ))}
              </div>
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 20, marginBottom: 20 }}>
            <div className="gov-card" style={{ padding: 20 }}>
              <h4 style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 15, fontWeight: 700, marginBottom: 16 }}>
                <Globe size={18} color="#1351B4" /> As partes envolvidas
              </h4>
              <div style={{ background: '#F8FAFB', padding: 12, borderRadius: 8, marginBottom: 12 }}>
                <div style={{ fontSize: 11, color: '#888', textTransform: 'uppercase', fontWeight: 600 }}>Sua empresa</div>
                <div style={{ fontWeight: 700, color: '#071D41', marginTop: 4 }}>{cenario.empresa_br?.razaoSocial || EMPTY_VALUE}</div>
                <div style={{ fontSize: 13, color: '#555' }}>CNPJ: {cenario.empresa_br?.cnpj || EMPTY_VALUE} | {cenario.empresa_br?.cidade || EMPTY_VALUE}-{cenario.empresa_br?.uf || EMPTY_VALUE}</div>
              </div>
              <div style={{ background: '#F8FAFB', padding: 12, borderRadius: 8 }}>
                <div style={{ fontSize: 11, color: '#888', textTransform: 'uppercase', fontWeight: 600 }}>Empresa estrangeira</div>
                <div style={{ fontWeight: 700, color: '#071D41', marginTop: 4 }}>{cenario.empresa_estrangeira?.nome || EMPTY_VALUE}</div>
                <div style={{ fontSize: 13, color: '#555' }}>{cenario.empresa_estrangeira?.cidade || EMPTY_VALUE}, {cenario.empresa_estrangeira?.pais || EMPTY_VALUE}</div>
              </div>
            </div>

            <div className="gov-card" style={{ padding: 20 }}>
              <h4 style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 15, fontWeight: 700, marginBottom: 16 }}>
                <Box size={18} color="#168821" /> A mercadoria
              </h4>
              <div style={{ marginBottom: 12 }}>
                <div style={{ fontSize: 11, color: '#888' }}>NCM</div>
                <div style={{ fontFamily: 'monospace', fontWeight: 600, fontSize: 16 }}>{cenario.mercadoria?.ncm || EMPTY_VALUE}</div>
              </div>
              <div style={{ marginBottom: 12 }}>
                <div style={{ fontSize: 11, color: '#888' }}>Descrição</div>
                <div style={{ fontWeight: 500 }}>{cenario.mercadoria?.descricao || EMPTY_VALUE}</div>
              </div>
              <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
                <div>
                  <div style={{ fontSize: 11, color: '#888' }}>Quantidade</div>
                  <div style={{ fontWeight: 600 }}>{cenario.mercadoria?.quantidade ?? EMPTY_VALUE} {cenario.mercadoria?.unidade || ''}</div>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: '#888' }}>Valor total previsto</div>
                  <div style={{ fontWeight: 700, color: '#168821' }}>
                    {cenario.mercadoria?.moeda || ''} {(((parseFloat(cenario.mercadoria?.quantidade) || 0) * (parseFloat(cenario.mercadoria?.valorUnitario) || 0))).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 20, marginBottom: 24 }}>
            <div className="gov-card" style={{ padding: 20 }}>
              <h4 style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 15, fontWeight: 700, marginBottom: 16 }}>
                <FileText size={18} color="#D4A900" /> Condições e logística
              </h4>
              <table style={{ width: '100%', fontSize: 13 }}>
                <tbody>
                  <tr><td style={{ padding: 4, color: '#888' }}>Incoterm:</td><td style={{ padding: 4, fontWeight: 600 }}>{cenario.condicoesComerciais?.incoterm || EMPTY_VALUE}</td></tr>
                  <tr><td style={{ padding: 4, color: '#888' }}>Pagamento:</td><td style={{ padding: 4, fontWeight: 600 }}>{cenario.condicoesComerciais?.formaPagamento || EMPTY_VALUE}</td></tr>
                  <tr><td style={{ padding: 4, color: '#888' }}>Prazo:</td><td style={{ padding: 4, fontWeight: 600 }}>{cenario.condicoesComerciais?.prazo || EMPTY_VALUE}</td></tr>
                  <tr><td colSpan={2}><hr style={{ border: 'none', borderTop: '1px solid #eee', margin: '8px 0' }} /></td></tr>
                  <tr><td style={{ padding: 4, color: '#888' }}>Via:</td><td style={{ padding: 4, fontWeight: 600, textTransform: 'capitalize' }}>{cenario.logistica?.viaTransporte || EMPTY_VALUE}</td></tr>
                  <tr><td style={{ padding: 4, color: '#888' }}>Origem:</td><td style={{ padding: 4, fontWeight: 600 }}>{cenario.logistica?.portoOrigem || EMPTY_VALUE}</td></tr>
                  <tr><td style={{ padding: 4, color: '#888' }}>Destino:</td><td style={{ padding: 4, fontWeight: 600 }}>{cenario.logistica?.portoDestino || EMPTY_VALUE}</td></tr>
                  <tr><td style={{ padding: 4, color: '#888' }}>Transit time:</td><td style={{ padding: 4, fontWeight: 600 }}>{cenario.logistica?.transitTime || 'N/A'}</td></tr>
                </tbody>
              </table>
            </div>

            {(cenario.problemas_possiveis && cenario.problemas_possiveis.length > 0) && (
              <div className="gov-card" style={{ padding: 20, borderColor: '#FDE8E8', background: '#FFFAFA' }}>
                <h4 style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 15, fontWeight: 700, marginBottom: 16, color: '#E52207' }}>
                  <AlertTriangle size={18} /> Situações e problemas previstos
                </h4>
                <p style={{ fontSize: 13, color: '#555', marginBottom: 12 }}>
                  Durante esta operação, o simulador pode introduzir os seguintes problemas que você precisará resolver:
                </p>
                <ul style={{ paddingLeft: 20, fontSize: 13, color: '#D20000', margin: 0 }}>
                  {cenario.problemas_possiveis.map((p, i) => <li key={i} style={{ marginBottom: 4 }}>{p}</li>)}
                </ul>
              </div>
            )}
          </div>

          {cenario.etapas && (
            <div className="gov-card" style={{ padding: 24, marginBottom: 24 }}>
              <h4 style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 15, fontWeight: 700, marginBottom: 16 }}>
                <Target size={18} /> Roteiro sugerido
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {cenario.etapas.map((etapa, i) => (
                  <div key={`${etapa.modulo}-${i}`} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 12, background: '#F8FAFB', borderRadius: 8 }}>
                    <div style={{ width: 24, height: 24, borderRadius: '50%', background: '#E0EDFF', color: '#1351B4', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 12 }}>
                      {etapa.ordem}
                    </div>
                    <div style={{ flex: 1, fontSize: 14, fontWeight: 500 }}>{etapa.acao}</div>
                    <span className="gov-badge gov-badge-neutral">{etapa.modulo}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div style={{ textAlign: 'center', padding: 20 }}>
            <button className="gov-btn gov-btn-success gov-btn-lg" onClick={iniciarCenario} style={{ padding: '0 32px' }}>
              <CheckCircle2 size={20} /> Aceitar desafio e iniciar simulação
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes pulse {
          0% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.1); opacity: 0.7; }
          100% { transform: scale(1); opacity: 1; }
        }
      `}</style>
    </div>
  );
}
