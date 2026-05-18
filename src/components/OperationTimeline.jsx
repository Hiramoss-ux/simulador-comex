import React, { useMemo } from 'react';
import {
  ArrowRight,
  Award,
  Building2,
  CheckCircle2,
  Circle,
  Clock,
  CreditCard,
  DollarSign,
  FileText,
  Landmark,
  Package,
  ShieldAlert,
  Ship,
} from 'lucide-react';

function hasValue(value) {
  if (Array.isArray(value)) return value.length > 0;
  return Boolean(value);
}

function formatDate(value) {
  if (!value) return 'Sem data';
  return new Date(value).toLocaleDateString('pt-BR');
}

function getStepStatus(step) {
  if (step.done) return 'done';
  if (step.inProgress) return 'progress';
  return 'pending';
}

function getStatusLabel(status) {
  if (status === 'done') return 'Concluído';
  if (status === 'progress') return 'Em andamento';
  return 'Pendente';
}

function buildTimelineSteps(operation) {
  const docs = operation?.documentos || {};
  const financeiro = operation?.financeiro || {};
  const isExport = operation?.tipo === 'EXPORTACAO';
  const declarationDoc = isExport ? docs.due : docs.duimp;
  const logisticsDone = hasValue(docs.bl) || hasValue(docs.awb) || hasValue(docs.crt) || hasValue(docs.cte) || hasValue(docs.invoice) || hasValue(docs.packingList);
  const financiamentosCambio = Array.isArray(docs.financiamentoCambio) ? docs.financiamentoCambio : [];
  const hedgesCambio = Array.isArray(docs.hedgeCambio) ? docs.hedgeCambio : [];
  const fechamentosCambio = Array.isArray(docs.fechamentoCambio) ? docs.fechamentoCambio : [];
  const regimesCompliance = Array.isArray(docs.regimesCompliance) ? docs.regimesCompliance : [];
  const exigenciasFiscais = Array.isArray(docs.exigenciasFiscais) ? docs.exigenciasFiscais : [];
  const cambioDone = hasValue(docs.contratoCambio) || hasValue(financiamentosCambio) || hasValue(hedgesCambio) || hasValue(fechamentosCambio);
  const financeDone = Number(financeiro.valorFOB || 0) > 0
    || Number(financeiro.valorCIF || 0) > 0
    || Number(financeiro.tributos || 0) > 0
    || cambioDone;

  return [
    {
      key: 'empresa',
      label: 'Empresa BR',
      detail: operation?.empresaBR?.razaoSocial || 'Selecionar empresa brasileira',
      module: 'empresas',
      icon: Building2,
      done: hasValue(operation?.empresaBR),
    },
    {
      key: 'contraparte',
      label: 'Contraparte',
      detail: operation?.empresaExterior?.nome || 'Selecionar operador estrangeiro',
      module: 'empresas',
      icon: Building2,
      done: hasValue(operation?.empresaExterior),
    },
    {
      key: 'proforma',
      label: 'Proforma',
      detail: docs.proforma?.numero || 'Emitir proforma',
      module: 'proforma',
      icon: FileText,
      done: hasValue(docs.proforma),
    },
    {
      key: 'po',
      label: 'Purchase Order',
      detail: docs.purchaseOrder?.numero || 'Emitir pedido de compra',
      module: 'purchaseOrder',
      icon: FileText,
      done: hasValue(docs.purchaseOrder),
      inProgress: hasValue(docs.proforma),
    },
    {
      key: 'cartaCredito',
      label: 'Carta de Crédito',
      detail: docs.cartaCredito?.numero || 'Abrir L/C',
      module: 'cartaCredito',
      icon: CreditCard,
      done: hasValue(docs.cartaCredito),
      inProgress: hasValue(docs.proforma) || hasValue(docs.purchaseOrder),
    },
    {
      key: 'nf',
      label: 'NF-e',
      detail: docs.notaFiscal?.numero || docs.notaFiscal?.chave || 'Emitir nota fiscal',
      module: 'notaFiscal',
      icon: FileText,
      done: hasValue(docs.notaFiscal),
    },
    {
      key: 'declaracao',
      label: isExport ? 'DU-E' : 'DUIMP',
      detail: declarationDoc?.numero || 'Elaborar declaracao',
      module: isExport ? 'due' : 'duimp',
      icon: FileText,
      done: hasValue(declarationDoc),
      inProgress: hasValue(operation?.empresaBR),
    },
    ...(!isExport ? [{
      key: 'diLegacy',
      label: 'DI Legacy',
      detail: docs.di?.numero || 'Referencia DI vs DUIMP',
      module: 'di',
      icon: FileText,
      done: hasValue(docs.di),
      inProgress: hasValue(declarationDoc),
    }] : []),
    {
      key: 'tratamento',
      label: isExport ? 'LPCO' : 'LI',
      detail: isExport
        ? (Array.isArray(docs.lpco) && docs.lpco.length ? `${docs.lpco.length} documento(s)` : 'Validar tratamento administrativo')
        : (docs.li?.numero || 'Solicitar licenca de importacao'),
      module: isExport ? 'lpco' : 'li',
      icon: ShieldAlert,
      done: hasValue(docs.li) || hasValue(docs.lpco),
      inProgress: hasValue(declarationDoc),
    },
    {
      key: 'certificadoOrigem',
      label: 'Certif. Origem',
      detail: docs.certificadoOrigem?.numero
        ? `${docs.certificadoOrigem.acordo || 'Acordo'} - ${docs.certificadoOrigem.numero}`
        : 'Emitir certificado de origem',
      module: 'certificadoOrigem',
      icon: Award,
      done: hasValue(docs.certificadoOrigem),
      inProgress: hasValue(docs.proforma) || hasValue(declarationDoc),
    },
    {
      key: 'regimesCompliance',
      label: 'Regimes',
      detail: regimesCompliance[0]?.regimeNome || 'Avaliar regimes e compliance',
      module: 'regimesCompliance',
      icon: ShieldAlert,
      done: hasValue(regimesCompliance),
      inProgress: hasValue(declarationDoc) || hasValue(docs.li) || hasValue(docs.lpco),
    },
    {
      key: 'exigenciasFiscais',
      label: 'Exigencias',
      detail: exigenciasFiscais[0]?.numero || 'Responder exigencias fiscais',
      module: 'exigenciasFiscais',
      icon: ShieldAlert,
      done: exigenciasFiscais.some(item => item.status === 'BAIXADA' || item.status === 'CANCELADA'),
      inProgress: hasValue(exigenciasFiscais) || hasValue(declarationDoc) || hasValue(regimesCompliance),
    },
    {
      key: 'logistica',
      label: 'Logística',
      detail: docs.bl?.number || docs.awb?.number || docs.crt?.number || docs.cte?.number || docs.invoice?.number || 'Gerar transporte/fatura',
      module: 'logistica',
      icon: Ship,
      done: logisticsDone,
      inProgress: hasValue(declarationDoc),
    },
    {
      key: 'cambio',
      label: 'Câmbio',
      detail: fechamentosCambio[0]?.numero || docs.contratoCambio?.numero || financiamentosCambio[0]?.numero || hedgesCambio[0]?.numero || 'Registrar contrato',
      module: 'cambio',
      icon: DollarSign,
      done: cambioDone,
      inProgress: logisticsDone || hasValue(declarationDoc),
    },
    {
      key: 'financeiro',
      label: 'Financeiro',
      detail: financeDone ? 'Valores consolidados' : 'Consolidar custos',
      module: 'financeiro',
      icon: Landmark,
      done: financeDone,
      inProgress: hasValue(declarationDoc) || logisticsDone || cambioDone,
    },
    {
      key: 'fechamento',
      label: 'Fechamento',
      detail: operation?.status === 'FECHADA' ? 'Operação fechada' : 'Concluir operação',
      module: 'cambio',
      icon: Package,
      done: operation?.status === 'FECHADA',
      inProgress: financeDone,
    },
  ];
}

