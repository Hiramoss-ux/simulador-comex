import { AlertCircle, CheckCircle2, Download } from 'lucide-react';
import { DuimpMissionShortcuts } from './DuimpTrainingControls';

export default function DuimpImportMissionSection({
  mission,
  shortcuts,
  completedSteps,
  selectedSteps,
  selectedDecision,
  response,
  finalized,
  attemptsSummary,
  feedback,
  saveMessage,
  savedReports,
  onShortcut,
  onToggleStep,
  onDecisionChange,
  onResponseChange,
  onFinalize,
  onSaveToOperation,
  onExportPdf,
  onReset,
}) {
  return (
    <div style={{ display: 'grid', gap: 12, padding: 12, borderRadius: 12, background: '#EFF6FF', border: '1px solid #93C5FD' }}>
      <div>
        <strong style={{ display: 'block', color: '#071D41', fontSize: 15 }}>{mission.titulo}</strong>
        <p style={{ margin: '4px 0 0', color: '#1E3A8A', fontSize: 12, lineHeight: 1.45 }}>
          {mission.objetivo}
        </p>
        <p style={{ margin: '6px 0 0', color: '#555', fontSize: 12, lineHeight: 1.45 }}>
          {mission.contexto}
        </p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
          <span className="gov-badge gov-badge-info">Passos: {completedSteps.length}/{mission.passos.length}</span>
          <span className="gov-badge gov-badge-neutral">Tentativas: {attemptsSummary.totalAttempts}</span>
          <span className="gov-badge gov-badge-info">Melhor nota: {Number(attemptsSummary.bestScore || 0).toFixed(1)}</span>
          {attemptsSummary.approved && <span className="gov-badge gov-badge-success">missão aprovada</span>}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))', gap: 12, alignItems: 'start' }}>
        <div style={{ display: 'grid', gap: 8 }}>
          <strong style={{ color: '#071D41', fontSize: 13 }}>Aula rápida: primeira importação com DUIMP em 20 minutos</strong>
          {mission.aulaRapida.map(section => (
            <div key={section.titulo} style={{ padding: 10, borderRadius: 10, background: '#fff', border: '1px solid #BFDBFE', fontSize: 12, lineHeight: 1.5 }}>
              <strong style={{ display: 'block', color: '#1E3A8A', marginBottom: 3 }}>{section.titulo}</strong>
              <span style={{ color: '#333' }}>{section.texto}</span>
            </div>
          ))}
        </div>

        <div style={{ padding: 10, borderRadius: 10, background: '#FEF3C7', border: '1px solid #FCD34D', color: '#78350F', fontSize: 12, lineHeight: 1.45 }}>
          <strong style={{ display: 'block', marginBottom: 8 }}>Erros que reprovam a operação</strong>
          <div style={{ display: 'grid', gap: 6 }}>
            {mission.errosCriticos.map(error => (
              <span key={error} style={{ display: 'grid', gridTemplateColumns: '18px 1fr', gap: 6, alignItems: 'start' }}>
                <AlertCircle size={14} color="#D97706" />
                <span>{error}</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      <DuimpMissionShortcuts
        shortcuts={shortcuts}
        onSelect={onShortcut}
        title="Atalhos da missão no simulador"
      />

      <div style={{ display: 'grid', gap: 8 }}>
        <strong style={{ color: '#071D41', fontSize: 13 }}>Exemplo preenchido para se orientar</strong>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))', gap: 8 }}>
          {mission.exemplosPraticos.map(example => (
            <div key={example.etapa} style={{ padding: 10, borderRadius: 10, background: '#F8FAFC', border: '1px solid #CBD5E1', fontSize: 12, lineHeight: 1.45 }}>
              <strong style={{ display: 'block', color: '#071D41', marginBottom: 4 }}>{example.etapa}</strong>
              <span style={{ color: '#333' }}>{example.exemplo}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))', gap: 8 }}>
        {mission.passos.map((step, index) => {
          const selected = Boolean(selectedSteps[step.id]);
          const missing = finalized && feedback.missingSteps.includes(step.id);
          return (
            <button
              key={step.id}
              type="button"
              onClick={() => onToggleStep(step.id)}
              style={{
                display: 'grid',
                gridTemplateColumns: '28px 1fr',
                gap: 8,
                alignItems: 'start',
                padding: 10,
                borderRadius: 10,
                border: selected ? '2px solid #1351B4' : missing ? '2px solid #DC2626' : '1px solid #BFDBFE',
                background: selected ? '#DBEAFE' : missing ? '#FEE2E2' : '#fff',
                color: '#333',
                textAlign: 'left',
                cursor: 'pointer',
                fontSize: 12,
                lineHeight: 1.4,
              }}
            >
              <span style={{ width: 22, height: 22, borderRadius: 99, background: selected ? '#1351B4' : '#E0EDFF', color: selected ? '#fff' : '#1351B4', display: 'grid', placeItems: 'center', fontSize: 11, fontWeight: 900 }}>
                {selected ? <CheckCircle2 size={13} /> : index + 1}
              </span>
              <span>
                <strong style={{ display: 'block', color: '#071D41' }}>{step.label}</strong>
                <small style={{ display: 'block', marginTop: 3, color: '#475569' }}>{step.detalhe}</small>
                {missing && <small style={{ display: 'block', marginTop: 4, color: '#B91C1C', fontWeight: 800 }}>Passo obrigatório faltante</small>}
              </span>
            </button>
          );
        })}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: 12, alignItems: 'start' }}>
        <div style={{ display: 'grid', gap: 8 }}>
          <strong style={{ color: '#071D41', fontSize: 13 }}>Decisão antes do registro</strong>
          {mission.decisoes.map(decision => {
            const selected = selectedDecision === decision.id;
            const revealDecision = finalized && selected;
            return (
              <button
                key={decision.id}
                type="button"
                onClick={() => onDecisionChange(decision.id)}
                style={{
                  padding: 10,
                  borderRadius: 10,
                  border: selected ? '2px solid #1351B4' : '1px solid #BFDBFE',
                  background: selected && decision.correct ? '#ECFDF3' : selected ? '#FEF3C7' : '#fff',
                  color: '#333',
                  textAlign: 'left',
                  cursor: 'pointer',
                  fontSize: 12,
                  lineHeight: 1.45,
                }}
              >
                {decision.texto}
                {revealDecision && (
                  <small style={{ display: 'block', marginTop: 5, color: decision.correct ? '#0C5621' : '#7C2D12', fontWeight: 800 }}>
                    {decision.feedback}
                  </small>
                )}
              </button>
            );
          })}
        </div>

        <div style={{ display: 'grid', gap: 8 }}>
          <strong style={{ color: '#071D41', fontSize: 13 }}>Escreva o plano da sua primeira importação</strong>
          <textarea
            className="gov-input"
            rows={9}
            value={response}
            onChange={event => onResponseChange(event.target.value)}
            placeholder="Ex.: Primeiro defino importador, fornecedor, produto, Incoterm, moeda e pagamento. Depois classifico NCM, verifico LI/LPCO e anuente, confiro Proforma, PO, Invoice, Packing List e BL/AWB, simulo custo com VMLE, frete, seguro e tributos, preencho a DUIMP, trato canal/exigência/vistoria e finalizo com desembaraço, NF-e, retirada, nacionalização e dossiê..."
            style={{ resize: 'vertical', lineHeight: 1.5 }}
          />
        </div>
      </div>

      {finalized ? (
        <div style={{ padding: 10, borderRadius: 10, background: feedback.approved ? '#ECFDF3' : '#FEF3C7', color: feedback.approved ? '#0C5621' : '#78350F', fontSize: 12, lineHeight: 1.45 }}>
          <strong>Avaliação da missão:</strong> nota {feedback.score}/10. {feedback.feedback}
          {!feedback.approved && (
            <span style={{ display: 'block', marginTop: 6 }}>
              Faltam {feedback.missingSteps.length} passo(s), {feedback.missingExpectations.length} ponto(s) no texto e decisão segura: {feedback.decisionCorrect ? 'sim' : 'não'}.
            </span>
          )}
          {feedback.missingExpectations.length > 0 && (
            <span style={{ display: 'block', marginTop: 4 }}>
              Reforce no texto: {feedback.missingExpectations.join('; ')}.
            </span>
          )}
        </div>
      ) : (
        <div style={{ padding: 10, borderRadius: 10, background: '#F8FAFC', color: '#475569', border: '1px dashed #CBD5E1', fontSize: 12, lineHeight: 1.45 }}>
          <strong>Modo prova:</strong> marque os passos, escolha a decisão e escreva o plano antes de revelar a avaliação.
        </div>
      )}

      {saveMessage && (
        <div className={saveMessage.includes('salva') ? 'gov-alert gov-alert-success' : 'gov-alert gov-alert-warning'} style={{ margin: 0 }}>
          {saveMessage.includes('salva') ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
          <span>{saveMessage}</span>
        </div>
      )}

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button type="button" className="gov-btn gov-btn-primary gov-btn-sm" onClick={onFinalize}>
          Finalizar missão completa
        </button>
        <button type="button" className="gov-btn gov-btn-secondary gov-btn-sm" onClick={onSaveToOperation}>
          Salvar missão na operação
        </button>
        <button type="button" className="gov-btn gov-btn-outline gov-btn-sm" onClick={onExportPdf}>
          <Download size={14} /> Exportar PDF da missão
        </button>
        <button type="button" className="gov-btn gov-btn-outline gov-btn-sm" onClick={onReset}>
          Recomeçar missão
        </button>
      </div>

      {savedReports.length > 0 && (
        <div style={{ display: 'grid', gap: 8, padding: 10, borderRadius: 10, background: '#fff', border: '1px solid #BFDBFE' }}>
          <strong style={{ color: '#071D41', fontSize: 13 }}>Missões de importação salvas nesta operação</strong>
          {savedReports.slice(0, 4).map(report => (
            <div key={report.id || report.numero} style={{ display: 'grid', gap: 3, padding: 8, borderRadius: 8, background: '#EFF6FF', border: '1px solid #BFDBFE', fontSize: 12, lineHeight: 1.4 }}>
              <span style={{ color: '#1E3A8A', fontWeight: 800 }}>{report.numero || 'Missão de importação'}</span>
              <span style={{ color: '#333' }}>
                {report.status || 'EM_REVISAO'} | Nota {Number(report.scoreTreino || 0).toFixed(1)}/10 | Passos: {report.passosConcluidos?.length || 0}
              </span>
              <span style={{ color: '#555' }}>{report.conclusaoTreino || report.planoOperacional || 'Evidência da missão completa salva na operação.'}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
