import React from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  Calculator,
  CheckCircle2,
  FileInput,
  FileText,
  Globe,
  GraduationCap,
  Landmark,
  Package,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { sampleDUEs, sampleDUIMPs } from '../data/declarationSamples';
import { getFullNCMList } from '../utils/useNCMList';
import { auditDocumentQuality } from '../services/documentQualityService';
import { auditOperation } from '../services/operationAuditService';

const productMetrics = [
  { label: 'disciplinas', value: '9', hint: 'grade completa de COMEX' },
  { label: 'aulas guiadas', value: '36', hint: 'com rubrica e evidência' },
  { label: 'laboratórios', value: '4+', hint: 'OMC, marketing, negociação e direito' },
  { label: 'documentos', value: '12+', hint: 'operação, câmbio, fiscal e aduana' },
];

const journeyCards = [
  {
    id: 'treinamentoGuiado',
    icon: GraduationCap,
    title: 'Começar formação profissional',
    description: 'Siga a grade do zero ao operacional: aulas, missões, evidências e avaliação por IA.',
    cta: 'Abrir trilha guiada',
    tone: 'primary',
  },
  {
    id: 'cenarios',
    icon: Sparkles,
    title: 'Criar uma operação simulada',
    description: 'Monte um caso de importação ou exportação e use os módulos como se fosse uma operação real.',
    cta: 'Gerar cenário',
    tone: 'warm',
  },
  {
    id: 'empresas',
    icon: Building2,
    title: 'Configurar empresas',
    description: 'Defina empresa brasileira e contraparte exterior para dar contexto aos documentos.',
    cta: 'Escolher empresa',
    tone: 'green',
  },
];

const coreActions = [
  { id: 'due', title: 'DU-E', description: 'Fluxo de exportação', icon: FileText },
  { id: 'duimp', title: 'DUIMP', description: 'Fluxo de importação', icon: FileInput },
  { id: 'ncm', title: 'NCM', description: 'Classificação fiscal', icon: Package },
  { id: 'custos', title: 'Custos', description: 'Preço nacionalizado', icon: Calculator },
  { id: 'cambio', title: 'Câmbio', description: 'Contrato, hedge e fechamento', icon: Landmark },
  { id: 'direitoInternacional', title: 'Contratos', description: 'Risco jurídico e arbitragem', icon: ShieldCheck },
];