export default function OperationTimeline({ activeOperation, navigateTo }) {
  const steps = useMemo(() => buildTimelineSteps(activeOperation), [activeOperation]);
  const completed = steps.filter(step => getStepStatus(step) === 'done').length;
  const progress = Math.round((completed / steps.length) * 100);
  const eventos = activeOperation?.eventos || [];

  return (
    <div className="fade-in operation-timeline-page">
      <div className="operation-timeline-hero">
        <div>
          <span className="operation-timeline-kicker">Pipeline operacional</span>
          <h2>Timeline da Operação Ativa</h2>
          <p>
            Acompanhe documentos, pendências e próximas ações da operação {activeOperation?.id || 'atual'}.
          </p>
        </div>
        <div className="operation-timeline-score">
          <strong>{progress}%</strong>
          <span>{completed} de {steps.length} etapas concluídas</span>
        </div>
      </div>

      <div className="operation-timeline-progress">
        <span style={{ width: `${progress}%` }} />
      </div>

      <div className="operation-timeline-steps">
        {steps.map((step, index) => {
          const status = getStepStatus(step);
          const Icon = step.icon;
          const StatusIcon = status === 'done' ? CheckCircle2 : status === 'progress' ? Clock : Circle;
          const canNavigate = Boolean(step.module);

          return (
            <button
              key={step.key}
              type="button"
              className={`operation-timeline-step ${status} ${canNavigate ? 'clickable' : 'locked'}`}
              onClick={() => canNavigate && navigateTo?.(step.module)}
              disabled={!canNavigate}
            >
              <div className="operation-timeline-step-top">
                <span className="operation-timeline-index">{String(index + 1).padStart(2, '0')}</span>
                <StatusIcon size={18} />
              </div>
              <div className="operation-timeline-step-icon">
                <Icon size={22} />
              </div>
              <strong>{step.label}</strong>
              <span>{step.detail}</span>
              <small>{getStatusLabel(status)}</small>
              {canNavigate && (
                <div className="operation-timeline-action">
                  Abrir modulo <ArrowRight size={13} />
                </div>
              )}
            </button>
          );
        })}
      </div>

      <div className="operation-timeline-grid">
        <div className="gov-card">
          <div className="gov-card-header">
            <h3>Resumo da operacao</h3>
          </div>
          <div className="gov-card-body operation-timeline-summary">
            <div>
              <span>Tipo</span>
              <strong>{activeOperation?.tipo || 'Nao definido'}</strong>
            </div>
            <div>
              <span>Status</span>
              <strong>{activeOperation?.status || 'Sem status'}</strong>
            </div>
            <div>
              <span>Empresa BR</span>
              <strong>{activeOperation?.empresaBR?.razaoSocial || 'Pendente'}</strong>
            </div>
            <div>
              <span>Contraparte</span>
              <strong>{activeOperation?.empresaExterior?.nome || 'Pendente'}</strong>
            </div>
          </div>
        </div>

        <div className="gov-card">
          <div className="gov-card-header">
            <h3>Eventos recentes</h3>
          </div>
          <div className="gov-card-body">
            {eventos.length === 0 ? (
              <div className="operation-timeline-empty">Nenhum evento registrado ainda.</div>
            ) : (
              <div className="operation-timeline-events">
                {eventos.slice(0, 6).map((evento, index) => (
                  <div key={`${evento.data}-${index}`} className="operation-timeline-event">
                    <span>{formatDate(evento.data)}</span>
                    <strong>{evento.tipo}</strong>
                    <p>{evento.descricao}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
