import { AlertCircle, CheckCircle2, Download } from 'lucide-react';

export default function DuimpPhysicalInspectionSection({
  inspectionCase,
  selectedActions,
  response,
  finalized,
  attemptsSummary,
  feedback,
  saveMessage,
  savedReports,
  onToggleAction,
  onResponseChange,
  onFinalize,
  onSaveToOperation,
  onExportPdf,
  onReset,
}) {
  return (
    <div style={{ display: 'grid', gap: 12, padding: 12, borderRadius: 12, background: '#FEF2F2', border: '1px solid #FCA5A5' }}>
      <div>
        <strong style={{ display: 'block', color: '#7F1D1D', fontSize: 15 }}>{inspectionCase.titulo}</strong>
        <p style={{ margin: '4px 0 0', color: '#7F1D1D', fontSize: 12, lineHeight: 1.45 }}>
          {inspectionCase.contexto}
        </p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
          <span className="gov-badge gov-badge-danger">Canal {inspectionCase.canal}</span>
          <span className="gov-badge gov-badge-neutral">Prazo: {inspectionCase.prazo}</span>
          <span className="gov-badge gov-badge-neutral">Tentativas: {attemptsSummary.totalAttempts}</span>
          <span className="gov-badge gov-badge-info">Melhor nota: {Number(attemptsSummary.bestScore || 0).toFixed(1)}</span>
          {attemptsSummary.approved && <span className="gov-badge gov-badge-success">caso aprovado</span>}
        </div>
      </div>

      <div style={{ padding: 10, borderRadius: 10, background: '#fff', border: '1px solid #FECACA', color: '#7F1D1D', fontSize: 12, lineHeight: 1.45 }}>
        <strong>Intimação de prática:</strong> {inspectionCase.intimacao}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: 12, alignItems: 'start' }}>
        <div style={{ display: 'grid', gap: 6 }}>
          <strong style={{ color: '#071D41', fontSize: 13 }}>Dados críticos da carga</strong>
          {inspectionCase.dados.map(row => (
            <div key={row.label} style={{ padding: 8, borderRadius: 8, background: '#fff', border: '1px solid #FECACA', fontSize: 12, lineHeight: 1.4 }}>
              <strong style={{ display: 'block', color: '#071D41' }}>{row.label}</strong>
              <span style={{ color: '#333' }}>{row.value}</span>
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gap: 7 }}>
          <strong style={{ color: '#071D41', fontSize: 13 }}>Ações que você executaria na vistoria</strong>
          {inspectionCase.acoes.map(action => {
            const selected = Boolean(selectedActions[action.id]);
            const revealActionFeedback = finalized && selected;
            const actionColor = action.risky ? '#B91C1C' : '#0C5621';
            return (
              <button
                key={action.id}
                type="button"
                onClick={() => onToggleAction(action.id)}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '22px 1fr',
                  gap: 8,
                  alignItems: 'start',
                  padding: 9,
                  borderRadius: 9,
                  border: selected ? `2px solid ${action.risky ? '#DC2626' : '#168821'}` : '1px solid #FECACA',
                  background: selected ? (action.risky ? '#FEE2E2' : '#ECFDF3') : '#fff',
                  color: '#333',
                  textAlign: 'left',
                  cursor: 'pointer',
                  fontSize: 12,
                  lineHeight: 1.4,
                }}
              >
                <span style={{ width: 18, height: 18, borderRadius: 4, border: selected ? 'none' : '1px solid #CBD5E1', background: selected ? (action.risky ? '#DC2626' : '#168821') : '#fff', color: '#fff', display: 'grid', placeItems: 'center' }}>
                  {selected ? <CheckCircle2 size={12} /> : null}
                </span>
                <span>
                  {action.label}
                  {action.risky && <small style={{ display: 'block', marginTop: 3, color: '#B91C1C', fontWeight: 800 }}>Ação de risco</small>}
                  {revealActionFeedback && (
                    <small style={{ display: 'block', marginTop: 4, color: actionColor, fontWeight: 700 }}>
                      {action.feedback}
                    </small>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div style={{ display: 'grid', gap: 8 }}>
        <strong style={{ color: '#071D41', fontSize: 13 }}>Escreva seu plano operacional para a vistoria</strong>
        <textarea
          className="gov-input"
          rows={6}
          value={response}
          onChange={event => onResponseChange(event.target.value)}
          placeholder="Ex.: A DUIMP caiu em canal vermelho. Vou coordenar agendamento com recinto/fiscal, reunir Invoice, Packing List, BL/AWB, DUIMP e LI/LPCO, garantir representante presente, conferir volumes, lacres, peso, embalagem e avarias, registrar ocorrências com foto/relatório e só retificar depois de apurar a causa..."
          style={{ resize: 'vertical', lineHeight: 1.5 }}
        />
      </div>

      {finalized ? (
        <div style={{ padding: 10, borderRadius: 10, background: feedback.approved ? '#ECFDF3' : '#FEF3C7', color: feedback.approved ? '#0C5621' : '#78350F', fontSize: 12, lineHeight: 1.45 }}>
          <strong>Avaliação do plano de vistoria:</strong> nota {feedback.score}/10. {feedback.feedback}
          {!feedback.approved && (
            <span style={{ display: 'block', marginTop: 6 }}>
              Faltas: {feedback.missingActions.length} ação(ões) obrigatória(s), {feedback.selectedRiskyActions.length} ação(ões) de risco e {feedback.missingExpectations.length} ponto(s) textuais.
            </span>
          )}
          {feedback.missingExpectations.length > 0 && (
            <span style={{ display: 'block', marginTop: 4 }}>
              Pontos textuais a reforçar: {feedback.missingExpectations.join('; ')}.
            </span>
          )}
        </div>
      ) : (
        <div style={{ padding: 10, borderRadius: 10, background: '#F8FAFC', color: '#475569', border: '1px dashed #CBD5E1', fontSize: 12, lineHeight: 1.45 }}>
          <strong>Modo prova:</strong> escolha as ações e escreva o plano antes de revelar a avaliação.
        </div>
      )}

      {saveMessage && (
        <div className={saveMessage.includes('salvo') ? 'gov-alert gov-alert-success' : 'gov-alert gov-alert-warning'} style={{ margin: 0 }}>
          {saveMessage.includes('salvo') ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
          <span>{saveMessage}</span>
        </div>
      )}

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button type="button" className="gov-btn gov-btn-primary gov-btn-sm" onClick={onFinalize}>
          Finalizar plano de vistoria
        </button>
        <button type="button" className="gov-btn gov-btn-secondary gov-btn-sm" onClick={onSaveToOperation}>
          Salvar relatório na operação
        </button>
        <button type="button" className="gov-btn gov-btn-outline gov-btn-sm" onClick={onExportPdf}>
          <Download size={14} /> Exportar PDF da vistoria
        </button>
        <button type="button" className="gov-btn gov-btn-outline gov-btn-sm" onClick={onReset}>
          Recomeçar caso
        </button>
      </div>

      {savedReports.length > 0 && (
        <div style={{ display: 'grid', gap: 8, padding: 10, borderRadius: 10, background: '#fff', border: '1px solid #FECACA' }}>
          <strong style={{ color: '#071D41', fontSize: 13 }}>Relatórios de vistoria salvos nesta operação</strong>
          {savedReports.slice(0, 4).map(report => (
            <div key={report.id || report.numero} style={{ display: 'grid', gap: 3, padding: 8, borderRadius: 8, background: '#FEF2F2', border: '1px solid #FCA5A5', fontSize: 12, lineHeight: 1.4 }}>
              <span style={{ color: '#7F1D1D', fontWeight: 800 }}>{report.numero || 'Relatório de vistoria'}</span>
              <span style={{ color: '#333' }}>
                {report.status || 'EM_REVISAO'} | Canal {report.canal || 'VERMELHO'} | Nota {Number(report.scoreTreino || 0).toFixed(1)}/10
              </span>
              <span style={{ color: '#555' }}>{report.conclusaoTreino || report.planoOperacional || 'Evidência de vistoria física salva na operação.'}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