export default function Dashboard({ navigateTo, activeEmpresa, activeOperation }) {
  const totalDUE = sampleDUEs.length;
  const totalDUIMP = sampleDUIMPs.length;
  const totalNcms = getFullNCMList().length;
  const operationAudit = auditOperation(activeOperation);
  const documentAudit = auditDocumentQuality(activeOperation);
  const auditStatusLabel = {
    'sem-operacao': 'Sem operação',
    critica: 'Crítica',
    inicial: 'Inicial',
    'em-andamento': 'Em andamento',
    pronta: 'Pronta',
  }[operationAudit.status] || 'Em análise';

  return (
    <div className="dashboard-clean fade-in">
      <section className="dashboard-hero">
        <div className="dashboard-hero-copy">
          <span className="dashboard-kicker">
            <Globe size={14} /> Simulador COMEX
          </span>
          <h2>Aprenda comércio exterior praticando como profissional.</h2>
          <p>
            Uma plataforma de treinamento para sair do zero, construir operações de importação e exportação,
            gerar documentos, tomar decisões e ser avaliado por rubricas de nível profissional.
          </p>

          <div className="dashboard-hero-actions">
            <button className="gov-btn gov-btn-primary gov-btn-lg" type="button" onClick={() => navigateTo('treinamentoGuiado')}>
              Começar pela trilha <ArrowRight size={16} />
            </button>
            <button className="gov-btn gov-btn-outline gov-btn-lg" type="button" onClick={() => navigateTo('cenarios')}>
              Criar simulação
            </button>
          </div>

          {activeEmpresa && (
            <button className="dashboard-active-company" type="button" onClick={() => navigateTo('empresas')}>
              <Building2 size={15} />
              <span>
                Empresa ativa: <strong>{activeEmpresa.razaoSocial}</strong>
              </span>
              <ArrowRight size={14} />
            </button>
          )}
        </div>

        <div className="dashboard-hero-panel">
          <div className="dashboard-hero-seal">
            <Award size={24} />
            <span>Formação guiada</span>
          </div>
          <div className="dashboard-path">
            <div><span>1</span> Fundamentos</div>
            <div><span>2</span> Laboratórios</div>
            <div><span>3</span> Documentos</div>
            <div><span>4</span> Avaliação IA</div>
          </div>
          <p>
            Objetivo do produto: transformar estudo disperso em uma rotina de treino com critério, evidência e progresso.
          </p>
        </div>
      </section>

      <section className="dashboard-metrics" aria-label="Resumo da plataforma">
        {productMetrics.map(metric => (
          <div key={metric.label} className="dashboard-metric-card">
            <strong>{metric.value}</strong>
            <span>{metric.label}</span>
            <small>{metric.hint}</small>
          </div>
        ))}
      </section>

      <section className="dashboard-section">
        <div className="gov-card" style={{ padding: 20, border: '1px solid #D9E3F0', background: '#FBFCFE' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, alignItems: 'flex-start', flexWrap: 'wrap' }}>
            <div>
              <span className="dashboard-kicker muted">
                <ShieldCheck size={14} /> Auditoria da operação
              </span>
              <h3 style={{ margin: '8px 0 6px', color: '#071D41' }}>
                {activeOperation ? `${activeOperation.id} - prontidão ${operationAudit.score}%` : 'Crie uma operação para começar o treino'}
              </h3>
              <p style={{ margin: 0, color: '#555', fontSize: 13, lineHeight: 1.5 }}>
                Confere empresas, cenário, documentos essenciais, câmbio, logística e riscos especiais antes de avançar.
              </p>
            </div>
            <div style={{ minWidth: 160, textAlign: 'right' }}>
              <span className="gov-badge gov-badge-info">{auditStatusLabel}</span>
              <div style={{ marginTop: 8, color: '#555', fontSize: 12 }}>
                {operationAudit.completed}/{operationAudit.total || 0} item(ns) concluído(s)
              </div>
            </div>
          </div>

          <div style={{ margin: '14px 0', height: 8, borderRadius: 999, background: '#E5E7EB', overflow: 'hidden' }}>
            <span
              role="progressbar"
              aria-label="Prontidão da operação ativa"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={operationAudit.score}
              style={{
                display: 'block',
                height: '100%',
                width: `${operationAudit.score}%`,
                background: operationAudit.score >= 85 ? '#168821' : operationAudit.score >= 60 ? '#1351B4' : '#D4A900',
              }}
            />
          </div>

          {operationAudit.checklist.length > 0 && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 8, marginBottom: 14 }}>
              {operationAudit.checklist.slice(0, 8).map(item => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.module)}
                  style={{
                    border: '1px solid #D9E3F0',
                    borderRadius: 10,
                    background: item.completed ? '#F0FDF4' : '#FFFFFF',
                    padding: 10,
                    textAlign: 'left',
                    cursor: 'pointer',
                  }}
                >
                  <span style={{ display: 'flex', gap: 8, alignItems: 'center', color: item.completed ? '#166534' : '#374151', fontSize: 12, fontWeight: 800 }}>
                    <CheckCircle2 size={14} />
                    {item.completed ? 'OK' : 'Pendente'}
                  </span>
                  <strong style={{ display: 'block', color: '#071D41', fontSize: 12, marginTop: 5 }}>{item.label}</strong>
                  <small style={{ display: 'block', color: '#555', marginTop: 3 }}>Abrir: {item.module}</small>
                </button>
              ))}
            </div>
          )}

          {documentAudit.issues.length > 0 && (
            <div style={{ marginBottom: 14, padding: 12, borderRadius: 12, border: '1px solid #FACC15', background: '#FFFBEB' }}>
              <strong style={{ display: 'block', color: '#713F12', fontSize: 13, marginBottom: 8 }}>
                Alertas de qualidade documental
              </strong>
              <div style={{ display: 'grid', gap: 6 }}>
                {documentAudit.issues.slice(0, 4).map((issue, index) => (
                  <button
                    key={`${issue.documentKey}-${issue.field}-${index}`}
                    type="button"
                    onClick={() => navigateTo(issue.documentKey === 'duimp' || issue.documentKey === 'due' ? issue.documentKey : issue.documentKey)}
                    style={{
                      border: 0,
                      background: 'transparent',
                      padding: 0,
                      color: '#713F12',
                      fontSize: 12,
                      lineHeight: 1.45,
                      textAlign: 'left',
                      cursor: 'pointer',
                    }}
                  >
                    <strong>{issue.documentLabel}:</strong> {issue.message}
                  </button>
                ))}
              </div>
            </div>
          )}

          <button className="gov-btn gov-btn-outline" type="button" onClick={() => navigateTo(operationAudit.nextAction.module)}>
            {operationAudit.nextAction.label} <ArrowRight size={14} />
          </button>
        </div>
      </section>

      <section className="dashboard-section">
        <div className="dashboard-section-heading">
          <span>Primeiro passo</span>
          <h3>Escolha como quer treinar hoje</h3>
        </div>

        <div className="dashboard-journey-grid">
          {journeyCards.map(card => {
            const Icon = card.icon;
            return (
              <button
                key={card.id}
                className={`dashboard-journey-card ${card.tone}`}
                type="button"
                onClick={() => navigateTo(card.id)}
              >
                <div className="dashboard-journey-icon">
                  <Icon size={22} />
                </div>
                <div>
                  <h4>{card.title}</h4>
                  <p>{card.description}</p>
                  <span>{card.cta} <ArrowRight size={14} /></span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <section className="dashboard-section dashboard-split">
        <div className="gov-card dashboard-progress-card">
          <div className="gov-card-body">
            <span className="dashboard-kicker muted">
              <BookOpen size={14} /> Visão de produto
            </span>
            <h3>Do conteúdo para a competência.</h3>
            <p>
              A página inicial agora prioriza a jornada comercial do simulador: aprender, simular, documentar e provar
              competência. Os módulos continuam acessíveis, mas a experiência começa pela formação.
            </p>
            <div className="dashboard-proof-list">
              <span><CheckCircle2 size={15} /> Grade curricular 9 x 4 incorporada</span>
              <span><CheckCircle2 size={15} /> Evidências salváveis por operação</span>
              <span><CheckCircle2 size={15} /> IA avaliadora com rubricas</span>
            </div>
          </div>
        </div>

        <div className="dashboard-ops-card">
          <h3>Atalhos operacionais</h3>
          <p>Para quando você já sabe qual parte da operação quer praticar.</p>
          <div className="dashboard-action-grid">
            {coreActions.map(action => {
              const Icon = action.icon;
              return (
                <button key={action.id} type="button" onClick={() => navigateTo(action.id)}>
                  <Icon size={18} />
                  <span>
                    <strong>{action.title}</strong>
                    <small>{action.description}</small>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="dashboard-quiet-note">
        <span>Ambiente de prática</span>
        <p>
          Use o app como ambiente de prática profissional para estudar decisões, documentos e riscos antes
          de operar nos sistemas oficiais.
        </p>
        <small>{totalDUE} DU-E, {totalDUIMP} DUIMP e {totalNcms} NCMs modelo disponíveis para prática.</small>
      </section>
    </div>
  );
}
