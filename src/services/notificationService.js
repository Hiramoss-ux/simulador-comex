/**
 * Dynamic notification generator — builds notifications from
 * the active operation state instead of showing hardcoded items.
 */
import { auditOperation } from './operationAuditService';
import { auditDocumentQuality } from './documentQualityService';

const DOCUMENT_MODULE_MAP = {
  bl: 'logistica',
  awb: 'logistica',
  crt: 'logistica',
  cte: 'logistica',
  certificadoTecnico: 'logistica',
  packingList: 'logistica',
};

function getDocumentModule(documentKey) {
  return DOCUMENT_MODULE_MAP[documentKey] || documentKey;
}

export function generateNotifications(activeOperation) {
  const notifications = [];

  if (!activeOperation) {
    notifications.push({
      id: 'no-op',
      title: 'Nenhuma operação ativa',
      message: 'Crie uma operação para começar o treinamento.',
      time: 'agora',
      unread: true,
    });
    return notifications;
  }

  // Audit-based notifications
  const audit = auditOperation(activeOperation);
  const pendingItems = audit.checklist.filter(item => !item.completed);

  if (pendingItems.length > 0) {
    const first = pendingItems[0];
    notifications.push({
      id: `audit-${first.id}`,
      title: `${activeOperation.id} — ${first.label}`,
      message: first.label + ' pendente nesta operação.',
      time: 'agora',
      unread: true,
      module: first.module,
    });
  }

  if (audit.nextAction) {
    notifications.push({
      id: 'next-action',
      title: 'Próximo passo sugerido',
      message: audit.nextAction.label,
      time: 'agora',
      unread: true,
      module: audit.nextAction.module,
    });
  }

  // Document quality alerts
  const docAudit = auditDocumentQuality(activeOperation);
  if (docAudit.issues.length > 0) {
    const topIssue = docAudit.issues[0];
    notifications.push({
      id: `doc-${topIssue.documentKey}-${topIssue.field}`,
      title: `${topIssue.documentLabel} — alerta`,
      message: topIssue.message,
      time: 'agora',
      unread: false,
      module: getDocumentModule(topIssue.documentKey),
    });
  }

  // Fiscal requirements
  const exigencias = activeOperation.documentos?.exigenciasFiscais;
  if (Array.isArray(exigencias) && exigencias.length > 0) {
    const pendentes = exigencias.filter(e => e.status !== 'DEFERIDA' && e.status !== 'INDEFERIDA');
    if (pendentes.length > 0) {
      notifications.push({
        id: 'fiscal-pending',
        title: `${pendentes.length} exigência(s) fiscal(is)`,
        message: `Operação ${activeOperation.id} possui exigências pendentes de resposta.`,
        time: 'agora',
        unread: true,
        module: 'exigenciasFiscais',
      });
    }
  }

  // If all is well, show a positive notification
  if (notifications.length === 0) {
    notifications.push({
      id: 'all-good',
      title: 'Operação em dia',
      message: `${activeOperation.id} — nenhuma pendência encontrada.`,
      time: 'agora',
      unread: false,
    });
  }

  return notifications.slice(0, 5);
}
