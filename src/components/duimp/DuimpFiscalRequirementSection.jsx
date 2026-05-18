import { AlertCircle, CheckCircle2 } from 'lucide-react';

export default function DuimpFiscalRequirementSection({
  requirementCase,
  selectedDocuments,
  response,
  finalized,
  attemptsSummary,
  feedback,
  saveMessage,
  onToggleDocument,
  onResponseChange,
  onFinalize,
  onSaveToOperation,
  onReset,
}) {
  return (
    <div style={{ display: 'grid', gap: 12, padding: 12, borderRadius: 12, background: '#F0FDF4', border: '1px solid #86EFAC' }}>
      <div>
        <strong style={{ display: 'block', color: '#14532D', fontSize: 15 }}>{requirementCase.titulo}</strong>
        <p style={{ margin: '4px 0 0', color: '#14532D', fontSize: 12, lineHeight: 1.45 }}>
          {requirementCase.contexto}
        </p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
          <span className="gov-badge gov-badge-warning">Canal {requirementCase.canal}</span>
          <span className="gov-badge gov-badge-neutral">Prazo: {requirementCase.prazo}</span>
          <span className="gov-badge gov-badge-neutral">Tentativas: {attemptsSummary.totalAttempts}</span>
          <span className="gov-badge gov-badge-info">Melhor nota: {Number(attemptsSummary.bestScore || 0).toFixed(1)}</span>
          {attemptsSummary.approved && <span className="gov-badge gov-badge-success">caso aprovado</span>}
        </div>
      </div>

      <div style={{ padding: 10, borderRadius: 10, background: '#fff', border: '1px solid #BBF7D0', color: '#14532D', fontSize: 12, lineHeight: 1.45 }}>
        <strong>Intimação de prática:</strong> {requirementCase.intimacao}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: 12, alignItems: 'start' }}>
        <div style={{ display: 'grid', gap: 6 }}>
          <strong style={{ color: '#071D41', fontSize: 13 }}>Dados do caso</strong>
          {requirementCase.dados.map(row => (
            <div key={row.label} style={{ padding: 8, borderRadius: 8, background: '#fff', border: '1px solid #DCFCE7', fontSize: 12, lineHeight: 1.4 }}>
              <strong style={{ display: 'block', color: '#071D41' }}>{row.label}</strong>
              <span style={{ color: '#333' }}>{row.value}</span>
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gap: 7 }}>
          <strong style={{ color: '#071D41', fontSize: 13 }}>Documentos que você anexaria</strong>
          {requirementCase.documentos.map(documento => {
            const selected = Boolean(selectedDocuments[documento.id]);
            const revealDocFeedback = finalized && selected;
            return (
              <button
                key={documento.id}
                type="button"
                onClick={() => onToggleDocument(documento.id)}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '22px 1fr',
                  gap: 8,
                  alignItems: 'start',
                  padding: 9,
                  borderRadius: 9,
                  border: selected ? '2px solid #168821' : '1px solid #BBF7D0',
                  background: selected ? '#ECFDF3' : '#fff',
                  color: '#333',
                  textAlign: 'left',
                  cursor: 'pointer',
                  fontSize: 12,
                  lineHeight: 1.4,
                }}
              >
                <span style={{ width: 18, height: 18, borderRadius: 4, border: selected ? 'none' : '1px solid #CBD5E1', background: selected ? '#168821' : '#fff', color: '#fff', display: 'grid', placeItems: 'center' }}>
                  {selected ? <CheckCircle2 size={12} /> : null}
                </span>
                <span>
                  {documento.label}
                  {revealDocFeedback && (
                    <small style={{ display: 'block', marginTop: 4, color: documento.required ? '#0C5621' : '#7C2D12', fontWeight: 700 }}>
                      {documento.feedback}
                    </small>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div style={{ display: 'grid', gap: 8 }}>
        <strong style={{ color: '#071D41', fontSize: 13 }}>Redija a resposta ao fiscal</strong>
        <textarea
          className="gov-input"
          rows={6}
          value={response}
          onChange={event => onResponseChange(event.target.value)}
          placeholder="Ex.: Em resposta à exigência da DUIMP..., anexamos Invoice, Packing List, BL, ficha técnica, memória de classificação e memória do valor aduaneiro. Esclarecemos a divergência e solicitamos baixa da exigência..."
          style={{ resize: 'vertical', lineHeight: 1.5 }}
        />
      </div>

      {finalized ? (
        <div style={{ padding: 10, borderRadius: 10, background: feedback.approved ? '#ECFDF3' : '#FEF3C7', color: feedback.approved ? '#0C5621' : '#78350F', fontSize: 12, lineHeight: 1.45 }}>
          <strong>Avaliação da resposta:</strong> nota {feedback.score}/10. {feedback.feedback}
          {!feedback.approved && (
            <span style={{ display: 'block', marginTop: 6 }}>
              Faltas: {feedback.missingDocuments.length} documento(s), {feedback.missingExpectations.length} ponto(s) na resposta e {feedback.unnecessaryDocuments.length} anexo(s) pouco relevante(s).
            </span>
          )}
        </div>
      ) : (
        <div style={{ padding: 10, borderRadius: 10, background: '#F8FAFC', color: '#475569', border: '1px dashed #CBD5E1', fontSize: 12, lineHeight: 1.45 }}>
          <strong>Modo prova:</strong> escolha anexos e escreva a resposta antes de revelar a avaliação.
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
          Finalizar resposta da exigência
        </button>
        <button type="button" className="gov-btn gov-btn-secondary gov-btn-sm" onClick={onSaveToOperation}>
          Gerar e abrir Exigências Fiscais
        </button>
        <button type="button" className="gov-btn gov-btn-outline gov-btn-sm" onClick={onReset}>
          Recomeçar caso
        </button>
      </div>
    </div>
  );
}
