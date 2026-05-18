import { CheckCircle2 } from 'lucide-react';

export default function DuimpErrorCasesSection({
  cases,
  attemptsSummary,
  selectedCases,
  finalizedCases,
  examMode,
  onToggleExamMode,
  onToggleIssue,
  onSaveAttempt,
  evaluateCase,
}) {
  return (
    <div style={{ display: 'grid', gap: 12, padding: 12, borderRadius: 12, background: '#FFF7ED', border: '1px solid #FDBA74' }}>
      <div>
        <strong style={{ display: 'block', color: '#7C2D12', fontSize: 15 }}>Casos DUIMP com erro para corrigir campo a campo</strong>
        <p style={{ margin: '4px 0 0', color: '#7C2D12', fontSize: 12, lineHeight: 1.45 }}>
          Marque os problemas que você corrigiria antes de registrar. A nota cai se faltar problema crítico ou se marcar falso positivo.
        </p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
          <span className="gov-badge gov-badge-neutral">Tentativas salvas: {attemptsSummary.totalAttempts}</span>
          <span className="gov-badge gov-badge-success">Casos aprovados: {attemptsSummary.approvedCount}/{attemptsSummary.totalCases}</span>
          <button
            type="button"
            className="gov-btn gov-btn-secondary gov-btn-sm"
            onClick={onToggleExamMode}
          >
            {examMode ? 'Modo prova ligado' : 'Modo estudo ligado'}
          </button>
        </div>
        <p style={{ margin: '8px 0 0', color: '#7C2D12', fontSize: 12, lineHeight: 1.45 }}>
          {examMode
            ? 'Gabarito e feedback ficam ocultos até você finalizar cada caso.'
            : 'Modo estudo: feedback e gabarito aparecem durante a marcação.'}
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: 12, alignItems: 'start' }}>
        {cases.map(caso => {
          const selectedMap = selectedCases[caso.id] || {};
          const selectedIds = Object.entries(selectedMap)
            .filter(([, checked]) => checked)
            .map(([issueId]) => issueId);
          const feedback = evaluateCase(caso.id, selectedIds);
          const caseSummary = attemptsSummary.byCase[caso.id];
          const showFeedback = !examMode || finalizedCases[caso.id];

          return (
            <div key={caso.id} style={{ display: 'grid', gap: 10, padding: 12, borderRadius: 12, background: '#fff', border: '1px solid #FED7AA' }}>
              <div>
                <strong style={{ display: 'block', color: '#071D41', fontSize: 14 }}>{caso.titulo}</strong>
                <p style={{ margin: '4px 0 0', color: '#555', fontSize: 12, lineHeight: 1.45 }}>{caso.contexto}</p>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                  <span className="gov-badge gov-badge-neutral">Melhor nota: {Number(caseSummary?.bestScore || 0).toFixed(1)}</span>
                  {caseSummary?.approved && <span className="gov-badge gov-badge-success">aprovado</span>}
                  {caseSummary?.attempts > 0 && <span className="gov-badge gov-badge-info">{caseSummary.attempts} tentativa(s)</span>}
                </div>
              </div>

              <div style={{ display: 'grid', gap: 6 }}>
                {caso.dados.map(row => (
                  <div key={row.label} style={{ padding: 8, borderRadius: 8, background: '#F8FAFC', border: '1px solid #E5E7EB', fontSize: 12, lineHeight: 1.4 }}>
                    <strong style={{ display: 'block', color: '#071D41' }}>{row.label}</strong>
                    <span style={{ color: '#333' }}>{row.value}</span>
                  </div>
                ))}
              </div>

              <div style={{ display: 'grid', gap: 7 }}>
                {caso.opcoes.map(option => {
                  const selected = Boolean(selectedMap[option.id]);
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => onToggleIssue(caso.id, option.id)}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '22px 1fr',
                        gap: 8,
                        alignItems: 'start',
                        padding: 9,
                        borderRadius: 9,
                        border: selected ? '2px solid #EA580C' : '1px solid #FED7AA',
                        background: selected ? '#FFF7ED' : '#fff',
                        color: '#333',
                        textAlign: 'left',
                        cursor: 'pointer',
                        fontSize: 12,
                        lineHeight: 1.4,
                      }}
                    >
                      <span style={{ width: 18, height: 18, borderRadius: 4, border: selected ? 'none' : '1px solid #CBD5E1', background: selected ? '#EA580C' : '#fff', color: '#fff', display: 'grid', placeItems: 'center' }}>
                        {selected ? <CheckCircle2 size={12} /> : null}
                      </span>
                      <span>
                        {option.label}
                        {selected && showFeedback && (
                          <small style={{ display: 'block', marginTop: 4, color: option.correct ? '#0C5621' : '#7C2D12', fontWeight: 700 }}>
                            {option.feedback}
                          </small>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>

              {showFeedback ? (
                <div style={{ padding: 10, borderRadius: 10, background: feedback.approved ? '#ECFDF3' : '#FEF3C7', color: feedback.approved ? '#0C5621' : '#78350F', fontSize: 12, lineHeight: 1.45 }}>
                  <strong>Gabarito:</strong> nota {feedback.score}/10. {feedback.feedback}
                </div>
              ) : (
                <div style={{ padding: 10, borderRadius: 10, background: '#F8FAFC', color: '#475569', border: '1px dashed #CBD5E1', fontSize: 12, lineHeight: 1.45 }}>
                  <strong>Modo prova:</strong> gabarito oculto. Finalize a tentativa para revelar nota, erros e acertos.
                </div>
              )}

              <button type="button" className="gov-btn gov-btn-primary gov-btn-sm" onClick={() => onSaveAttempt(caso.id)}>
                {examMode && !showFeedback ? 'Finalizar e revelar gabarito' : 'Salvar tentativa deste caso'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
